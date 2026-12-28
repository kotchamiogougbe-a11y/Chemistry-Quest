/* MOLECULAR ENGINE 002 — modèle des molécules : valences, hydrogènes implicites, formule brute (Hill), masse, insaturations,
   empreintes canoniques (molKey, molKey2), cycles, aromaticité, stéréocentres, nombres d'oxydation, géométrie VSEPR et plongement 3D,
   bibliothèque MOLLIB, défis, vérification à plusieurs niveaux (molValidate).
   Extrait tel quel de chemistry-quest.jsx le 19 décembre 2026 (décision validée « Chemistry Quest Game — Mission 001 ») :
   aucun changement de comportement ; calcul pur, réutilisable par le jeu et les autres produits KOTCHAMI RUCHE. */
import { RX_N, plN } from "./plural.js";
import { ELDATA } from "../data/elements.js";
const SUPDIG = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];   // copie locale (aussi définie dans l'application)
export const MVAL = { H: 1, C: 4, N: 3, O: 2, S: 2, P: 3, F: 1, Cl: 1, Br: 1, I: 1 };
export const MVE = { H: 1, C: 4, N: 5, O: 6, S: 6, P: 5, F: 7, Cl: 7, Br: 7, I: 7 };     // électrons de valence
export const MMASS = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, S: 32.06, P: 30.974, F: 18.998, Cl: 35.45, Br: 79.904, I: 126.904 };
export const MOL_ELEMS = ["C", "H", "O", "N", "S", "Cl", "F", "Br", "I", "P"];
export const molBondSum = (m, i) => m.bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.o : 0), 0);
export const MVALX = { S: [2, 4, 6], P: [3, 5], Cl: [1, 3, 5, 7], Br: [1, 3, 5, 7], I: [1, 3, 5, 7] };
export const molVal = (m, i) => { const a = m.atoms[i], q = a.q || 0;
  if (!q) { const X = MVALX[a.el]; if (X) { const bs = molBondSum(m, i); for (const v of X) if (v >= bs) return v; return X[X.length - 1]; } return MVAL[a.el] || 0; }
  const v = (MVE[a.el] || 0) - q; if (a.el === "H") return v === 1 ? 1 : 0; return Math.max(0, v >= 4 ? 8 - v : v); };
// capacité : combien de liaisons on peut encore ajouter sur l'atome (jusqu'à sa plus grande valence)
export const molCap = (m, i) => { const a = m.atoms[i]; if (!a.q && MVALX[a.el]) return Math.max(0, MVALX[a.el][MVALX[a.el].length - 1] - molBondSum(m, i)); return molFreeV(m, i); };
export const molCharge = (m) => m.atoms.reduce((s, a) => s + (a.q || 0), 0);
export const supQ = (q) => (q ? (Math.abs(q) > 1 ? String(Math.abs(q)).split("").map((d) => SUPDIG[+d]).join("") : "") + (q > 0 ? "⁺" : "⁻") : "");
export const molFreeV = (m, i) => Math.max(0, molVal(m, i) - molBondSum(m, i));   // liaisons encore libres sur l'atome i
// hydrogènes implicites : complétés automatiquement, sauf en mode « atomes libres » (m.free) où l'on place soi-même chaque atome
export const molHimp = (m, i) => (m.free ? 0 : molFreeV(m, i));
export const MOX_Z = { H: 1, C: 6, N: 7, O: 8, S: 16, P: 15, F: 9, Cl: 17, Br: 35, I: 53 };
export const moxEN = (el) => (el === "H" ? 0 : ELDATA[MOX_Z[el] - 1][4]);
export function molOx(m) {
  const A = m.atoms, ox = A.map((a) => a.q || 0), sg = (x, y) => (x === y ? 0 : moxEN(x) > moxEN(y) ? 1 : -1);
  for (const b of m.bonds) { const s1 = sg(A[b.b].el, A[b.a].el); ox[b.a] += b.o * s1; ox[b.b] -= b.o * s1; }
  A.forEach((a, i) => { const h = molHimp(m, i); if (h) ox[i] += h * sg("H", a.el); });
  return ox;
}
export const molOver = (m, i) => molBondSum(m, i) > molVal(m, i);
export const molNb = (m, i) => m.bonds.filter((b) => b.a === i || b.b === i).map((b) => ({ j: b.a === i ? b.b : b.a, o: b.o }));
// VSEPR et hybridation de chaque atome central (au moins deux voisins, hydrogènes compris)
export const HYB = { 2: "sp", 3: "sp²", 4: "sp³", 5: "sp³d", 6: "sp³d²" };
export function molVsepr(m) {
  const geo = molGeometry(m);
  return m.atoms.map((a, i) => { const g = geo[i]; if (g.deg < 2 || g.fv) return null;
    return { ax: "AX" + subN(g.deg) + (g.lp ? "E" + subN(g.lp) : ""), hyb: HYB[g.sn] || "" }; });
}
// Carbone asymétrique : carbone tétraédrique lié à quatre groupes tous différents.
// Chaque groupe est décrit par un arbre canonique (éléments, ordres de liaison, hydrogènes), parcouru jusqu'à 10 liaisons ;
// un cycle est suivi sans repasser par le même atome. Les groupes identiques donnent la même description.
export function molChiral(m) {
  const geo = molGeometry(m);
  const desc = (j, from, o, path, d) => {
    const a = m.atoms[j]; let s = o + a.el + (a.q ? "q" + a.q : "") + "h" + molHimp(m, j);
    if (d >= 10) return s;
    const kids = molNb(m, j).filter((x) => x.j !== from && !path.has(x.j)).map((x) => { path.add(x.j); const t = desc(x.j, j, x.o, path, d + 1); path.delete(x.j); return t; }).sort();
    return s + "(" + kids.join(",") + ")";
  };
  return m.atoms.map((a, i) => {
    if (a.el !== "C" || a.q || geo[i].deg !== 4 || geo[i].lp) return false;
    const h = molHimp(m, i); if (h > 1) return false;
    const nb = molNb(m, i); if (nb.some((x) => x.o > 1)) return false;
    const g = nb.map((x) => desc(x.j, i, 1, new Set([i, x.j]), 1)); if (h) g.push("H");
    return new Set(g).size === 4;
  });
}
export function molCounts(m) {
  const c = {};
  m.atoms.forEach((a, i) => { c[a.el] = (c[a.el] || 0) + 1; const h = molHimp(m, i); if (h) c.H = (c.H || 0) + h; });
  return c;
}
export const SUBD = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
export const subN = (n) => (n === 1 ? "" : String(n).split("").map((d) => SUBD[+d]).join(""));
export function molFormula(m) {   // ordre de Hill : C, H, puis alphabétique
  const c = molCounts(m), keys = Object.keys(c);
  const order = c.C ? ["C", "H", ...keys.filter((k) => k !== "C" && k !== "H").sort()] : keys.sort();
  return order.filter((k) => c[k]).map((k) => k + subN(c[k])).join("") + supQ(molCharge(m));
}
export const molMass = (m) => { const c = molCounts(m); return Object.keys(c).reduce((s, k) => s + c[k] * MMASS[k], 0); };
export function molDBE(m) {    // insaturations : C − H/2 − X/2 + N/2 + 1
  const c = molCounts(m), X = (c.F || 0) + (c.Cl || 0) + (c.Br || 0) + (c.I || 0);
  if (!c.C) return null;
  return c.C - (c.H || 0) / 2 - X / 2 + ((c.N || 0) + (c.P || 0)) / 2 + 1;
}
// Empreinte canonique (Morgan simplifiée) : reconnaît une molécule quel que soit le dessin
// Forme normalisée : H explicites terminaux rendus implicites (null si, en mode « atomes libres », il reste des liaisons libres)
export function molNorm(m) {
  if (m.free && m.atoms.some((_, i) => molFreeV(m, i) > 0)) return null;
  if (m.atoms.some((_, i) => molOver(m, i))) return m.free ? { atoms: m.atoms, bonds: m.bonds } : m;
  const drop = m.atoms.map((a, i) => { if (a.el !== "H") return false; const nb = molNb(m, i); return nb.length === 1 && nb[0].o === 1 && m.atoms[nb[0].j].el !== "H"; });
  if (!m.free && !drop.some(Boolean)) return m;
  const map = [], atoms = [];
  m.atoms.forEach((a, i) => { if (!drop[i]) { map[i] = atoms.length; atoms.push(a.q ? { el: a.el, x: a.x, y: a.y, q: a.q } : { el: a.el, x: a.x, y: a.y }); } });
  return { atoms, bonds: m.bonds.filter((b) => !drop[b.a] && !drop[b.b]).map((b) => ({ a: map[b.a], b: map[b.b], o: b.o })) };
}
export function molKey(m) {
  const z = molNorm(m);
  if (z && z !== m) return molKey(z);
  const n = m.atoms.length;
  let inv = m.atoms.map((a, i) => `${a.el}${a.q ? "q" + a.q : ""}${molHimp(m, i)}${z ? "" : "r" + molFreeV(m, i)}`);
  for (let it = 0; it < 5; it++) {
    inv = inv.map((v, i) => v + "(" + molNb(m, i).map((x) => x.o + inv[x.j]).sort().join(",") + ")");
    const uniq = [...new Set(inv)].sort();
    inv = inv.map((v) => "#" + uniq.indexOf(v) + v.slice(0, 3));
  }
  return (z ? "" : "•") + molFormula(m) + "|" + inv.sort().join("") + "|" + n;
}
// Empreinte complète (affinement de Weisfeiler-Lehman jusqu'à stabilité, sans troncature) : distingue des isomères que molKey,
// plus rapide mais simplifiée, peut confondre (par exemple le dipeptide Gly-Ala et la glutamine, tous deux C₅H₁₀N₂O₃).
export function molKey2(m) {
  const z = molNorm(m); if (z && z !== m) return molKey2(z);
  const n = m.atoms.length, nb = m.atoms.map((_, i) => molNb(m, i));
  let lab = m.atoms.map((a, i) => `${a.el}${a.q ? "q" + a.q : ""}h${molHimp(m, i)}${z ? "" : "r" + molFreeV(m, i)}`), classes = new Set(lab).size, sig = lab;
  for (let it = 0; it < Math.min(n + 1, 60); it++) {
    sig = lab.map((v, i) => v + "(" + nb[i].map((x) => x.o + ":" + lab[x.j]).sort().join(",") + ")");
    const uniq = [...new Set(sig)].sort(); const next = sig.map((v) => String(uniq.indexOf(v)));
    if (uniq.length === classes && it > 0) break; classes = uniq.length; lab = next;
  }
  return molFormula(m) + "|" + [...sig].sort().join(";");
}
// Cycles (petits) : recherche des cycles simples jusqu'à 8 atomes
export function molRings(m) {
  const n = m.atoms.length, adj = m.atoms.map((_, i) => molNb(m, i).map((x) => x.j)), rings = [], seen = new Set();
  const dfs = (start, cur, path) => {
    if (path.length > 8) return;
    for (const j of adj[cur]) {
      if (j === start && path.length >= 3) {
        const key = [...path].sort((a, b) => a - b).join(",");
        if (!seen.has(key)) { seen.add(key); rings.push([...path]); }
      } else if (j > start && !path.includes(j)) dfs(start, j, [...path, j]);
    }
  };
  for (let s = 0; s < n; s++) dfs(s, s, [s]);
  return rings;
}
export const molBondO = (m, i, j) => { const b = m.bonds.find((x) => (x.a === i && x.b === j) || (x.a === j && x.b === i)); return b ? b.o : 0; };
export function molAromatic(m, rings) {   // cycle à 6 atomes C/N aux doubles liaisons alternées (Kekulé)
  const ar = new Set();
  rings.filter((r) => r.length === 6 && r.every((i) => m.atoms[i].el === "C" || m.atoms[i].el === "N")).forEach((r) => {
    let dbl = 0; for (let k = 0; k < 6; k++) if (molBondO(m, r[k], r[(k + 1) % 6]) === 2) dbl++;
    if (dbl === 3) r.forEach((i) => ar.add(i));
  });
  return ar;
}
// Groupes fonctionnels et famille principale
export function molAnalyze(m) {
  const g = [], A = m.atoms, rings = molRings(m), arom = molAromatic(m, rings);
  const add = (k, at) => { if (!g.some((x) => x.k === k && x.at === at)) g.push({ k, at }); };
  const cOnly = A.every((a) => a.el === "C" || a.el === "H");
  A.forEach((a, i) => {
    const nb = molNb(m, i), h = molHimp(m, i);
    if (a.el === "C") {
      const dO = nb.find((x) => x.o === 2 && A[x.j].el === "O");
      if (dO) {
        const others = nb.filter((x) => x.j !== dO.j);
        const oh = others.find((x) => A[x.j].el === "O" && molHimp(m, x.j) === 1);
        const oc = others.find((x) => A[x.j].el === "O" && molHimp(m, x.j) === 0 && molNb(m, x.j).length === 2);
        const nN = others.find((x) => A[x.j].el === "N");
        if (oh) add("acid", i); else if (oc) add("ester", i); else if (nN) add("amide", i);
        else if (h >= 1 || others.some((x) => A[x.j].el === "H")) add("aldehyde", i);
        else if (others.filter((x) => A[x.j].el === "C").length === 2) add("ketone", i);
      }
      nb.forEach((x) => { if (A[x.j].el === "C" && x.j > i) { if (x.o === 2 && !(arom.has(i) && arom.has(x.j))) add("alkene", i); if (x.o === 3) add("alkyne", i); } });
      if (nb.some((x) => x.o === 3 && A[x.j].el === "N")) add("nitrile", i);
    }
    if (a.el === "O" && nb.every((x) => x.o === 1)) {
      const cs = nb.filter((x) => A[x.j].el === "C");
      const carbonyl = (j) => molNb(m, j).some((x) => x.o === 2 && A[x.j].el === "O");
      if (h === 1 && cs.length === 1 && !carbonyl(cs[0].j)) add(arom.has(cs[0].j) ? "phenol" : "alcohol", i);
      if (h === 0 && cs.length === 2 && !cs.some((x) => carbonyl(x.j))) add("ether", i);
    }
    if (a.el === "N" && !nb.some((x) => x.o === 3)) {
      const cs = nb.filter((x) => A[x.j].el === "C");
      const acyl = cs.some((x) => molNb(m, x.j).some((y) => y.o === 2 && A[y.j].el === "O"));
      if (cs.length && !acyl && nb.every((x) => x.o === 1)) add("amine", i);
    }
    if (a.el === "S" && nb.every((x) => x.o === 1)) {
      const cs = nb.filter((x) => A[x.j].el === "C");
      if (h === 1 && cs.length === 1) add("thiol", i);
      if (h === 0 && cs.length === 2) add("sulfide", i);
    }
    if (["F", "Cl", "Br", "I"].includes(a.el) && nb.some((x) => A[x.j].el === "C")) add("halide", i);
  });
  if (arom.size) add("aromatic", [...arom][0]);
  const PRIO = ["acid", "ester", "amide", "nitrile", "aldehyde", "ketone", "alcohol", "phenol", "amine", "ether", "thiol", "sulfide", "halide", "aromatic", "alkyne", "alkene"];
  let fam = null;
  for (const k of PRIO) if (g.some((x) => x.k === k)) { fam = k; break; }
  const hasC = A.some((a) => a.el === "C");
  const nH = (molCounts(m).H || 0);
  if (!hasC || (nH === 0 && A.length <= 3 && A.every((a) => a.el === "C" || a.el === "O"))) fam = "inorganic";   // H₂O, NH₃, CO₂…
  else if (!fam && cOnly) fam = rings.length ? "cycloalkane" : "alkane";
  // classe d'un alcool : primaire / secondaire / tertiaire
  let alcClass = null;
  const al = g.find((x) => x.k === "alcohol");
  if (al) { const c = molNb(m, al.at).find((x) => A[x.j].el === "C"); if (c) { const k = molNb(m, c.j).filter((x) => A[x.j].el === "C").length; alcClass = k <= 1 ? 1 : k === 2 ? 2 : 3; } }
  return { groups: [...new Set(g.map((x) => x.k))], fam, rings: rings.length, arom: arom.size > 0, alcClass };
}
export function molGeometry(m) {   // pour chaque atome central : nombre stérique, doublets non liants, forme
  return m.atoms.map((a, i) => {
    const nb = molNb(m, i), h = molHimp(m, i), deg = nb.length + h;
    const fv = m.free ? molFreeV(m, i) : 0;   // électrons célibataires (liaisons encore libres) en mode « atomes libres »
    const bonding = molBondSum(m, i) + h;
    const lp = Math.max(0, Math.round(((MVE[a.el] || 0) - (a.q || 0) - bonding - fv) / 2));
    return { deg, lp, fv, sn: deg + (deg >= 2 ? lp : 0) };
  });
}
export const SHAPE = (sn, lp) => sn === 4 ? (lp === 0 ? "tetra" : lp === 1 ? "pyram" : "bent4") : sn === 3 ? (lp === 0 ? "trig" : "bent3") : sn === 2 ? "linear" : null;
export const ANGLE = { tetra: 109.5, pyram: 107, bent4: 104.5, trig: 120, bent3: 117, linear: 180 };
export function molEmbed3D(m) {
  const geo = molGeometry(m), P = [], E = [], kind = [];  // P : positions ; kind : 'a' atome, 'h' hydrogène implicite, 'l' doublet
  m.atoms.forEach((a, i) => { P.push([a.x, -a.y, (i % 3 - 1) * 0.15]); kind.push({ t: "a", el: a.el, i }); });
  const nbs = m.atoms.map((_, i) => molNb(m, i).map((x) => ({ j: x.j, o: x.o })));
  let rnd = 7; const rr = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647 - 0.5; };
  m.atoms.forEach((a, i) => {
    const h = molHimp(m, i), lp = geo[i].deg >= 2 ? geo[i].lp : 0;
    for (let k = 0; k < h + lp; k++) {
      const id = P.length;
      P.push([P[i][0] + rr() * 0.8, P[i][1] + rr() * 0.8, P[i][2] + rr() * 0.8]);
      const isH = k < h;
      kind.push({ t: isH ? "h" : "l", el: isH ? "H" : "", i: id });
      nbs[i].push({ j: id, o: 1, lp: !isH });
      nbs.push([{ j: i, o: 1 }]);
    }
  });
  const cons = [];   // contraintes de distance [i, j, d, poids]
  const blen = (i, j, o) => {
    const hi = kind[i].el === "H" || kind[j].el === "H";
    if (kind[i].t === "l" || kind[j].t === "l") return 0.55;
    return hi ? 0.72 : o === 3 ? 0.8 : o === 2 ? 0.88 : 1.0;
  };
  nbs.forEach((list, i) => list.forEach((x) => { if (x.j > i) cons.push([i, x.j, blen(i, x.j, x.o), 1]); }));
  m.atoms.forEach((a, i) => {
    const list = nbs[i]; if (list.length < 2) return;
    const shp = SHAPE(geo[i].sn, geo[i].lp);
    if (!shp && geo[i].sn >= 5) {   // octet étendu (PCl₅, SF₆…) : les directions s'écartent d'au moins 90° (contrainte à sens unique)
      for (let p = 0; p < list.length; p++) for (let q = p + 1; q < list.length; q++) { const d1 = blen(i, list[p].j, list[p].o), d2 = blen(i, list[q].j, list[q].o);
        cons.push([list[p].j, list[q].j, Math.sqrt(d1 * d1 + d2 * d2), -0.6]); }
      return;
    }
    if (!shp) return;
    const ang = (ANGLE[shp] * Math.PI) / 180;
    for (let p = 0; p < list.length; p++) for (let q = p + 1; q < list.length; q++) {
      const a1 = list[p], a2 = list[q];
      let th = ang;
      if (a1.lp || a2.lp) th = geo[i].sn === 4 ? 1.95 : geo[i].sn === 3 ? 2.12 : ang;   // les doublets « poussent » davantage
      const d1 = blen(i, a1.j, a1.o), d2 = blen(i, a2.j, a2.o);
      cons.push([a1.j, a2.j, Math.sqrt(d1 * d1 + d2 * d2 - 2 * d1 * d2 * Math.cos(th)), 0.6]);
    }
  });
  // cycles à 6 atomes : atomes opposés à deux longueurs de liaison → cycle plan (benzène)
  molRings(m).filter((r) => r.length === 6).forEach((r) => { for (let k = 0; k < 3; k++) cons.push([r[k], r[k + 3], 1.88, 0.5]); });
  const N = P.length;
  for (let it = 0; it < 600; it++) {
    for (const [i, j, d, w0] of cons) {
      const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], dz = P[j][2] - P[i][2];
      const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; if (w0 < 0 && L >= d) continue;
      const w = Math.abs(w0), f = ((L - d) / L) * 0.5 * w;
      P[i][0] += dx * f; P[i][1] += dy * f; P[i][2] += dz * f; P[j][0] -= dx * f; P[j][1] -= dy * f; P[j][2] -= dz * f;
    }
    if (it % 3 === 0) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {   // pas de chevauchement
      if (kind[i].t === "l" || kind[j].t === "l") continue;
      const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], dz = P[j][2] - P[i][2];
      const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
      if (L < 0.95 && !nbs[i].some((x) => x.j === j)) { const f = ((L - 0.95) / L) * 0.15; P[i][0] += dx * f; P[i][1] += dy * f; P[i][2] += dz * f; P[j][0] -= dx * f; P[j][1] -= dy * f; P[j][2] -= dz * f; }
    }
  }
  const cx = P.reduce((s, p) => s + p[0], 0) / N, cy = P.reduce((s, p) => s + p[1], 0) / N, cz = P.reduce((s, p) => s + p[2], 0) / N;
  const pts = P.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  const bonds = [];
  m.bonds.forEach((b) => bonds.push([b.a, b.b, b.o]));
  nbs.forEach((list, i) => list.forEach((x) => { if (x.j > i && x.j >= m.atoms.length && kind[x.j].t === "h") bonds.push([i, x.j, 1]); }));
  return { pts, kind, bonds };
}
export const HEX = (r = 1, rot = 30) => [0, 1, 2, 3, 4, 5].map((k) => [r * Math.cos(((rot + 60 * k) * Math.PI) / 180), r * Math.sin(((rot + 60 * k) * Math.PI) / 180)]);
export const ZIG = (n, x0 = 0) => Array.from({ length: n }, (_, k) => [x0 + k * 0.87, k % 2 ? -0.5 : 0]);
export function molMake(atoms, bonds) { return { atoms: atoms.map(([el, x, y, q]) => (q ? { el, x, y, q } : { el, x, y })), bonds: bonds.map(([a, b, o]) => ({ a, b, o: o || 1 })) }; }
export const ring6 = (els, dbl) => { const h = HEX(); return { at: h.map((p, k) => [els[k] || "C", p[0], p[1]]), bo: [0, 1, 2, 3, 4, 5].map((k) => [k, (k + 1) % 6, dbl && k % 2 === 0 ? 2 : 1]) }; };
export const MOLLIB = (() => {
  const L = {};
  const def = (id, fr, en, ar, atoms, bonds, f) => { L[id] = { id, n: { fr, en, ar }, m: molMake(atoms, bonds), f }; };
  def("h2", "dihydrogène", "hydrogen (H₂)", "ثنائي الهيدروجين", [["H", 0, 0], ["H", 0.75, 0]], [[0, 1]]);
  def("o2", "dioxygène", "oxygen (O₂)", "ثنائي الأكسجين", [["O", 0, 0], ["O", 0.9, 0]], [[0, 1, 2]]);
  def("n2", "diazote", "nitrogen (N₂)", "ثنائي النيتروجين", [["N", 0, 0], ["N", 0.85, 0]], [[0, 1, 3]]);
  def("h2o", "eau", "water", "الماء", [["O", 0, 0]], [], "H₂O");
  def("co2", "dioxyde de carbone", "carbon dioxide", "ثاني أكسيد الكربون", [["O", -1, 0], ["C", 0, 0], ["O", 1, 0]], [[0, 1, 2], [1, 2, 2]]);
  def("ch4", "méthane", "methane", "الميثان", [["C", 0, 0]], []);
  def("nh3", "ammoniac", "ammonia", "الأمونيا", [["N", 0, 0]], [], "NH₃");
  def("hcl", "chlorure d'hydrogène", "hydrogen chloride", "كلوريد الهيدروجين", [["Cl", 0, 0]], [], "HCl");
  // petites molécules minérales : ce que deux atomes (ou un peu plus) peuvent former
  def("hf", "fluorure d'hydrogène", "hydrogen fluoride", "فلوريد الهيدروجين", [["F", 0, 0]], [], "HF");
  def("hbr", "bromure d'hydrogène", "hydrogen bromide", "بروميد الهيدروجين", [["Br", 0, 0]], [], "HBr");
  def("hi", "iodure d'hydrogène", "hydrogen iodide", "يوديد الهيدروجين", [["I", 0, 0]], [], "HI");
  def("f2", "difluor", "fluorine (F₂)", "ثنائي الفلور", [["F", 0, 0], ["F", 0.9, 0]], [[0, 1]]);
  def("cl2", "dichlore", "chlorine (Cl₂)", "ثنائي الكلور", [["Cl", 0, 0], ["Cl", 1, 0]], [[0, 1]]);
  def("br2", "dibrome", "bromine (Br₂)", "ثنائي البروم", [["Br", 0, 0], ["Br", 1, 0]], [[0, 1]]);
  def("i2", "diiode", "iodine (I₂)", "ثنائي اليود", [["I", 0, 0], ["I", 1, 0]], [[0, 1]]);
  def("h2o2", "peroxyde d'hydrogène (eau oxygénée)", "hydrogen peroxide", "بيروكسيد الهيدروجين (الماء الأكسجيني)", [["O", 0, 0], ["O", 0.9, -0.4]], [[0, 1]], "H₂O₂");
  def("n2h4", "hydrazine", "hydrazine", "الهيدرازين", [["N", 0, 0], ["N", 0.9, -0.4]], [[0, 1]], "N₂H₄");
  def("h2s", "sulfure d'hydrogène", "hydrogen sulfide", "كبريتيد الهيدروجين", [["S", 0, 0]], [], "H₂S");
  def("ph3", "phosphine", "phosphine", "الفوسفين", [["P", 0, 0]], [], "PH₃");
  def("hcn", "cyanure d'hydrogène", "hydrogen cyanide", "سيانيد الهيدروجين", [["C", 0, 0], ["N", 1, 0]], [[0, 1, 3]], "HCN");
  def("cs2", "disulfure de carbone", "carbon disulfide", "ثنائي كبريتيد الكربون", [["S", -1, 0], ["C", 0, 0], ["S", 1, 0]], [[0, 1, 2], [1, 2, 2]]);
  def("of2", "difluorure d'oxygène", "oxygen difluoride", "ثنائي فلوريد الأكسجين", [["F", -0.8, 0.5], ["O", 0, 0], ["F", 0.8, 0.5]], [[0, 1], [1, 2]]);
  def("nf3", "trifluorure d'azote", "nitrogen trifluoride", "ثلاثي فلوريد النيتروجين", [["N", 0, 0], ["F", 1, 0], ["F", -0.5, 0.87], ["F", -0.5, -0.87]], [[0, 1], [0, 2], [0, 3]]);
  def("ncl3", "trichlorure d'azote", "nitrogen trichloride", "ثلاثي كلوريد النيتروجين", [["N", 0, 0], ["Cl", 1, 0], ["Cl", -0.5, 0.87], ["Cl", -0.5, -0.87]], [[0, 1], [0, 2], [0, 3]]);
  def("pcl3", "trichlorure de phosphore", "phosphorus trichloride", "ثلاثي كلوريد الفوسفور", [["P", 0, 0], ["Cl", 1, 0], ["Cl", -0.5, 0.87], ["Cl", -0.5, -0.87]], [[0, 1], [0, 2], [0, 3]]);
  // ions et molécules qui demandent des charges formelles (règle de l'octet respectée sur chaque atome)
  def("oh", "ion hydroxyde", "hydroxide ion", "أيون الهيدروكسيد", [["O", 0, 0, -1]], [], "OH⁻");
  def("h3o", "ion oxonium", "hydronium ion", "أيون الهيدرونيوم", [["O", 0, 0, 1]], [], "H₃O⁺");
  def("nh4", "ion ammonium", "ammonium ion", "أيون الأمونيوم", [["N", 0, 0, 1]], [], "NH₄⁺");
  def("co", "monoxyde de carbone", "carbon monoxide", "أحادي أكسيد الكربون", [["C", 0, 0, -1], ["O", 0.9, 0, 1]], [[0, 1, 3]], "CO");
  def("cn", "ion cyanure", "cyanide ion", "أيون السيانيد", [["C", 0, 0, -1], ["N", 0.9, 0]], [[0, 1, 3]], "CN⁻");
  def("o3", "ozone", "ozone", "الأوزون", [["O", -0.8, 0.5], ["O", 0, 0, 1], ["O", 0.8, 0.5, -1]], [[0, 1, 2], [1, 2]], "O₃");
  def("no3", "ion nitrate", "nitrate ion", "أيون النترات", [["N", 0, 0, 1], ["O", 0, -1], ["O", -0.87, 0.5, -1], ["O", 0.87, 0.5, -1]], [[0, 1, 2], [0, 2], [0, 3]], "NO₃⁻");
  def("no2m", "ion nitrite", "nitrite ion", "أيون النتريت", [["O", -0.8, 0.5], ["N", 0, 0], ["O", 0.8, 0.5, -1]], [[0, 1, 2], [1, 2]], "NO₂⁻");
  def("co3", "ion carbonate", "carbonate ion", "أيون الكربونات", [["C", 0, 0], ["O", 0, -1], ["O", -0.87, 0.5, -1], ["O", 0.87, 0.5, -1]], [[0, 1, 2], [0, 2], [0, 3]], "CO₃²⁻");
  // octet étendu (S, P, Cl) : écriture des manuels avec doubles liaisons
  def("so2", "dioxyde de soufre", "sulfur dioxide", "ثاني أكسيد الكبريت", [["O", -0.9, 0.5], ["S", 0, 0], ["O", 0.9, 0.5]], [[0, 1, 2], [1, 2, 2]], "SO₂");
  def("so3", "trioxyde de soufre", "sulfur trioxide", "ثالث أكسيد الكبريت", [["S", 0, 0], ["O", 0, -1], ["O", -0.87, 0.5], ["O", 0.87, 0.5]], [[0, 1, 2], [0, 2, 2], [0, 3, 2]], "SO₃");
  def("h2so4", "acide sulfurique", "sulfuric acid", "حمض الكبريتيك", [["S", 0, 0], ["O", 0, -1], ["O", 0, 1], ["O", -1, 0], ["O", 1, 0]], [[0, 1, 2], [0, 2, 2], [0, 3], [0, 4]], "H₂SO₄");
  def("so4", "ion sulfate", "sulfate ion", "أيون الكبريتات", [["S", 0, 0], ["O", 0, -1], ["O", 0, 1], ["O", -1, 0, -1], ["O", 1, 0, -1]], [[0, 1, 2], [0, 2, 2], [0, 3], [0, 4]], "SO₄²⁻");
  def("h3po4", "acide phosphorique", "phosphoric acid", "حمض الفوسفوريك", [["P", 0, 0], ["O", 0, -1], ["O", -1, 0.3], ["O", 1, 0.3], ["O", 0, 1]], [[0, 1, 2], [0, 2], [0, 3], [0, 4]], "H₃PO₄");
  def("po4", "ion phosphate", "phosphate ion", "أيون الفوسفات", [["P", 0, 0], ["O", 0, -1], ["O", -1, 0.3, -1], ["O", 1, 0.3, -1], ["O", 0, 1, -1]], [[0, 1, 2], [0, 2], [0, 3], [0, 4]], "PO₄³⁻");
  def("sf6", "hexafluorure de soufre", "sulfur hexafluoride", "سداسي فلوريد الكبريت", [["S", 0, 0], ["F", 1, 0], ["F", -1, 0], ["F", 0.5, 0.87], ["F", -0.5, 0.87], ["F", 0.5, -0.87], ["F", -0.5, -0.87]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6]], "SF₆");
  def("pcl5", "pentachlorure de phosphore", "phosphorus pentachloride", "خماسي كلوريد الفوسفور", [["P", 0, 0], ["Cl", 0, -1.1], ["Cl", 1.05, -0.34], ["Cl", 0.65, 0.89], ["Cl", -0.65, 0.89], ["Cl", -1.05, -0.34]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]], "PCl₅");
  def("hclo4", "acide perchlorique", "perchloric acid", "حمض البيركلوريك", [["Cl", 0, 0], ["O", 0, -1], ["O", -1, 0.3], ["O", 1, 0.3], ["O", 0, 1]], [[0, 1, 2], [0, 2, 2], [0, 3, 2], [0, 4]], "HClO₄");
  def("dmso", "diméthylsulfoxyde (DMSO)", "dimethyl sulfoxide (DMSO)", "ثنائي ميثيل سلفوكسيد", [["S", 0, 0], ["O", 0, -1], ["C", -0.95, 0.5], ["C", 0.95, 0.5]], [[0, 1, 2], [0, 2], [0, 3]], "C₂H₆OS");
  def("hco3", "ion hydrogénocarbonate", "bicarbonate ion", "أيون البيكربونات", [["C", 0, 0], ["O", 0, -1], ["O", -0.87, 0.5], ["O", 0.87, 0.5, -1]], [[0, 1, 2], [0, 2], [0, 3]], "HCO₃⁻");
  def("ch3coo", "ion éthanoate (acétate)", "acetate ion", "أيون الأسيتات", [["C", -0.9, 0.5], ["C", 0, 0], ["O", 0, -1], ["O", 0.87, 0.5, -1]], [[0, 1], [1, 2, 2], [1, 3]], "CH₃COO⁻");
  def("nh2m", "ion amidure", "amide ion", "أيون الأميد", [["N", 0, 0, -1]], [], "NH₂⁻");
  def("ethane", "éthane", "ethane", "الإيثان", [["C", 0, 0], ["C", 1, 0]], [[0, 1]]);
  def("ethene", "éthène (éthylène)", "ethene (ethylene)", "الإيثين (الإيثيلين)", [["C", 0, 0], ["C", 1, 0]], [[0, 1, 2]]);
  def("ethyne", "éthyne (acétylène)", "ethyne (acetylene)", "الإيثاين (الأسيتيلين)", [["C", 0, 0], ["C", 1, 0]], [[0, 1, 3]]);
  def("propane", "propane", "propane", "البروبان", ZIG(3).map((p) => ["C", ...p]), [[0, 1], [1, 2]]);
  def("butane", "butane", "butane", "البوتان", ZIG(4).map((p) => ["C", ...p]), [[0, 1], [1, 2], [2, 3]]);
  def("isobutane", "méthylpropane", "methylpropane", "ميثيل بروبان", [["C", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["C", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3]]);
  def("cyclopropane", "cyclopropane", "cyclopropane", "البروبان الحلقي", [["C", 0, 0], ["C", 1, 0], ["C", 0.5, -0.87]], [[0, 1], [1, 2], [2, 0]]);
  { const r = ring6("CCCCCC", false); def("cyclohexane", "cyclohexane", "cyclohexane", "الهكسان الحلقي", r.at, r.bo); }
  { const r = ring6("CCCCCC", true); def("benzene", "benzène", "benzene", "البنزين", r.at, r.bo); }
  { const r = ring6("CCCCCC", true); def("toluene", "toluène (méthylbenzène)", "toluene (methylbenzene)", "التولوين (ميثيل البنزين)", [...r.at, ["C", 1.73, 1]], [...r.bo, [0, 6]]); }
  { const r = ring6("CCCCCC", true); def("phenol", "phénol", "phenol", "الفينول", [...r.at, ["O", 1.73, 1]], [...r.bo, [0, 6]]); }
  def("methanol", "méthanol", "methanol", "الميثانول", [["C", 0, 0], ["O", 1, 0]], [[0, 1]]);
  def("ethanol", "éthanol", "ethanol", "الإيثانول", [["C", 0, 0], ["C", 0.87, -0.5], ["O", 1.74, 0]], [[0, 1], [1, 2]]);
  def("propan2ol", "propan-2-ol", "propan-2-ol", "البروبان-2-ول", [["C", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["O", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3]]);
  def("dme", "méthoxyméthane", "methoxymethane", "ميثوكسي ميثان", [["C", 0, 0], ["O", 0.87, -0.5], ["C", 1.74, 0]], [[0, 1], [1, 2]]);
  def("methanal", "méthanal (formaldéhyde)", "methanal (formaldehyde)", "الميثانال (الفورمالديهيد)", [["C", 0, 0], ["O", 1, 0]], [[0, 1, 2]]);
  def("ethanal", "éthanal", "ethanal", "الإيثانال", [["C", 0, 0], ["C", 0.87, -0.5], ["O", 1.74, 0]], [[0, 1], [1, 2, 2]]);
  def("propanone", "propanone (acétone)", "propanone (acetone)", "البروبانون (الأسيتون)", [["C", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["O", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3, 2]]);
  def("hcooh", "acide méthanoïque", "methanoic acid", "حمض الميثانويك", [["O", 0, -0.5], ["C", 0.87, 0], ["O", 1.74, -0.5]], [[0, 1, 2], [1, 2]]);
  def("acetic", "acide éthanoïque (acide acétique)", "ethanoic (acetic) acid", "حمض الإيثانويك (حمض الخل)", [["C", 0, 0], ["C", 0.87, -0.5], ["O", 1.74, 0], ["O", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3, 2]]);
  def("etoac", "éthanoate d'éthyle", "ethyl ethanoate", "إيثانوات الإيثيل", [["C", 0, 0], ["C", 0.87, -0.5], ["O", 0.87, -1.5], ["O", 1.74, 0], ["C", 2.61, -0.5], ["C", 3.48, 0]], [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5]]);
  def("methylamine", "méthylamine (méthanamine)", "methylamine (methanamine)", "ميثيل أمين", [["C", 0, 0], ["N", 1, 0]], [[0, 1]]);
  def("acetamide", "éthanamide", "ethanamide", "الإيثاناميد", [["C", 0, 0], ["C", 0.87, -0.5], ["N", 1.74, 0], ["O", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3, 2]]);
  def("acetonitrile", "éthanenitrile", "ethanenitrile", "الإيثان نتريل", [["C", 0, 0], ["C", 1, 0], ["N", 1.85, 0]], [[0, 1], [1, 2, 3]]);
  def("ch3cl", "chlorométhane", "chloromethane", "كلوروميثان", [["C", 0, 0], ["Cl", 1, 0]], [[0, 1]]);
  def("ch2cl2", "dichlorométhane", "dichloromethane", "ثنائي كلوروميثان", [["C", 0, 0], ["Cl", 1, 0], ["Cl", 0, -1]], [[0, 1], [0, 2]]);
  def("chcl3", "trichlorométhane (chloroforme)", "trichloromethane (chloroform)", "ثلاثي كلوروميثان (الكلوروفورم)", [["C", 0, 0], ["Cl", 1, 0], ["Cl", 0, -1], ["Cl", -1, 0]], [[0, 1], [0, 2], [0, 3]]);
  def("ccl4", "tétrachlorométhane", "tetrachloromethane", "رباعي كلوروميثان", [["C", 0, 0], ["Cl", 1, 0], ["Cl", 0, -1], ["Cl", -1, 0], ["Cl", 0, 1]], [[0, 1], [0, 2], [0, 3], [0, 4]]);
  def("propene", "propène", "propene", "البروبين", ZIG(3).map((p) => ["C", ...p]), [[0, 1], [1, 2, 2]]);
  def("chloroethane", "chloroéthane", "chloroethane", "كلوروإيثان", [["C", 0, 0], ["C", 0.87, -0.5], ["Cl", 1.74, 0]], [[0, 1], [1, 2]]);
  def("bromoethane", "bromoéthane", "bromoethane", "بروموإيثان", [["C", 0, 0], ["C", 0.87, -0.5], ["Br", 1.74, 0]], [[0, 1], [1, 2]]);
  def("dibromoethane", "1,2-dibromoéthane", "1,2-dibromoethane", "1,2-ثنائي بروموإيثان", [["Br", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["Br", 2.61, -0.5]], [[0, 1], [1, 2], [2, 3]]);
  def("dichloroethane", "1,2-dichloroéthane", "1,2-dichloroethane", "1,2-ثنائي كلوروإيثان", [["Cl", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["Cl", 2.61, -0.5]], [[0, 1], [1, 2], [2, 3]]);
  def("dibromoethene", "1,2-dibromoéthène", "1,2-dibromoethene", "1,2-ثنائي بروموإيثين", [["Br", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["Br", 2.61, -0.5]], [[0, 1], [1, 2, 2], [2, 3]]);
  def("bromopropane2", "2-bromopropane", "2-bromopropane", "2-بروموبروبان", [["C", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["Br", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3]]);
  { const r = ring6("CCCCCC", true); def("bromobenzene", "bromobenzène", "bromobenzene", "بروموبنزين", [...r.at, ["Br", 1.73, 1]], [...r.bo, [0, 6]]); }
  { const r = ring6("CCCCCC", true); def("salicylic", "acide salicylique", "salicylic acid", "حمض الساليسيليك", [...r.at, ["C", 1.73, 1], ["O", 1.73, 2], ["O", 2.6, 0.5], ["O", 1.73, -1]], [...r.bo, [0, 6], [6, 7, 2], [6, 8], [5, 9]]); }
  { const r = ring6("CCCCCC", true); def("aspirin", "aspirine (acide acétylsalicylique)", "aspirin (acetylsalicylic acid)", "الأسبرين (حمض الأسيتيل ساليسيليك)", [...r.at, ["C", 1.73, 1], ["O", 1.73, 2], ["O", 2.6, 0.5], ["O", 1.73, -1], ["C", 2.6, -1.5], ["O", 3.46, -1], ["C", 2.6, -2.5]], [...r.bo, [0, 6], [6, 7, 2], [6, 8], [5, 9], [9, 10], [10, 11, 2], [10, 12]]); }
  { const r = ring6("CCCCCC", true); def("paracetamol", "paracétamol", "paracetamol", "باراسيتامول", [...r.at, ["O", 1.73, 1], ["N", -1.73, -1], ["C", -2.6, -0.5], ["O", -2.6, 0.5], ["C", -3.46, -1]], [...r.bo, [0, 6], [3, 7], [7, 8], [8, 9, 2], [8, 10]]); }
  { const r = ring6("CCCCCC", true); def("ibuprofen", "ibuprofène", "ibuprofen", "إيبوبروفين", [...r.at, ["C", 1.73, 1], ["C", 1.73, 2], ["C", 2.6, 0.5], ["O", 3.46, 1], ["O", 2.6, -0.5], ["C", -1.73, -1], ["C", -2.6, -0.5], ["C", -3.46, -1], ["C", -2.6, 0.5]], [...r.bo, [0, 6], [6, 7], [6, 8], [8, 9, 2], [8, 10], [3, 11], [11, 12], [12, 13], [12, 14]]); }
  { const r = ring6("CCCCCC", true); def("dopamine", "dopamine", "dopamine", "دوبامين", [...r.at, ["C", 1.73, 1], ["C", 2.6, 0.5], ["N", 3.46, 1], ["O", -1.73, 1], ["O", -1.73, -1]], [...r.bo, [0, 6], [6, 7], [7, 8], [2, 9], [3, 10]]); }
  { const r = ring6("CCCCCC", true); def("adrenaline", "adrénaline", "adrenaline (epinephrine)", "أدرينالين", [...r.at, ["C", 1.73, 1], ["C", 2.6, 0.5], ["N", 3.46, 1], ["O", -1.73, 1], ["O", -1.73, -1], ["O", 1.73, 2], ["C", 4.33, 0.5]], [...r.bo, [0, 6], [6, 7], [7, 8], [2, 9], [3, 10], [6, 11], [8, 12]]); }
  { const r = ring6("CCNCCC", true); def("niacin", "niacine (vitamine B3)", "niacin (vitamin B3)", "النياسين (فيتامين B3)", [...r.at, ["C", 1.73, 1], ["O", 1.73, 2], ["O", 2.6, 0.5]], [...r.bo, [0, 6], [6, 7, 2], [6, 8]]); }
  def("caffeine", "caféine", "caffeine", "الكافيين", [["N", -0.87, 0.5], ["C", -0.87, -0.5], ["N", 0, -1], ["C", 0.87, -0.5], ["C", 0.87, 0.5], ["C", 0, 1], ["N", 1.82, 0.81], ["C", 2.4, 0], ["N", 1.82, -0.81], ["O", 0, 2], ["O", -1.73, -1], ["C", -1.73, 1], ["C", 0, -2], ["C", 2.13, 1.76]],
    [[0, 1], [1, 2], [2, 3], [3, 4, 2], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8, 2], [8, 3], [5, 9, 2], [1, 10, 2], [0, 11], [2, 12], [6, 13]]);
  def("vitc", "vitamine C (acide ascorbique)", "vitamin C (ascorbic acid)", "فيتامين C (حمض الأسكوربيك)", [["O", 0, 1], ["C", 0.95, 0.31], ["C", 0.59, -0.81], ["C", -0.59, -0.81], ["C", -0.95, 0.31], ["O", 1.9, 0.62], ["O", 1.18, -1.62], ["O", -1.18, -1.62], ["C", -1.9, 0.62], ["O", -1.9, 1.62], ["C", -2.8, 0.1], ["O", -3.7, 0.6]],
    [[0, 1], [1, 2], [2, 3, 2], [3, 4], [4, 0], [1, 5, 2], [2, 6], [3, 7], [4, 8], [8, 9], [8, 10], [10, 11]]);
  { const r = ring6("CCCCCC", true); def("chlorobenzene", "chlorobenzène", "chlorobenzene", "كلوروبنزين", [...r.at, ["Cl", 1.73, 1]], [...r.bo, [0, 6]]); }
  def("ethanethiol", "éthanethiol", "ethanethiol", "الإيثان ثيول", [["C", 0, 0], ["C", 0.87, -0.5], ["S", 1.74, 0]], [[0, 1], [1, 2]]);
  // glucose, forme ouverte (chaîne) : C1 porte le groupe aldéhyde ; les carbones 2 à 5 et 6 portent un –OH (stéréochimie non représentée)
  def("glucose", "glucose (forme ouverte)", "glucose (open-chain form)", "الغلوكوز (الشكل المفتوح)", [["C", 0, 0], ["C", 0.87, 0.5], ["C", 1.74, 0], ["C", 2.61, 0.5], ["C", 3.48, 0], ["C", 4.35, 0.5], ["O", -0.87, 0.5], ["O", 0.87, 1.5], ["O", 1.74, -1], ["O", 2.61, 1.5], ["O", 3.48, -1], ["O", 5.22, 0]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6, 2], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]], "C₆H₁₂O₆");
  // molécules chirales courantes (un ou deux carbones asymétriques)
  def("lactic", "acide lactique", "lactic acid", "حمض اللبنيك", [["C", 0, 0], ["C", 0.87, 0.5], ["C", 1.74, 0], ["O", 0.87, 1.5], ["O", 1.74, -1], ["O", 2.61, 0.5]], [[0, 1], [1, 2], [1, 3], [2, 4, 2], [2, 5]]);
  def("butan2ol", "butan-2-ol", "butan-2-ol", "بيوتان-2-أول", [["C", 0, 0], ["C", 0.87, 0.5], ["C", 1.74, 0], ["C", 2.61, 0.5], ["O", 0.87, 1.5]], [[0, 1], [1, 2], [2, 3], [1, 4]]);
  def("bromobutane2", "2-bromobutane", "2-bromobutane", "2-بروموبيوتان", [["C", 0, 0], ["C", 0.87, 0.5], ["C", 1.74, 0], ["C", 2.61, 0.5], ["Br", 0.87, 1.5]], [[0, 1], [1, 2], [2, 3], [1, 4]]);
  def("chlorobutane2", "2-chlorobutane", "2-chlorobutane", "2-كلوروبيوتان", [["C", 0, 0], ["C", 0.87, 0.5], ["C", 1.74, 0], ["C", 2.61, 0.5], ["Cl", 0.87, 1.5]], [[0, 1], [1, 2], [2, 3], [1, 4]]);
  def("glyceraldehyde", "glycéraldéhyde", "glyceraldehyde", "غليسرالدهيد", [["C", 0, 0], ["O", -0.87, 0.5], ["C", 0.87, 0.5], ["O", 0.87, 1.5], ["C", 1.74, 0], ["O", 2.61, 0.5]], [[0, 1, 2], [0, 2], [2, 3], [2, 4], [4, 5]]);
  def("serine", "sérine (acide aminé)", "serine (amino acid)", "سيرين (حمض أميني)", [["C", 0, 0], ["O", -0.87, 0.5], ["C", 0.87, 0.5], ["N", 0.87, 1.5], ["C", 1.74, 0], ["O", 1.74, -1], ["O", 2.61, 0.5]], [[0, 1], [0, 2], [2, 3], [2, 4], [4, 5, 2], [4, 6]]);
  def("malic", "acide malique", "malic acid", "حمض التفاح", [["C", 0, 0], ["O", 0, -1], ["O", -0.87, 0.5], ["C", 0.87, 0.5], ["O", 0.87, 1.5], ["C", 1.74, 0], ["C", 2.61, 0.5], ["O", 2.61, 1.5], ["O", 3.48, 0]], [[0, 1, 2], [0, 2], [0, 3], [3, 4], [3, 5], [5, 6], [6, 7, 2], [6, 8]]);
  def("methylhexane3", "3-méthylhexane", "3-methylhexane", "3-ميثيل هكسان", [["C", 0, 0], ["C", 0.87, 0.5], ["C", 1.74, 0], ["C", 2.61, 0.5], ["C", 3.48, 0], ["C", 4.35, 0.5], ["C", 1.74, -1]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6]]);
  def("glycine", "glycine (acide aminé)", "glycine (amino acid)", "الغلايسين (حمض أميني)", [["N", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["O", 1.74, 1], ["O", 2.61, -0.5]], [[0, 1], [1, 2], [2, 3, 2], [2, 4]]);
  def("alanine", "alanine (acide aminé)", "alanine (amino acid)", "الألانين (حمض أميني)", [["N", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["O", 1.74, 1], ["O", 2.61, -0.5], ["C", 0.87, -1.5]], [[0, 1], [1, 2], [2, 3, 2], [2, 4], [1, 5]]);
  // les 17 autres acides aminés standard, forme neutre (non zwitterionique), comme la glycine : squelette N–Cα–C(=O)OH (atomes 0 à 4), chaîne latérale sur Cα (atome 1)
  // structures de référence des manuels de biochimie ; masses vérifiées par audit/bioaudit.js contre le tableau AA (masse molaire de chaque acide aminé)
  // noms repris du tableau AA_N (écrits ici : les textes anglais et arabes sont chargés à part, après la bibliothèque)
  const AAN = { V: ["valine", "valine", "فالين"], L: ["leucine", "leucine", "ليوسين"], I: ["isoleucine", "isoleucine", "إيزوليوسين"], P: ["proline", "proline", "برولين"], F: ["phénylalanine", "phenylalanine", "فينيل ألانين"], W: ["tryptophane", "tryptophan", "تريبتوفان"], M: ["méthionine", "methionine", "ميثيونين"], T: ["thréonine", "threonine", "ثريونين"], C: ["cystéine", "cysteine", "سيستئين"], N: ["asparagine", "asparagine", "أسباراجين"], Q: ["glutamine", "glutamine", "غلوتامين"], Y: ["tyrosine", "tyrosine", "تيروزين"], D: ["acide aspartique", "aspartic acid", "حمض الأسبارتيك"], E: ["acide glutamique", "glutamic acid", "حمض الغلوتاميك"], K: ["lysine", "lysine", "ليسين"], R: ["arginine", "arginine", "أرجينين"], H: ["histidine", "histidine", "هيستيدين"] };
  const aa = (id, c, sa, sb) => def(id, AAN[c][0] + " (acide aminé)", AAN[c][1] + " (amino acid)", AAN[c][2] + " (حمض أميني)",
    [["N", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["O", 1.74, 1], ["O", 2.61, -0.5], ...sa], [[0, 1], [1, 2], [2, 3, 2], [2, 4], ...sb]);
  aa("valine", "V", [["C", 0.87, -1.5], ["C", 0, -2], ["C", 1.74, -2]], [[1, 5], [5, 6], [5, 7]]);
  aa("leucine", "L", [["C", 0.87, -1.5], ["C", 0.87, -2.5], ["C", 0, -3], ["C", 1.74, -3]], [[1, 5], [5, 6], [6, 7], [6, 8]]);
  aa("isoleucine", "I", [["C", 0.87, -1.5], ["C", 1.74, -2], ["C", 0, -2], ["C", 1.74, -3]], [[1, 5], [5, 6], [5, 7], [6, 8]]);
  aa("proline", "P", [["C", 0.87, -1.5], ["C", 0, -2], ["C", -0.5, -1]], [[1, 5], [5, 6], [6, 7], [7, 0]]);
  aa("phenylalanine", "F", [["C", 0.87, -1.5], ["C", 0.87, -2.5], ["C", 1.74, -3], ["C", 1.74, -4], ["C", 0.87, -4.5], ["C", 0, -4], ["C", 0, -3]], [[1, 5], [5, 6], [6, 7, 2], [7, 8], [8, 9, 2], [9, 10], [10, 11, 2], [11, 6]]);
  aa("tryptophan", "W", [["C", 0.87, -1.5], ["C", 0.87, -2.5], ["C", 0, -3], ["N", 0.3, -3.9], ["C", 1.3, -3.9], ["C", 1.6, -3], ["C", 2.6, -2.8], ["C", 3.3, -3.5], ["C", 3.1, -4.5], ["C", 2.1, -4.7]],
    [[1, 5], [5, 6], [6, 7, 2], [7, 8], [8, 9], [9, 10, 2], [10, 6], [10, 11], [11, 12, 2], [12, 13], [13, 14, 2], [14, 9]]);
  aa("methionine", "M", [["C", 0.87, -1.5], ["C", 1.74, -2], ["S", 1.74, -3], ["C", 2.61, -3.5]], [[1, 5], [5, 6], [6, 7], [7, 8]]);
  aa("threonine", "T", [["C", 0.87, -1.5], ["O", 0, -2], ["C", 1.74, -2]], [[1, 5], [5, 6], [5, 7]]);
  aa("cysteine", "C", [["C", 0.87, -1.5], ["S", 0.87, -2.5]], [[1, 5], [5, 6]]);
  aa("asparagine", "N", [["C", 0.87, -1.5], ["C", 1.74, -2], ["O", 1.74, -3], ["N", 2.61, -1.5]], [[1, 5], [5, 6], [6, 7, 2], [6, 8]]);
  aa("glutamine", "Q", [["C", 0.87, -1.5], ["C", 1.74, -2], ["C", 1.74, -3], ["O", 0.87, -3.5], ["N", 2.61, -3.5]], [[1, 5], [5, 6], [6, 7], [7, 8, 2], [7, 9]]);
  aa("tyrosine", "Y", [["C", 0.87, -1.5], ["C", 0.87, -2.5], ["C", 1.74, -3], ["C", 1.74, -4], ["C", 0.87, -4.5], ["C", 0, -4], ["C", 0, -3], ["O", 0.87, -5.5]], [[1, 5], [5, 6], [6, 7, 2], [7, 8], [8, 9, 2], [9, 10], [10, 11, 2], [11, 6], [9, 12]]);
  aa("aspartic", "D", [["C", 0.87, -1.5], ["C", 1.74, -2], ["O", 1.74, -3], ["O", 2.61, -1.5]], [[1, 5], [5, 6], [6, 7, 2], [6, 8]]);
  aa("glutamic", "E", [["C", 0.87, -1.5], ["C", 1.74, -2], ["C", 1.74, -3], ["O", 0.87, -3.5], ["O", 2.61, -3.5]], [[1, 5], [5, 6], [6, 7], [7, 8, 2], [7, 9]]);
  aa("lysine", "K", [["C", 0.87, -1.5], ["C", 1.74, -2], ["C", 1.74, -3], ["C", 2.61, -3.5], ["N", 2.61, -4.5]], [[1, 5], [5, 6], [6, 7], [7, 8], [8, 9]]);
  aa("arginine", "R", [["C", 0.87, -1.5], ["C", 1.74, -2], ["C", 1.74, -3], ["N", 2.61, -3.5], ["C", 2.61, -4.5], ["N", 1.74, -5], ["N", 3.48, -5]], [[1, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10, 2], [9, 11]]);
  aa("histidine", "H", [["C", 0.87, -1.5], ["C", 0.87, -2.5], ["N", 0, -3], ["C", 0.3, -3.9], ["N", 1.3, -3.9], ["C", 1.6, -3]], [[1, 5], [5, 6], [6, 7], [7, 8, 2], [8, 9], [9, 10], [10, 6, 2]]);
  // oses sous forme cyclique (carbone anomérique porteur d'un –OH) et deux diholosides ; la stéréochimie (α/β, glucose/galactose/mannose) n'est pas représentée
  const G6 = [["O", 0.87, -0.5], ["C", 0.87, 0.5], ["C", 0, 1], ["C", -0.87, 0.5], ["C", -0.87, -0.5], ["C", 0, -1]], G6b = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]];
  def("glcp", "glucose (forme cyclique, pyranose)", "glucose (cyclic pyranose form)", "الغلوكوز (الشكل الحلقي، بيرانوز)",
    [...G6, ["O", 1.74, 1], ["O", 0, 2], ["O", -1.74, 1], ["O", -1.74, -1], ["C", 0, -2], ["O", 0.87, -2.5]], [...G6b, [1, 6], [2, 7], [3, 8], [4, 9], [5, 10], [10, 11]]);
  def("fruf", "fructose (forme cyclique, furanose)", "fructose (cyclic furanose form)", "الفركتوز (الشكل الحلقي، فورانوز)",
    [["O", 0, -1], ["C", 0.95, -0.31], ["C", 0.59, 0.81], ["C", -0.59, 0.81], ["C", -0.95, -0.31], ["O", 1.95, 0], ["C", 1.5, -1.3], ["O", 2.4, -1.8], ["O", 1.1, 1.7], ["O", -1.1, 1.7], ["C", -1.95, 0], ["O", -2.8, -0.5]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 5], [1, 6], [6, 7], [2, 8], [3, 9], [4, 10], [10, 11]]);
  def("maltose", "maltose ou cellobiose (glucose 1→4 glucose)", "maltose or cellobiose (glucose 1→4 glucose)", "المالتوز أو السيلوبيوز (غلوكوز 1←4 غلوكوز)",
    [...G6, ["O", 1.74, 1], ["O", 0, 2], ["O", -1.74, 1], ["O", -1.74, -1], ["C", 0, -2], ["O", 0.87, -2.5],
      ["O", 4.34, 0.5], ["C", 4.34, 1.5], ["C", 3.47, 2], ["C", 2.6, 1.5], ["C", 2.6, 0.5], ["C", 3.47, 0], ["O", 5.21, 2], ["O", 3.47, 3], ["O", 2.0, 2.3], ["C", 3.47, -1], ["O", 4.34, -1.5]],
    [...G6b, [1, 6], [2, 7], [3, 8], [4, 9], [5, 10], [10, 11], [6, 16], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 12], [13, 18], [14, 19], [15, 20], [17, 21], [21, 22]]);
  def("sucrose", "saccharose (glucose 1→2 fructose)", "sucrose (glucose 1→2 fructose)", "السكروز (غلوكوز 1←2 فركتوز)",
    [...G6, ["O", 1.74, 1], ["O", 0, 2], ["O", -1.74, 1], ["O", -1.74, -1], ["C", 0, -2], ["O", 0.87, -2.5],
      ["O", 3.55, 0.81], ["C", 2.6, 1.5], ["C", 2.96, 2.62], ["C", 4.14, 2.62], ["C", 4.5, 1.5], ["C", 2.9, 0.55], ["O", 3.0, -0.45], ["O", 2.4, 3.4], ["O", 4.7, 3.4], ["C", 5.5, 1.3], ["O", 6.2, 2.0]],
    [...G6b, [1, 6], [2, 7], [3, 8], [4, 9], [5, 10], [10, 11], [6, 13], [12, 13], [13, 14], [14, 15], [15, 16], [16, 12], [13, 17], [17, 18], [14, 19], [15, 20], [16, 21], [21, 22]]);
  // bases azotées (tautomères usuels, neutres), sucres des acides nucléiques et nucléotides 5′-monophosphates (forme acide)
  // atome 0 de chaque base = azote qui se lie au sucre (N9 des purines, N1 des pyrimidines) ; masses vérifiées par audit/bioaudit.js contre le tableau NA_B
  const PUR = [["N", 0, 0], ["C", 0.4, 0.9], ["N", 1.4, 0.85], ["C", 1.65, -0.1], ["C", 0.75, -0.6], ["N", 0.75, -1.6], ["C", 1.65, -2.1], ["N", 2.6, -1.6], ["C", 2.6, -0.6]];
  const PYR = [["N", 0, 0], ["C", 0, -1], ["O", -0.87, -1.5], ["N", 0.87, -1.5], ["C", 1.74, -1]];
  const BASE = {
    A: { at: [...PUR, ["N", 3.5, -0.1]], bd: [[0, 1], [1, 2, 2], [2, 3], [3, 4, 2], [4, 0], [4, 5], [5, 6, 2], [6, 7], [7, 8, 2], [8, 3], [8, 9]] },
    G: { at: [...PUR, ["O", 3.5, -0.1], ["N", 1.65, -3.1]], bd: [[0, 1], [1, 2, 2], [2, 3], [3, 4, 2], [4, 0], [4, 5], [5, 6, 2], [6, 7], [7, 8], [8, 3], [8, 9, 2], [6, 10]] },
    C: { at: [...PYR, ["N", 2.6, -1.5], ["C", 1.74, 0], ["C", 0.87, 0.5]], bd: [[0, 1], [1, 2, 2], [1, 3], [3, 4, 2], [4, 5], [4, 6], [6, 7, 2], [7, 0]] },
    U: { at: [...PYR, ["O", 2.6, -1.5], ["C", 1.74, 0], ["C", 0.87, 0.5]], bd: [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5, 2], [4, 6], [6, 7, 2], [7, 0]] },
    T: { at: [...PYR, ["O", 2.6, -1.5], ["C", 1.74, 0], ["C", 0.87, 0.5], ["C", 2.6, 0.5]], bd: [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5, 2], [4, 6], [6, 7, 2], [7, 0], [6, 8]] },
  };
  const BN = { A: ["adénine", "adenine", "الأدينين"], G: ["guanine", "guanine", "الغوانين"], C: ["cytosine", "cytosine", "السيتوزين"], U: ["uracile", "uracil", "اليوراسيل"], T: ["thymine", "thymine", "الثايمين"] };
  for (const k of "AGCUT") def("base" + k, BN[k][0] + " (base azotée)", BN[k][1] + " (nucleobase)", BN[k][2] + " (قاعدة نيتروجينية)", BASE[k].at, BASE[k].bd);
  // sucre en furanose : 0 O4′, 1 C1′, 2 C2′, 3 C3′, 4 C4′, 5 C5′, 6 O5′, puis O3′ et (ribose) O2′
  const SUG = [["O", 0, -1], ["C", 0.95, -0.31], ["C", 0.59, 0.81], ["C", -0.59, 0.81], ["C", -0.95, -0.31], ["C", -1.95, -0.9], ["O", -2.8, -0.4]], SUGb = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6]];
  def("ribose", "ribose (forme cyclique, furanose)", "ribose (cyclic furanose form)", "الريبوز (الشكل الحلقي، فورانوز)", [...SUG, ["O", -1.1, 1.7], ["O", 1.1, 1.7], ["O", 1.95, -0.6]], [...SUGb, [3, 7], [2, 8], [1, 9]]);
  def("deoxyribose", "désoxyribose (forme cyclique, furanose)", "deoxyribose (cyclic furanose form)", "الريبوز منقوص الأكسجين (الشكل الحلقي، فورانوز)", [...SUG, ["O", -1.1, 1.7], ["O", 1.95, -0.6]], [...SUGb, [3, 7], [1, 8]]);
  const NUC = { A: ["adénosine", "adenosine", "الأدينوزين"], G: ["guanosine", "guanosine", "الغوانوزين"], C: ["cytidine", "cytidine", "السيتيدين"], U: ["uridine", "uridine", "اليوريدين"], T: ["thymidine", "thymidine", "الثايميدين"] };
  const nmp = (k, deoxy) => { const at = [...SUG, ["P", -3.7, -0.9], ["O", -3.7, -1.9], ["O", -4.6, -0.4], ["O", -4.1, 0.05], ["O", -1.1, 1.7]], bd = [...SUGb, [6, 7], [7, 8, 2], [7, 9], [7, 10], [3, 11]];
    if (!deoxy) { at.push(["O", 1.1, 1.7]); bd.push([2, 12]); }
    const b0 = at.length; for (const [el, x, y] of BASE[k].at) at.push([el, x + 1.95, y - 0.6]); for (const [a, b, o] of BASE[k].bd) bd.push(o ? [a + b0, b + b0, o] : [a + b0, b + b0]); bd.push([1, b0]);
    const d = deoxy ? "d" : "", n = NUC[k];
    def(d + k.toLowerCase() + "mp", (deoxy ? "désoxy" : "") + n[0] + " monophosphate (" + d + k + "MP, nucléotide)", (deoxy ? "deoxy" : "") + n[1] + " monophosphate (" + d + k + "MP, nucleotide)", n[2] + (deoxy ? " منقوص الأكسجين" : "") + " أحادي الفوسفات (" + d + k + "MP، نيوكليوتيد)", at, bd); };
  for (const k of "AGCU") nmp(k, false); for (const k of "AGCT") nmp(k, true);
  // remarques affichées avec la molécule reconnue : ce que le dessin ne dit pas
  const note = (id, fr, en, ar) => { L[id].note = [fr, en, ar]; };
  const NOSTEREO = ["La stéréochimie n'est pas représentée : ce dessin a la même constitution que le galactose ou le mannose.", "Stereochemistry is not shown: this drawing has the same constitution as galactose or mannose.", "الكيمياء الفراغية غير ممثّلة: لهذا الرسم البنية نفسها للغالاكتوز أو المانوز."];
  note("glucose", ...NOSTEREO); note("glcp", ...NOSTEREO);
  note("maltose", "Liaison 1→4 entre deux glucoses : maltose si elle est α, cellobiose si elle est β ; l'anomérie n'est pas représentée ici.", "1→4 bond between two glucoses: maltose if it is α, cellobiose if it is β; anomers are not shown here.", "رابطة 1←4 بين غلوكوزين: مالتوز إن كانت α، وسيلوبيوز إن كانت β؛ والأنوميرية غير ممثّلة هنا.");
  note("sucrose", "Dans le saccharose, la liaison relie les deux carbones anomériques (α-glucose, β-fructose) : il n'en reste aucun de libre.", "In sucrose, the bond joins the two anomeric carbons (α-glucose, β-fructose): none is left free.", "في السكروز، تربط الرابطة الكربونين الأنوميريين (α-غلوكوز، β-فركتوز): فلا يبقى أيّ منهما حرًّا.");
  Object.values(L).forEach((e) => { e.key = molKey(e.m); e.key2 = molKey2(e.m); });
  return L;
})();
export const molFind = (m) => { const k = molKey(m); let k2 = null; return Object.values(MOLLIB).find((e) => e.key === k && e.key2 === (k2 = k2 || molKey2(m))) || null; };
export const molClone = (m) => { const n = { atoms: m.atoms.map((a) => ({ ...a })), bonds: m.bonds.map((b) => ({ ...b })) }; if (m.free) n.free = true; return n; };
// rend explicites les hydrogènes (implicites, ou les liaisons libres) des atomes donnés ; renvoie les indices des H ajoutés
export function molAddH(n, idx) {
  const out = [];
  (idx || n.atoms.map((_, i) => i)).forEach((i) => { const k = n.free ? molFreeV(n, i) : molHimp(n, i); for (let q = 0; q < k; q++) out.push(molAttach(n, i, "H")); });
  return out;
}
// Défis de construction (même démarche : construire, vérifier, comprendre)
export const MOL_CHALLENGES = [
  { id: "m-h2o", target: "h2o" }, { id: "m-co2", target: "co2" }, { id: "m-ch4", target: "ch4" }, { id: "m-nh3", target: "nh3" },
  { id: "m-ethene", target: "ethene" }, { id: "m-ethanol", target: "ethanol" },
  { id: "m-isomer", formula: "C₂H₆O", not: "ethanol" }, { id: "m-acetic", target: "acetic" }, { id: "m-benzene", target: "benzene" },
];
export const chOk = (ch, m) => {
  if (!m.atoms.length || m.atoms.some((_, i) => molOver(m, i))) return false;
  if (m.free && molNorm(m) === null) return false;
  if (ch.target) return molKey(m) === MOLLIB[ch.target].key;
  return molFormula(m) === ch.formula && molKey(m) !== MOLLIB[ch.not].key;
};
export function molFreeDir(m, i) {   // direction libre (plan 2D) pour une nouvelle branche
  const nb = molNb(m, i).map((x) => Math.atan2(m.atoms[x.j].y - m.atoms[i].y, m.atoms[x.j].x - m.atoms[i].x));
  let best = 0, bestD = -1;
  for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12 - Math.PI / 6; const d = nb.length ? Math.min(...nb.map((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))))) : 10 - Math.abs(a + Math.PI / 6); if (d > bestD) { bestD = d; best = a; } }
  return best;
}
export function molAttach(n, i, el, o = 1, ang) {   // accroche un nouvel atome à l'atome i ; renvoie son indice
  const a = ang === undefined ? molFreeDir(n, i) : ang, L0 = el === "H" ? 0.7 : 0.95;
  n.atoms.push({ el, x: n.atoms[i].x + Math.cos(a) * L0, y: n.atoms[i].y + Math.sin(a) * L0 });
  n.bonds.push({ a: i, b: n.atoms.length - 1, o }); return n.atoms.length - 1;
}
export function molRemoveAtom(n, i) {
  n.atoms.splice(i, 1);
  n.bonds = n.bonds.filter((b) => b.a !== i && b.b !== i).map((b) => ({ a: b.a > i ? b.a - 1 : b.a, b: b.b > i ? b.b - 1 : b.b, o: b.o }));
}
// fiche du dictionnaire liée à chaque niveau de vérification (valence, électrons, charge, octet, fragilité, identité)
export const VAL_LEX = ["chem.valence", "chem.electron-configuration", "chem.ion", "chem.covalent-bond", "chem.chemical-bond", "chem.chemical-species"];
// vérification à plusieurs niveaux d'une espèce (calcul pur) : [niveau, état "ok" | "warn" | "bad" | "info" | "wait", texte]
export function molValidate(m, found, flags, T) {
  const n = m.atoms.length; if (!n) return [];
  const over = m.atoms.some((_, i) => molOver(m, i)), free = m.free ? m.atoms.reduce((s, _, i) => s + molFreeV(m, i), 0) : 0, q = molCharge(m);
  const out = [[T.v1, over ? "bad" : free ? "wait" : "ok", over ? T.v1bad : free ? T.v1b.replace(RX_N, plN(free)) : T.v1ok]];
  if (over || free) return out;
  const hImp = m.atoms.reduce((s, _, i) => s + molHimp(m, i), 0), ne = m.atoms.reduce((s, a) => s + (MVE[a.el] || 0), 0) + hImp - q;
  out.push([T.v2, ne % 2 ? "warn" : "ok", (ne % 2 ? T.v2odd : T.v2ok).replace(RX_N, plN(ne))]);
  out.push([T.v3, "info", q ? T.v3i.replace("{q}", (q > 0 ? "+" : "−") + Math.abs(q)) : T.v3n]);
  const ex = [...new Set(m.atoms.filter((a, i) => !a.q && MVALX[a.el] && molBondSum(m, i) > MVAL[a.el]).map((a) => a.el))];
  out.push([T.v4, ex.length ? "warn" : "ok", m.atoms.every((a) => a.el === "H") ? T.v4h : ex.length ? T.v4x.replace("{x}", ex.join(", ")) : T.v4ok]);
  out.push([T.v5, flags.length ? "warn" : "ok", flags.length ? T.v5bad.replace(RX_N, plN(flags.length)) : T.v5ok]);
  out.push([T.v6, found ? "ok" : "info", found ? T.v6ok : T.v6hyp]);
  return out;
}
