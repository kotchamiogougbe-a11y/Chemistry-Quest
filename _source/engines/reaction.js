// REACTION ENGINE 001 — logique pure (sans interface) pour les missions « Réactions » du jeu.
// Conservation des atomes, coefficients minimaux, masses molaires (masses atomiques de data/elements.js, valeurs IUPAC abrégées),
// quantités de matière, réactif limitant. Aucune valeur de réponse n'est écrite à la main : tout est calculé ici.
import { ELDATA } from "../data/elements.js";
import { E0, reacts, emf, depositMass } from "./redox.js";
import { C14_HALF, avgRate, rateRatio, halfLife, kFromHalf, afterHalves, timeForFraction, firstOrderC, arrhenius, orderEffect } from "./kinetics-game.js";
import { TH_RX, TH_G, DF_H, bondDH, bondDHnoCoef, heatQ, molarDH, hessDiff, scaleDH, gibbs, crossT } from "./thermo-game.js";
import { EB_K, kcHI, eqHI, reverseK, shiftDir, shiftWhy } from "./equilibrium-game.js";
import { neutrons, ionElectrons, avgMassApprox, plainMean, valence, ionCharge, alphaDaughter, betaMinusDaughter, bindingPerNucleon } from "./atom-game.js";
import { B_MEASURED } from "../data/isotopes.js";
import { lonePairs, stericNumber, shapeOf, angleOf, bondOrderSum, isPolar } from "./geometry-game.js";
import { period, periodLength, group, valenceMain, prop, extreme, deltaEN } from "./periodic-game.js";
import { photonEV, freqTHz, levelEV, ionEV, lineNm, lineEV, limitNm, series, region, measuredNm, upperFromMeasured } from "./light-game.js";
import { massConc, molarConc, prepMass, dilVolume, dilConc, mixConc } from "./solution.js";
import { toK, idealV, idealN, boyle, charles, gayLussac, gasDensity } from "./gas.js";
import { pHAcid, pHBase, h3oOf, classify, eqVolume, eqConc } from "./acidbase.js";

const Z = { H: 1, C: 6, N: 7, O: 8, Na: 11, Mg: 12, Al: 13, S: 16, Cl: 17, Ca: 20, Fe: 26, Cu: 29, Zn: 30, Ag: 47 };
export const atomicMass = (el) => { const z = Z[el]; if (!z) throw new Error("élément inconnu : " + el); return ELDATA[z - 1][0]; };

// formule (indices ordinaires ou en exposant bas, parenthèses simples comme Ca(OH)₂) → { élément: nombre }
export function formulaCounts(f) {
  const d = "₀₁₂₃₄₅₆₇₈₉"; let s = String(f).replace(/[₀-₉]/g, (c) => d.indexOf(c));
  const add = (o, el, n) => { o[el] = (o[el] || 0) + n; return o; };
  s = s.replace(/\(([^()]*)\)(\d*)/g, (_, inner, n) => { const c = formulaCounts(inner), k = n ? +n : 1; return Object.entries(c).map(([e, v]) => e + v * k).join(""); });
  const out = {}; for (const [, el, n] of s.matchAll(/([A-Z][a-z]?)(\d*)/g)) add(out, el, n ? +n : 1); return out;
}
// charge d'une espèce écrite avec un exposant (Cu²⁺, Ag⁺, Cl⁻) ; 0 sinon
export function chargeOf(f) { const m = String(f).match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/); if (!m) return 0; const d = "⁰¹²³⁴⁵⁶⁷⁸⁹", n = m[1] ? +[...m[1]].map((c) => d.indexOf(c)).join("") : 1; return m[2] === "⁺" ? n : -n; }
export const molarMass = (f) => Object.entries(formulaCounts(f)).reduce((s, [el, n]) => s + n * atomicMass(el), 0);
// la même somme si on oublie les indices (chaque élément compté une fois) : erreur fréquente reconnue
export const molarMassNoSubscripts = (f) => Object.keys(formulaCounts(f)).reduce((s, el) => s + atomicMass(el), 0);

// espèces et réactions utilisées par les missions (mêmes formules que l'atelier des équations)
export const RX_SP = { h2: "H₂", o2: "O₂", h2o: "H₂O", n2: "N₂", nh3: "NH₃", ch4: "CH₄", co2: "CO₂", fe: "Fe", fe2o3: "Fe₂O₃", c3h8: "C₃H₈", glc: "C₆H₁₂O₆", cu: "Cu", agp: "Ag⁺", cu2p: "Cu²⁺", ag: "Ag", al: "Al", al3p: "Al³⁺", mg: "Mg", mg2p: "Mg²⁺", hp: "H⁺", zn: "Zn", zn2p: "Zn²⁺", fe2p: "Fe²⁺", hcl: "HCl", naoh: "NaOH", nacl: "NaCl", cacl2: "CaCl₂", h2so4: "H₂SO₄", na2so4: "Na₂SO₄" };
export const RX = {
  water: { l: ["h2", "o2"], r: ["h2o"] },
  methane: { l: ["ch4", "o2"], r: ["co2", "h2o"] },
  nh3: { l: ["n2", "h2"], r: ["nh3"] },
  rust: { l: ["fe", "o2"], r: ["fe2o3"] },
  propane: { l: ["c3h8", "o2"], r: ["co2", "h2o"] },
  neutHCl: { l: ["hcl", "naoh"], r: ["nacl", "h2o"] },
  neutH2SO4: { l: ["h2so4", "naoh"], r: ["na2so4", "h2o"] },
  cuAg: { l: ["cu", "agp"], r: ["cu2p", "ag"] },
  alCu: { l: ["al", "cu2p"], r: ["al3p", "cu"] },
  mgH: { l: ["mg", "hp"], r: ["mg2p", "h2"] },
  znCu: { l: ["zn", "cu2p"], r: ["zn2p", "cu"] },
};

// bilan atome par atome pour des coefficients donnés : [{ el, left, right }]
export function atomTally(rx, coefs) {
  const ids = [...rx.l, ...rx.r], t = {};
  ids.forEach((id, k) => { const side = k < rx.l.length ? "left" : "right", c = coefs[k] | 0; for (const [el, n] of Object.entries(formulaCounts(RX_SP[id]))) { t[el] = t[el] || { el, left: 0, right: 0 }; t[el][side] += n * c; } });
  // ligne « charge » (el = "q") dès qu'une espèce est un ion : la charge totale se conserve aussi
  if (ids.some((id) => chargeOf(RX_SP[id]) !== 0)) { const q = { el: "q", left: 0, right: 0 }; ids.forEach((id, k) => { q[k < rx.l.length ? "left" : "right"] += chargeOf(RX_SP[id]) * (coefs[k] | 0); }); return [...Object.values(t), q]; }
  return Object.values(t);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// plus petits coefficients entiers : recherche exhaustive bornée (les réactions du jeu ont des coefficients ≤ 12)
export function minimalCoefs(rx, max = 12) {
  const n = rx.l.length + rx.r.length, c = new Array(n).fill(1);
  const rec = (i) => { if (i === n) return atomTally(rx, c).every((x) => x.left === x.right) && c.reduce(gcd) === 1; for (let v = 1; v <= max; v++) { c[i] = v; if (rec(i + 1)) return true; } return false; };
  if (!rec(0)) throw new Error("réaction non équilibrable dans les bornes");
  return [...c];
}

/* Missions « Réactions ».
   balance : réponse = tableau de coefficients ; limiting : réponse = identifiant d'espèce ; molar, moles, mass : réponse = nombre. */
export function reactionExpected(g) {
  if (g.type === "balance") return minimalCoefs(RX[g.rx]);
  if (g.type === "molar") return molarMass(RX_SP[g.sp]);
  if (g.type === "moles") return g.m / molarMass(RX_SP[g.sp]);
  if (g.type === "mass") { const rx = RX[g.rx], c = minimalCoefs(rx), ids = [...rx.l, ...rx.r], i = ids.indexOf(g.from), j = ids.indexOf(g.to);
    return (g.m / molarMass(RX_SP[g.from])) * (c[j] / c[i]) * molarMass(RX_SP[g.to]); }
  if (g.type === "limiting") { const rx = RX[g.rx], c = minimalCoefs(rx), ids = [...rx.l, ...rx.r];
    // le réactif limitant est celui dont n / coefficient est le plus petit
    return Object.entries(g.masses).map(([id, m]) => [id, m / molarMass(RX_SP[id]) / c[ids.indexOf(id)]]).reduce((a, b) => (b[1] < a[1] ? b : a))[0]; }
  // acides et bases (ACID-BASE ENGINE 001) ; g.nH : nombre de H⁺ cédés par entité d'acide (2 pour H₂SO₄)
  if (g.type === "ph") return g.base ? pHBase(g.c) : pHAcid(g.c);
  if (g.type === "h3o") return h3oOf(g.pH);
  if (g.type === "classify") return classify(g.pH);
  if (g.type === "dilute") return pHAcid(g.c / g.f);
  if (g.type === "titrV") return eqVolume(g.cA, g.vA, g.nH, g.cB);
  if (g.type === "titrC") return eqConc(g.vA, g.nH, g.cB, g.vB);
  // oxydoréduction (REDOX ENGINE 001)
  if (g.type === "electrons") return Math.abs(chargeOf(RX_SP[g.ion]));
  if (g.type === "role") { const rx = RX[g.rx]; return rx.l.find((id) => chargeOf(RX_SP[id]) > 0 && rx.r.some((p) => chargeOf(RX_SP[p]) === 0 && Object.keys(formulaCounts(RX_SP[p]))[0] === Object.keys(formulaCounts(RX_SP[id]))[0])); }
  if (g.type === "predict") return reacts(g.metalIon, g.ion) ? "yes" : "no";
  if (g.type === "emf") return emf(g.cathode, g.anode);
  if (g.type === "deposit") return depositMass(g.nE, Math.abs(chargeOf(RX_SP[g.ion])), molarMass(RX_SP[g.metal]));
  // gaz parfaits (GAS ENGINE 001) ; températures données en °C
  if (g.type === "kelvin") return toK(g.c);
  if (g.type === "idealV") return idealV(g.n, g.P, toK(g.t));
  if (g.type === "idealN") return idealN(g.V, g.P, toK(g.t));
  if (g.type === "boyle") return boyle(g.V1, g.P1, g.P2);
  if (g.type === "charles") return charles(g.V1, toK(g.t1), toK(g.t2));
  if (g.type === "gaylussac") return gayLussac(g.P1, toK(g.t1), toK(g.t2));
  if (g.type === "gasMass") return idealN(g.V, g.P, toK(g.t)) * molarMass(RX_SP[g.sp]);
  if (g.type === "gasStoich") { const rx = RX[g.rx], c = minimalCoefs(rx), ids = [...rx.l, ...rx.r], n = (g.m / molarMass(RX_SP[g.from])) * c[ids.indexOf(g.to)] / c[ids.indexOf(g.from)]; return idealV(n, g.P, toK(g.t)); }
  if (g.type === "partial") return g.x * g.P;
  if (g.type === "gasDensity") return gasDensity(molarMass(RX_SP[g.sp]), g.P, toK(g.t));
  // solutions (SOLUTION ENGINE 001) ; volumes en mL
  if (g.type === "massConc") return massConc(g.m, g.V);
  if (g.type === "molarConc") return molarConc(g.m, g.V, molarMass(RX_SP[g.sp]));
  if (g.type === "prepMass") return prepMass(g.C, g.V, molarMass(RX_SP[g.sp]));
  if (g.type === "dilV") return dilVolume(g.C1, g.C2, g.V2);
  if (g.type === "dilC") return dilConc(g.C1, g.V1, g.V2);
  if (g.type === "cmFromC") return g.C * molarMass(RX_SP[g.sp]);
  if (g.type === "ionConc") return g.C * formulaCounts(RX_SP[g.sp])[g.el];
  if (g.type === "mix") return mixConc(g.C1, g.V1, g.C2, g.V2);
  if (g.type === "massFromCm") return g.Cm * (g.V / 1000);
  if (g.type === "cFromCm") return g.Cm / molarMass(RX_SP[g.sp]);
  // cinétique (KINETICS ENGINE 001)
  if (g.type === "avgRate") return avgRate(g.c0, g.c1, g.dt);
  if (g.type === "rateRatio") return rateRatio(g.v, g.a, g.b);
  if (g.type === "halfLife") return halfLife(g.k);
  if (g.type === "kFromHalf") return kFromHalf(g.t);
  if (g.type === "afterHalves") return afterHalves(g.m0, g.n);
  if (g.type === "timeFraction") return timeForFraction(g.f, g.th);
  if (g.type === "firstOrderC") return firstOrderC(g.c0, g.k, g.t);
  if (g.type === "dating") return timeForFraction(g.f, C14_HALF);
  if (g.type === "arrhenius") return arrhenius(g.Ea, g.t1, g.t2);
  if (g.type === "orderEffect") return orderEffect(g.order, g.factor);
  // thermochimie (THERMO ENGINE 001)
  if (g.type === "bondDH") return bondDH(g.rx);
  if (g.type === "heatQ") return heatQ(g.m, g.c, g.t2 - g.t1);
  if (g.type === "molarDH") return molarDH(g.q, g.n);
  if (g.type === "hess") return hessDiff(DF_H.co2, DF_H.co2 - DF_H.co);
  if (g.type === "scaleDH") return scaleDH(TH_RX[g.rx].exp, g.k);
  if (g.type === "gibbs") return gibbs(TH_G[g.g][0], TH_G[g.g][1], g.t);
  if (g.type === "crossT") return crossT(TH_G[g.g][0], TH_G[g.g][1]);
  // équilibres (EQUILIBRIUM ENGINE 001)
  if (g.type === "kc" || g.type === "qHI") return kcHI(g.h2, g.i2, g.hi);
  if (g.type === "eqHI") return eqHI(g.h2, g.i2, g.hi || 0);
  if (g.type === "reverseK") return reverseK(EB_K);
  // atome et noyau (ATOM ENGINE 001)
  if (g.type === "neutrons") return neutrons(g.Z, g.A);
  if (g.type === "ionE") return ionElectrons(g.Z, g.q);
  if (g.type === "avgMass") return avgMassApprox(g.Z);
  if (g.type === "valence") return valence(g.Z);
  if (g.type === "ionCharge") return ionCharge(g.Z);
  if (g.type === "alphaA") return alphaDaughter(g.Z, g.A).A;
  if (g.type === "alphaZ") return alphaDaughter(g.Z, g.A).Z;
  if (g.type === "betaZ") return betaMinusDaughter(g.Z, g.A).Z;
  if (g.type === "bindA") return bindingPerNucleon(g.Z + "-" + g.A);
  // géométrie des molécules (GEOMETRY ENGINE 001)
  if (g.type === "lonePairs") return lonePairs(g.mol);
  if (g.type === "steric") return stericNumber(g.mol);
  if (g.type === "angle") return angleOf(g.mol);
  if (g.type === "shape") return shapeOf(g.mol);
  if (g.type === "polar") return isPolar(g.mol) ? "polar" : "apolar";
  // tableau périodique (PERIODIC ENGINE 001)
  if (g.type === "period") return period(g.Z);
  if (g.type === "group") return group(g.Z);
  if (g.type === "periodLen") return periodLength(g.n);
  if (g.type === "deltaEN") return deltaEN(g.a, g.b);
  if (g.type === "extreme") return extreme(g.zs, g.prop, g.mode);
  // lumière et atome (LIGHT ENGINE 001)
  if (g.type === "photonE") return photonEV(g.nm);
  if (g.type === "freq") return freqTHz(g.nm);
  if (g.type === "levelE") return levelEV(g.n);
  if (g.type === "ionE1") return ionEV(g.n);
  if (g.type === "lineNm") return lineNm(g.up, g.low);
  if (g.type === "lineE") return lineEV(g.up, g.low);
  if (g.type === "limitNm") return limitNm(g.low);
  if (g.type === "series") return series(g.up, g.low);
  if (g.type === "region") return region(lineNm(g.up, g.low));
  if (g.type === "upperN") return upperFromMeasured(measuredNm(g.lo, g.hi), g.low);
  if (g.type === "shift") return shiftDir(g.p, g.sys, g.p === "q" ? kcHI(g.h2, g.i2, g.hi) : null);
  return null;
}
// valeur obtenue avec une erreur typique, pour reconnaître cette erreur (null si sans objet)
function gasMistakes(g) {
  const C = (t) => t;   // température laissée en °C
  const out = {};
  if (g.type === "kelvin") out.noK = g.c;
  if (g.type === "idealV") { out.celsius = g.t ? idealV(g.n, g.P, C(g.t)) : null; out.unitsL = idealV(g.n, g.P, toK(g.t)) / 1000; }
  if (g.type === "idealN") { out.celsius = idealN(g.V, g.P, C(g.t)); out.unitsL = idealN(g.V, g.P, toK(g.t)) * 1000; }
  if (g.type === "boyle") out.direct = (g.V1 * g.P2) / g.P1;
  if (g.type === "charles") out.celsius = (g.V1 * g.t2) / g.t1;
  if (g.type === "gaylussac") out.celsius = (g.P1 * g.t2) / g.t1;
  if (g.type === "gasMass") out.molar22 = (g.V / 22.4) * molarMass(RX_SP[g.sp]);
  if (g.type === "gasStoich") { const rx = RX[g.rx], ids = [...rx.l, ...rx.r], c = minimalCoefs(rx); if (c[ids.indexOf(g.to)] !== c[ids.indexOf(g.from)]) out.ratio = idealV(g.m / molarMass(RX_SP[g.from]), g.P, toK(g.t)); }
  if (g.type === "partial") out.percent = g.x * 100 * g.P;
  if (g.type === "gasDensity") out.celsius = gasDensity(molarMass(RX_SP[g.sp]), g.P, C(g.t));
  const M = g.sp ? molarMass(RX_SP[g.sp]) : 0;
  if (g.type === "massConc") out.unitsV = g.m / g.V;
  if (g.type === "molarConc") out.unitsV = g.m / M / g.V;
  if (g.type === "prepMass") { out.noVolume = g.C * M; out.unitsV = g.C * g.V * M; }
  if (g.type === "dilV") out.dilInverse = (g.C1 * g.V2) / g.C2;
  if (g.type === "dilC") out.dilInverse = (g.C1 * g.V2) / g.V1;
  if (g.type === "cmFromC") out.divide = g.C / M;
  if (g.type === "ionConc") out.stoichIon = g.C;
  if (g.type === "mix") out.average = (g.C1 + g.C2) / 2;
  if (g.type === "massFromCm") out.unitsV = g.Cm * g.V;
  if (g.type === "cFromCm") out.multiply = g.Cm * M;
  if (g.type === "avgRate") out.noDt = Math.abs(g.c1 - g.c0);
  if (g.type === "rateRatio") { out.sameRate = g.v; out.rateInverse = (g.v * g.a) / g.b; }
  if (g.type === "halfLife") { out.noLn2 = 1 / g.k; out.lnTimes = g.k * Math.LN2; }
  if (g.type === "kFromHalf") out.noLn2 = 1 / g.t;
  if (g.type === "afterHalves") { out.divN = g.m0 / (2 * g.n); out.oneHalf = g.m0 / 2; }
  if (g.type === "timeFraction" || g.type === "dating") { const th = g.type === "dating" ? C14_HALF : g.th; out.fractionLinear = th / g.f; out.fractionHalf = th * (1 / g.f) / 2; }
  if (g.type === "firstOrderC") out.expLinear = g.c0 * (1 - g.k * g.t);
  if (g.type === "arrhenius") { out.linearT = (g.t2 + 273.15) / (g.t1 + 273.15); out.celsius = Math.exp((g.Ea / 8.314462618) * (1 / g.t1 - 1 / g.t2)); }
  if (g.type === "orderEffect") out.orderLinear = g.factor;
  if (g.type === "bondDH") { out.signFlip = -bondDH(g.rx); out.noCoef = bondDHnoCoef(g.rx); }
  if (g.type === "heatQ") { out.unitsJ = heatQ(g.m, g.c, g.t2 - g.t1) * 1000; out.kelvinT = heatQ(g.m, g.c, g.t2 + 273.15); out.noMass = heatQ(1, g.c, g.t2 - g.t1); }
  if (g.type === "molarDH") { out.signFlip = -molarDH(g.q, g.n); out.qTimesN = g.q * g.n; }
  if (g.type === "hess") { const h2 = DF_H.co2 - DF_H.co; out.hessAdd = DF_H.co2 + h2; out.signFlip = h2 - DF_H.co2; }
  if (g.type === "scaleDH") { const h = TH_RX[g.rx].exp; out.signFlip = -h * g.k; out.noScale = -h; }
  if (g.type === "gibbs") { const [h, S] = TH_G[g.g]; out.unitsS = h - (g.t + 273.15) * S; out.gibbsC = h - (g.t * S) / 1000; }
  if (g.type === "crossT") { const [h, S] = TH_G[g.g]; out.crossK = (h * 1000) / S; out.unitsS = h / S; }
  if (g.type === "kc" || g.type === "qHI") { out.noSquare = g.hi / (g.h2 * g.i2); out.kInverted = (g.h2 * g.i2) / (g.hi * g.hi); }
  if (g.type === "eqHI") { out.totalHI = (g.hi || 0) + 2 * Math.min(g.h2, g.i2); out.noDouble = eqHI(g.h2, g.i2, g.hi || 0) / 2; }
  if (g.type === "reverseK") { out.sameK = EB_K; }
  if (g.type === "neutrons") { out.nucleonsA = g.A; out.addZA = g.A + g.Z; }
  if (g.type === "ionE") { out.chargeSign = g.Z + g.q; out.ignoreCharge = g.Z; }
  if (g.type === "avgMass") { out.plainMean = plainMean(g.Z); out.percentAbund = avgMassApprox(g.Z) * 100; }
  if (g.type === "valence") out.allElectrons = g.Z;
  if (g.type === "ionCharge") { const c = ionCharge(g.Z); out.ionSignOnly = Math.abs(c) !== c ? -c : null; out.ionLose = c < 0 ? 8 + c : -(8 - c); }
  if (g.type === "alphaA") { out.alphaA2 = g.A - 2; out.decayNoChange = g.A; }
  if (g.type === "alphaZ") { out.alphaAdd = g.Z + 2; out.alphaZ4 = g.Z - 4; }
  if (g.type === "betaZ") { out.betaMinus = g.Z - 1; out.decayNoChange = g.Z; }
  if (g.type === "photonE") out.photonInv = 1 / photonEV(g.nm);
  if (g.type === "levelE") { out.bohrSign = -levelEV(g.n); out.bohrN = levelEV(1) / g.n; }
  if (g.type === "ionE1") out.ionSign = -ionEV(g.n);
  if (g.type === "lineE") { out.levelSum = -(levelEV(g.up) + levelEV(g.low)); out.photonNeg = -lineEV(g.up, g.low); }
  if (g.type === "limitNm") out.seriesFirst = lineNm(g.low + 1, g.low);
  if (g.type === "upperN") out.nOneMore = upperFromMeasured(measuredNm(g.lo, g.hi), g.low) - 1;
  if (g.type === "period") out.periodGroup = group(g.Z);
  if (g.type === "group") { const v = valenceMain(g.Z); if (v !== group(g.Z)) out.groupOld = v; else out.groupPeriod = period(g.Z); }
  if (g.type === "periodLen") out.periodShort = 8;
  if (g.type === "deltaEN") out.enSum = prop(g.a, "en") + prop(g.b, "en");
  if (g.type === "lonePairs") out.lpNone = 0;
  if (g.type === "steric") out.snBondOrder = bondOrderSum(g.mol);
  if (g.type === "angle") { out.angleLp = 109.5; out.angleFlat = shapeOf(g.mol) === "pyram" ? 120 : 90; }
  if (g.type === "bindA") { const B = B_MEASURED[g.Z + "-" + g.A]; out.noDivideA = B; out.divZ = B / g.Z; }
  return out;
}
export function checkReaction(ms, ans) {
  const g = ms.goal, want = reactionExpected(g);
  if (ans === null || ans === undefined || ans === "" || (typeof ans === "number" && !isFinite(ans))) return { ok: false, why: "empty" };
  if (g.type === "balance") { const rx = RX[g.rx];
    if (!Array.isArray(ans) || ans.length !== want.length || ans.some((x) => !Number.isInteger(x) || x < 1)) return { ok: false, why: "zero" };
    const tl = atomTally(rx, ans), off = tl.find((x) => x.el !== "q" && x.left !== x.right); if (off) return { ok: false, why: "atoms", el: off.el, l: off.left, r: off.right };
    const qo = tl.find((x) => x.el === "q" && x.left !== x.right); if (qo) return { ok: false, why: "charge", l: qo.left, r: qo.right };
    const k = ans.reduce(gcd); if (k > 1) return { ok: false, why: "notMin", k };
    return { ok: true, value: want }; }
  if (g.type === "limiting") return ans === want ? { ok: true, value: want } : { ok: false, why: "limiting" };
  if (g.type === "classify") return ans === want ? { ok: true, value: want } : { ok: false, why: "classify" };
  if (["neutrons", "ionE", "valence", "alphaA", "alphaZ", "betaZ", "lonePairs", "steric", "period", "group", "periodLen", "upperN"].includes(g.type)) { const v = +ans; if (v === want) return { ok: true, value: want };
    for (const [why, x] of Object.entries(gasMistakes(g))) if (x !== null && v === x) return { ok: false, why }; return { ok: false, why: "value" }; }
  if (g.type === "shape") return ans === want ? { ok: true, value: want } : { ok: false, why: ans === "linear" && want === "bent4" ? "shapeLpLin" : (ans === "trig" && want === "pyram") ? "shapeLp" : want === "linear" ? "shapeDouble" : want === "tetra" ? "shapeFlat" : "shapeLp" };
  if (g.type === "series" || g.type === "region") return ans === want ? { ok: true, value: want } : { ok: false, why: g.type === "series" ? "seriesLow" : "regionNm" };
  if (g.type === "extreme") return ans === want ? { ok: true, value: want } : { ok: false, why: "trend_" + g.prop };
  if (g.type === "polar") return ans === want ? { ok: true, value: want } : { ok: false, why: want === "polar" ? "polBent" : "polSym" };
  if (g.type === "shift") return ans === want ? { ok: true, value: want } : { ok: false, why: shiftWhy(g.p, g.sys) };
  if (g.type === "role") return ans === want ? { ok: true, value: want } : { ok: false, why: "role" };
  if (g.type === "predict") return ans === want ? { ok: true, value: want } : { ok: false, why: want === "yes" ? "predictYes" : "predictNo" };
  if (g.type === "electrons") return +ans === want ? { ok: true, value: want } : { ok: false, why: "electrons" };
  if (g.type === "emf") { const v = +ans; if (Math.abs(v - want) <= g.tol) return { ok: true, value: want }; if (Math.abs(v + want) <= g.tol) return { ok: false, why: "emfOrder" };
    if (Math.abs(Math.abs(v) - Math.abs(E0[g.cathode] + E0[g.anode])) <= g.tol) return { ok: false, why: "emfSum" }; return { ok: false, why: "value" }; }
  if (g.type === "deposit") { const v = +ans, rel = (x) => Math.abs(v / x - 1) <= g.tol; if (rel(want)) return { ok: true, value: want }; const z = Math.abs(chargeOf(RX_SP[g.ion]));
    if (rel(want * z)) return { ok: false, why: "depositZ" }; return { ok: false, why: "value" }; }
  if (g.type === "ph" || g.type === "dilute") { const v = +ans; if (Math.abs(v - want) <= g.tol) return { ok: true, value: want };
    if (g.type === "ph" && g.base && Math.abs(v - (14 - want)) <= g.tol) return { ok: false, why: "pOH" };
    if (g.type === "dilute" && Math.abs(v - pHAcid(g.c)) <= g.tol) return { ok: false, why: "dilSame" };
    if (Math.abs(v + want) <= g.tol) return { ok: false, why: "sign" };
    return { ok: false, why: "phValue" }; }
  if (g.type === "h3o") { const v = +ans; if (Math.abs(v / want - 1) <= g.tol) return { ok: true, value: want }; if (Math.abs(v - g.pH) < 1e-9 || Math.abs(v + g.pH) < 1e-9) return { ok: false, why: "power" }; return { ok: false, why: "value" }; }
  if (["kelvin", "idealV", "idealN", "boyle", "charles", "gaylussac", "gasMass", "gasStoich", "partial", "gasDensity", "massConc", "molarConc", "prepMass", "dilV", "dilC", "cmFromC", "ionConc", "mix", "massFromCm", "cFromCm", "avgRate", "rateRatio", "halfLife", "kFromHalf", "afterHalves", "timeFraction", "firstOrderC", "dating", "arrhenius", "orderEffect", "bondDH", "heatQ", "molarDH", "hess", "scaleDH", "gibbs", "crossT", "kc", "qHI", "eqHI", "reverseK", "avgMass", "ionCharge", "bindA", "angle", "deltaEN", "photonE", "freq", "levelE", "ionE1", "lineNm", "lineE", "limitNm"].includes(g.type)) { const v = +ans, rel = (x) => x && isFinite(x) && Math.abs(v / x - 1) <= g.tol;
    if (rel(want)) return { ok: true, value: want };
    for (const [why, x] of Object.entries(gasMistakes(g))) if (rel(x)) return { ok: false, why };
    return { ok: false, why: "value" }; }
  if (g.type === "titrV" || g.type === "titrC") { const v = +ans, rel = (x) => Math.abs(v / x - 1) <= g.tol; if (rel(want)) return { ok: true, value: want };
    if (g.nH > 1 && (rel(want / g.nH) || rel(want * g.nH))) return { ok: false, why: "protons" };
    if (g.type === "titrV" && rel(want / 1000)) return { ok: false, why: "unitsV" };
    return { ok: false, why: "value" }; }
  const v = +ans, rel = (x) => Math.abs(v / x - 1) <= g.tol;
  if (rel(want)) return { ok: true, value: want };
  if (g.type === "molar") return rel(molarMassNoSubscripts(RX_SP[g.sp])) ? { ok: false, why: "subscript" } : { ok: false, why: "value" };
  if (g.type === "moles") return Math.abs(v - g.m * molarMass(RX_SP[g.sp])) / (g.m * molarMass(RX_SP[g.sp])) <= g.tol ? { ok: false, why: "inverse" } : { ok: false, why: "value" };
  if (g.type === "mass") { const rx = RX[g.rx], c = minimalCoefs(rx), ids = [...rx.l, ...rx.r], noRatio = (g.m / molarMass(RX_SP[g.from])) * molarMass(RX_SP[g.to]);
    if (c[ids.indexOf(g.to)] !== c[ids.indexOf(g.from)] && rel(noRatio)) return { ok: false, why: "ratio" };
    if (rel(g.m)) return { ok: false, why: "sameMass" };
    return { ok: false, why: "value" }; }
  return { ok: false, why: "value" };
}
