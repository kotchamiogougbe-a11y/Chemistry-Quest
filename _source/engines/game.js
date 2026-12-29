/* GAME ENGINE 001 — Chemistry Quest Game (Production Mission 001, architecture validée le 19 décembre 2026) : calcul pur.
   - missions décrites par des données (objectif, atomes permis, structure de départ, XP) ;
   - vérification scientifique : uniquement par MOLECULAR ENGINE 002 (valence, espèces, liaisons libres, formule, empreinte molKey2) ;
     aucune règle de chimie n'est réécrite ici ;
   - progression (XP, niveaux), trophées, gemmes, inventaire (atomes maîtrisés, molécules découvertes), sauvegarde versionnée.
   Règles éthiques (prolongent engines/profiles.js) : XP et trophées seulement pour une réussite scientifique vérifiée ; jamais pour le temps,
   les clics, les connexions ou les séries de jours ; aucune pénalité, essais illimités ; rejouer une mission ne redonne pas d'XP ; rien d'achetable. */
import { MOLLIB, molKey2, molFormula, molCounts, molOver, molFreeV, molBondSum, MVAL, molMake, molAnalyze } from "./molecule.js";
import { molComponents } from "./molgraph.js";
import { NACL, DIAMOND, GRAPHITE, QUARTZ, FE_ALPHA, CU, MG, CSCL, ZNS, CAF2, cellFormula, coordination, structDensity, checkCubeAssign, visibleCount, packingFraction } from "./crystal.js";
import { checkReaction } from "./reaction.js";
export const STRUCTS = { nacl: NACL, diamond: DIAMOND, graphite: GRAPHITE, quartz: QUARTZ, fe: FE_ALPHA, cu: CU, mg: MG, cscl: CSCL, zns: ZNS, caf2: CAF2 };

export const GAME_KEY = "cq:game", GAME_VERSION = 1;
// départ de la mission « réparer » : un carbone qui porte cinq hydrogènes (atomes explicites)
const CH5 = (() => { const m = molMake([["C", 0, 0], ["H", 0, -1.1], ["H", 1.05, -0.35], ["H", 0.65, 0.9], ["H", -0.65, 0.9], ["H", -1.05, -0.35]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]]); m.free = true; return m; })();
export const CAMPAIGNS = [
  { id: "c1", missions: [
    { id: "c1.m01", goal: { type: "build", target: "h2" }, atoms: ["H"], xp: 10, notion: "covalent" },
    { id: "c1.m02", goal: { type: "build", target: "h2o" }, atoms: ["H", "O"], xp: 10, notion: "valenceO" },
    { id: "c1.m03", goal: { type: "build", target: "co2" }, atoms: ["C", "O"], xp: 15, notion: "double" },
    { id: "c1.m04", goal: { type: "build", target: "ch4" }, atoms: ["C", "H"], xp: 15, notion: "valenceC" },
    { id: "c1.m05", goal: { type: "build", target: "nh3" }, atoms: ["N", "H"], xp: 15, notion: "valenceN" },
    { id: "c1.m06", goal: { type: "build", target: "n2" }, atoms: ["N"], xp: 20, notion: "triple" },
    { id: "c1.m07", goal: { type: "repair", target: "ch4" }, atoms: ["C", "H"], start: CH5, xp: 20, notion: "repair" },
    { id: "c1.m08", goal: { type: "isomer", formula: "C₂H₆O", not: "ethanol" }, atoms: ["C", "H", "O"], xp: 25, notion: "isomer" },
    { id: "c1.m09", goal: { type: "build", target: "ethene" }, atoms: ["C", "H"], xp: 20, notion: "doubleCC" },
    { id: "c1.m10", goal: { type: "build", target: "acetic" }, atoms: ["C", "H", "O"], xp: 30, notion: "functional" },
  ] },
  // campagne 2 « Les cristaux » (matière non vivante) : réponses calculées par CRYSTAL ENGINE 002, jamais écrites à la main
  { id: "c2", kind: "crystal", missions: [
    { id: "c2.m01", goal: { type: "assign", struct: "nacl", species: ["Na", "Cl"] }, atoms: ["Na", "Cl"], xp: 25, notion: "ionic" },
    { id: "c2.m02", goal: { type: "count", struct: "nacl", species: ["Na", "Cl"] }, atoms: ["Na", "Cl"], xp: 20, notion: "share" },
    { id: "c2.m03", goal: { type: "coord", struct: "nacl", a: "Na", b: "Cl" }, atoms: ["Na", "Cl"], xp: 15, notion: "coordination" },
    { id: "c2.m04", goal: { type: "density", struct: "nacl", tol: 0.01 }, atoms: ["Na", "Cl"], xp: 30, notion: "density" },
    { id: "c2.m05", goal: { type: "count", struct: "diamond", species: ["C"] }, atoms: ["C"], xp: 20, notion: "share" },
    { id: "c2.m06", goal: { type: "coord", struct: "diamond", a: "C", b: "C" }, atoms: ["C"], xp: 15, notion: "tetra" },
    { id: "c2.m07", goal: { type: "coord", struct: "graphite", a: "C", b: "C" }, atoms: ["C"], xp: 15, notion: "sheet" },
    { id: "c2.m08", goal: { type: "denser", options: ["diamond", "graphite"] }, atoms: ["C"], xp: 20, notion: "allotropes" },
    { id: "c2.m09", goal: { type: "count", struct: "quartz", species: ["Si", "O"] }, atoms: ["Si", "O"], xp: 25, notion: "formula" },
    { id: "c2.m10", goal: { type: "coord", struct: "quartz", a: "Si", b: "O" }, atoms: ["Si", "O"], xp: 20, notion: "tetraSiO4" },
  ] },
  // campagne 3 « Les métaux » : réseaux cubique centré (fer α), cubique à faces centrées (cuivre), hexagonal compact (magnésium)
  { id: "c3", kind: "crystal", missions: [
    { id: "c3.m01", goal: { type: "count", struct: "fe", species: ["Fe"] }, atoms: ["Fe"], xp: 15, notion: "bcc" },
    { id: "c3.m02", goal: { type: "coord", struct: "fe", a: "Fe", b: "Fe" }, atoms: ["Fe"], xp: 15, notion: "bcc8" },
    { id: "c3.m03", goal: { type: "count", struct: "cu", species: ["Cu"] }, atoms: ["Cu"], xp: 15, notion: "fcc" },
    { id: "c3.m04", goal: { type: "coord", struct: "cu", a: "Cu", b: "Cu" }, atoms: ["Cu"], xp: 20, notion: "fcc12" },
    { id: "c3.m05", goal: { type: "packing", struct: "cu", tol: 0.01 }, atoms: ["Cu"], xp: 30, notion: "packing" },
    { id: "c3.m06", goal: { type: "denser", metric: "packing", options: ["fe", "cu"] }, atoms: ["Fe", "Cu"], xp: 20, notion: "compare" },
    { id: "c3.m07", goal: { type: "coord", struct: "mg", a: "Mg", b: "Mg" }, atoms: ["Mg"], xp: 20, notion: "hcp" },
    { id: "c3.m08", goal: { type: "density", struct: "cu", tol: 0.01 }, atoms: ["Cu"], xp: 25, notion: "densityCu" },
  ] },
  // campagne 4 : autres cristaux ioniques (CRYSTAL ENGINE 003) ; « denser » avec metric "coord" compare le nombre de voisins de charge opposée
  { id: "c4", kind: "crystal", missions: [
    { id: "c4.m01", goal: { type: "count", struct: "cscl", species: ["Cs", "Cl"] }, atoms: ["Cs", "Cl"], xp: 15, notion: "cscl" },
    { id: "c4.m02", goal: { type: "coord", struct: "cscl", a: "Cs", b: "Cl" }, atoms: ["Cs", "Cl"], xp: 15, notion: "cscl8" },
    { id: "c4.m03", goal: { type: "count", struct: "zns", species: ["Zn", "S"] }, atoms: ["Zn", "S"], xp: 15, notion: "zns" },
    { id: "c4.m04", goal: { type: "coord", struct: "zns", a: "Zn", b: "S" }, atoms: ["Zn", "S"], xp: 20, notion: "zns4" },
    { id: "c4.m05", goal: { type: "count", struct: "caf2", species: ["Ca", "F"] }, atoms: ["Ca", "F"], xp: 20, notion: "caf2" },
    { id: "c4.m06", goal: { type: "coord", struct: "caf2", a: "Ca", b: "F" }, atoms: ["Ca", "F"], xp: 20, notion: "caf2Ca" },
    { id: "c4.m07", goal: { type: "coord", struct: "caf2", a: "F", b: "Ca" }, atoms: ["Ca", "F"], xp: 20, notion: "caf2F" },
    { id: "c4.m08", goal: { type: "denser", metric: "coord", options: ["zns", "nacl", "cscl"], pairs: { zns: ["Zn", "S"], nacl: ["Na", "Cl"], cscl: ["Cs", "Cl"] } }, atoms: ["Zn", "Na", "Cs"], xp: 25, notion: "radius" },
    { id: "c4.m09", goal: { type: "density", struct: "caf2", tol: 0.01 }, atoms: ["Ca", "F"], xp: 25, notion: "densityCaF2" },
  ] },
  // campagne 5 : réactions (REACTION ENGINE 001) — conservation des atomes, puis masses et quantités de matière
  { id: "c5", kind: "reaction", missions: [
    { id: "c5.m01", goal: { type: "balance", rx: "water" }, atoms: ["H", "O"], xp: 15, notion: "conservation" },
    { id: "c5.m02", goal: { type: "balance", rx: "methane" }, atoms: ["C", "H", "O"], xp: 15, notion: "combustion" },
    { id: "c5.m03", goal: { type: "balance", rx: "nh3" }, atoms: ["N", "H"], xp: 20, notion: "synthesis" },
    { id: "c5.m04", goal: { type: "balance", rx: "rust" }, atoms: ["Fe", "O"], xp: 25, notion: "rust" },
    { id: "c5.m05", goal: { type: "balance", rx: "propane" }, atoms: ["C", "H", "O"], xp: 25, notion: "propane" },
    { id: "c5.m06", goal: { type: "molar", sp: "glc", tol: 0.005 }, atoms: ["C", "H", "O"], xp: 20, notion: "molar" },
    { id: "c5.m07", goal: { type: "moles", sp: "glc", m: 90.0, tol: 0.01 }, atoms: ["C", "H", "O"], xp: 20, notion: "moles" },
    { id: "c5.m08", goal: { type: "mass", rx: "methane", from: "ch4", to: "co2", m: 16.0, tol: 0.01 }, atoms: ["C", "H", "O"], xp: 25, notion: "massCO2" },
    { id: "c5.m09", goal: { type: "mass", rx: "methane", from: "ch4", to: "o2", m: 16.0, tol: 0.01 }, atoms: ["C", "H", "O"], xp: 30, notion: "ratio" },
    { id: "c5.m10", goal: { type: "limiting", rx: "water", masses: { h2: 4.0, o2: 16.0 }, options: ["h2", "o2"] }, atoms: ["H", "O"], xp: 30, notion: "limiting" },
  ] },
  // campagne 6 : acides et bases forts à 25 °C (ACID-BASE ENGINE 001) ; volumes en mL, concentrations en mol/L
  { id: "c6", kind: "reaction", missions: [
    { id: "c6.m01", goal: { type: "ph", c: 0.010, tol: 0.05 }, atoms: ["H", "Cl"], xp: 15, notion: "pH" },
    { id: "c6.m02", goal: { type: "h3o", pH: 3.0, tol: 0.02 }, atoms: ["H", "O"], xp: 20, notion: "h3o" },
    { id: "c6.m03", goal: { type: "ph", c: 0.010, base: true, tol: 0.05 }, atoms: ["Na", "O", "H"], xp: 25, notion: "Ke" },
    { id: "c6.m04", goal: { type: "classify", pH: 8.5, options: ["acid", "neutral", "basic"] }, atoms: ["H", "O"], xp: 15, notion: "scale" },
    { id: "c6.m05", goal: { type: "dilute", c: 0.10, f: 10, tol: 0.05 }, atoms: ["H", "Cl"], xp: 20, notion: "dilution" },
    { id: "c6.m06", goal: { type: "balance", rx: "neutHCl" }, atoms: ["H", "Cl", "Na", "O"], xp: 15, notion: "neutralisation" },
    { id: "c6.m07", goal: { type: "balance", rx: "neutH2SO4" }, atoms: ["H", "S", "Na", "O"], xp: 25, notion: "diacid" },
    { id: "c6.m08", goal: { type: "titrV", rx: "neutHCl", cA: 0.050, vA: 20.0, nH: 1, cB: 0.100, tol: 0.01 }, atoms: ["H", "Cl", "Na", "O"], xp: 30, notion: "equivalence" },
    { id: "c6.m09", goal: { type: "titrV", rx: "neutH2SO4", cA: 0.050, vA: 10.0, nH: 2, cB: 0.100, tol: 0.01 }, atoms: ["H", "S", "Na", "O"], xp: 30, notion: "protons" },
    { id: "c6.m10", goal: { type: "titrC", rx: "neutHCl", vA: 25.0, nH: 1, cB: 0.100, vB: 12.5, tol: 0.01 }, atoms: ["H", "Cl", "Na", "O"], xp: 30, notion: "titration" },
  ] },
  // campagne 7 : oxydoréduction (REDOX ENGINE 001) — conservation des charges, électrons échangés, potentiels standard, pile, électrolyse
  { id: "c7", kind: "reaction", missions: [
    { id: "c7.m01", goal: { type: "balance", rx: "cuAg" }, atoms: ["Cu", "Ag"], xp: 20, notion: "charge" },
    { id: "c7.m02", goal: { type: "electrons", ion: "cu2p" }, atoms: ["Cu"], xp: 15, notion: "oxidation" },
    { id: "c7.m03", goal: { type: "role", rx: "cuAg", options: ["cu", "agp"] }, atoms: ["Cu", "Ag"], xp: 20, notion: "oxidant" },
    { id: "c7.m04", goal: { type: "balance", rx: "alCu" }, atoms: ["Al", "Cu"], xp: 25, notion: "electrons6" },
    { id: "c7.m05", goal: { type: "electrons", ion: "al3p" }, atoms: ["Al"], xp: 15, notion: "al3" },
    { id: "c7.m06", goal: { type: "balance", rx: "mgH" }, atoms: ["Mg", "H"], xp: 20, notion: "acidMetal" },
    { id: "c7.m07", goal: { type: "predict", metalIon: "cu2p", ion: "zn2p", options: ["yes", "no"] }, atoms: ["Cu", "Zn"], xp: 25, notion: "noReaction" },
    { id: "c7.m08", goal: { type: "predict", metalIon: "fe2p", ion: "cu2p", options: ["yes", "no"] }, atoms: ["Fe", "Cu"], xp: 20, notion: "nail" },
    { id: "c7.m09", goal: { type: "emf", cathode: "cu2p", anode: "zn2p", rx: "znCu", tol: 0.02 }, atoms: ["Zn", "Cu"], xp: 30, notion: "daniell" },
    { id: "c7.m10", goal: { type: "deposit", nE: 0.20, ion: "cu2p", metal: "cu", tol: 0.01 }, atoms: ["Cu"], xp: 30, notion: "electrolysis" },
  ] },
  // campagne 8 : chimie organique — construire n'importe quelle molécule d'une famille donnée ; la famille est reconnue par molAnalyze (MOLECULAR ENGINE 002)
  { id: "c8", missions: [
    { id: "c8.m01", goal: { type: "family", fam: "alcohol", nC: 2 }, atoms: ["C", "H", "O"], xp: 15, notion: "alcohol" },
    { id: "c8.m02", goal: { type: "family", fam: "aldehyde", nC: 2 }, atoms: ["C", "H", "O"], xp: 20, notion: "aldehyde" },
    { id: "c8.m03", goal: { type: "family", fam: "ketone" }, atoms: ["C", "H", "O"], xp: 20, notion: "ketone" },
    { id: "c8.m04", goal: { type: "family", fam: "acid", nC: 2 }, atoms: ["C", "H", "O"], xp: 20, notion: "acid" },
    { id: "c8.m05", goal: { type: "family", fam: "ester" }, atoms: ["C", "H", "O"], xp: 25, notion: "ester" },
    { id: "c8.m06", goal: { type: "family", fam: "amine", nC: 1 }, atoms: ["C", "H", "N"], xp: 20, notion: "amine" },
    { id: "c8.m07", goal: { type: "family", fam: "alcohol", alcClass: 2 }, atoms: ["C", "H", "O"], xp: 25, notion: "secondary" },
    { id: "c8.m08", goal: { type: "family", fam: "alcohol", alcClass: 3 }, atoms: ["C", "H", "O"], xp: 30, notion: "tertiary" },
    { id: "c8.m09", goal: { type: "family", fam: "alkene", nC: 3 }, atoms: ["C", "H"], xp: 20, notion: "alkene" },
    { id: "c8.m10", goal: { type: "family", groups: ["amine", "acid"] }, atoms: ["C", "H", "O", "N"], xp: 35, notion: "aminoAcid" },
  ] },
  // campagne 9 : les gaz (GAS ENGINE 001) — pressions en kPa, volumes en L, températures en °C dans les données
  { id: "c9", kind: "reaction", missions: [
    { id: "c9.m01", goal: { type: "kelvin", c: 25, tol: 0.001 }, atoms: ["N", "O"], xp: 10, notion: "kelvin" },
    { id: "c9.m02", goal: { type: "idealV", n: 1.00, P: 101.325, t: 0, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "molarVolume" },
    { id: "c9.m03", goal: { type: "idealN", V: 2.00, P: 101.325, t: 27, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "pvnrt" },
    { id: "c9.m04", goal: { type: "boyle", V1: 10.0, P1: 100, P2: 250, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "boyle" },
    { id: "c9.m05", goal: { type: "charles", V1: 3.00, t1: 27, t2: 127, tol: 0.01 }, atoms: ["N", "O"], xp: 25, notion: "charles" },
    { id: "c9.m06", goal: { type: "gaylussac", P1: 100, t1: 20, t2: 80, tol: 0.01 }, atoms: ["N", "O"], xp: 25, notion: "gaylussac" },
    { id: "c9.m07", goal: { type: "gasMass", V: 12.0, P: 100, t: 25, sp: "co2", tol: 0.01 }, atoms: ["C", "O"], xp: 25, notion: "gasMass" },
    { id: "c9.m08", goal: { type: "gasStoich", rx: "methane", from: "ch4", to: "o2", m: 16.0, P: 100, t: 25, tol: 0.01 }, atoms: ["C", "H", "O"], xp: 30, notion: "gasStoich" },
    { id: "c9.m09", goal: { type: "partial", x: 0.21, P: 101.3, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "dalton" },
    { id: "c9.m10", goal: { type: "gasDensity", sp: "co2", P: 100, t: 25, tol: 0.01 }, atoms: ["C", "O"], xp: 30, notion: "gasDensity" },
  ] },
  // campagne 10 : les solutions (SOLUTION ENGINE 001) — volumes en mL
  { id: "c10", kind: "reaction", missions: [
    { id: "c10.m01", goal: { type: "massConc", m: 5.0, V: 250, tol: 0.01 }, atoms: ["Na", "Cl"], xp: 15, notion: "massConc" },
    { id: "c10.m02", goal: { type: "molarConc", m: 5.85, V: 500, sp: "nacl", tol: 0.01 }, atoms: ["Na", "Cl"], xp: 20, notion: "molarConc" },
    { id: "c10.m03", goal: { type: "prepMass", C: 0.100, V: 250, sp: "glc", tol: 0.01 }, atoms: ["C", "H", "O"], xp: 25, notion: "prepare" },
    { id: "c10.m04", goal: { type: "dilV", C1: 0.100, C2: 0.010, V2: 100.0, tol: 0.01 }, atoms: ["Na", "Cl"], xp: 20, notion: "dilV" },
    { id: "c10.m05", goal: { type: "dilC", C1: 0.50, V1: 20.0, V2: 100.0, tol: 0.01 }, atoms: ["Na", "Cl"], xp: 20, notion: "dilC" },
    { id: "c10.m06", goal: { type: "cmFromC", C: 0.20, sp: "nacl", tol: 0.01 }, atoms: ["Na", "Cl"], xp: 20, notion: "cm" },
    { id: "c10.m07", goal: { type: "ionConc", C: 0.10, sp: "cacl2", el: "Cl", tol: 0.01 }, atoms: ["Ca", "Cl"], xp: 25, notion: "ions" },
    { id: "c10.m08", goal: { type: "mix", C1: 0.20, V1: 100, C2: 0.10, V2: 300, tol: 0.01 }, atoms: ["Na", "Cl"], xp: 30, notion: "mix" },
    { id: "c10.m09", goal: { type: "massFromCm", Cm: 9.0, V: 500, tol: 0.01 }, atoms: ["Na", "Cl"], xp: 20, notion: "saline" },
    { id: "c10.m10", goal: { type: "cFromCm", Cm: 9.0, sp: "nacl", tol: 0.01 }, atoms: ["Na", "Cl"], xp: 30, notion: "salineC" },
  ] },
  // campagne 11 : cinétique (KINETICS ENGINE 001)
  { id: "c11", kind: "reaction", missions: [
    { id: "c11.m01", goal: { type: "avgRate", c0: 0.50, c1: 0.30, dt: 40, tol: 0.01 }, atoms: ["N", "O"], xp: 15, notion: "rate" },
    { id: "c11.m02", goal: { type: "rateRatio", v: 0.010, a: 2, b: 4, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "rateRatio" },
    { id: "c11.m03", goal: { type: "orderEffect", order: 2, factor: 2, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "order" },
    { id: "c11.m04", goal: { type: "halfLife", k: 0.0231, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "halfLife" },
    { id: "c11.m05", goal: { type: "afterHalves", m0: 80, n: 3, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "halves" },
    { id: "c11.m06", goal: { type: "timeFraction", f: 1 / 16, th: 5.0, tol: 0.01 }, atoms: ["N", "O"], xp: 25, notion: "fraction" },
    { id: "c11.m07", goal: { type: "kFromHalf", t: 15, tol: 0.01 }, atoms: ["N", "O"], xp: 20, notion: "kHalf" },
    { id: "c11.m08", goal: { type: "firstOrderC", c0: 0.100, k: 0.050, t: 10, tol: 0.01 }, atoms: ["N", "O"], xp: 25, notion: "exp" },
    { id: "c11.m09", goal: { type: "dating", f: 0.25, tol: 0.01 }, atoms: ["C", "N"], xp: 30, notion: "dating" },
    { id: "c11.m10", goal: { type: "arrhenius", Ea: 50000, t1: 25, t2: 35, tol: 0.02 }, atoms: ["N", "O"], xp: 35, notion: "arrhenius" },
  ] },
  // campagne 12 : thermochimie (THERMO ENGINE 001) — énergies en kJ/mol, températures en °C dans les données
  { id: "c12", kind: "reaction", missions: [
    { id: "c12.m01", goal: { type: "bondDH", rx: "hcl", tol: 0.01 }, atoms: ["H", "Cl"], xp: 15, notion: "bonds" },
    { id: "c12.m02", goal: { type: "bondDH", rx: "ch4", tol: 0.01 }, atoms: ["C", "H", "O"], xp: 20, notion: "combustionH" },
    { id: "c12.m03", goal: { type: "heatQ", m: 200, c: 4.18, t1: 25, t2: 35, tol: 0.01 }, atoms: ["H", "O"], xp: 20, notion: "calorimetry" },
    { id: "c12.m04", goal: { type: "molarDH", q: 2.80, n: 0.050, tol: 0.01 }, atoms: ["Na", "Cl"], xp: 20, notion: "molarH" },
    { id: "c12.m05", goal: { type: "hess", tol: 0.01 }, atoms: ["C", "O"], xp: 25, notion: "hess" },
    { id: "c12.m06", goal: { type: "scaleDH", rx: "h2o", k: -0.5, tol: 0.01 }, atoms: ["H", "O"], xp: 25, notion: "reverse" },
    { id: "c12.m07", goal: { type: "gibbs", g: "nh3", t: 25, tol: 0.01 }, atoms: ["N", "H"], xp: 25, notion: "gibbs" },
    { id: "c12.m08", goal: { type: "gibbs", g: "caco3", t: 25, tol: 0.01 }, atoms: ["Ca", "C", "O"], xp: 25, notion: "nonSpont" },
    { id: "c12.m09", goal: { type: "crossT", g: "boil", tol: 0.01 }, atoms: ["H", "O"], xp: 25, notion: "boiling" },
    { id: "c12.m10", goal: { type: "crossT", g: "caco3", tol: 0.01 }, atoms: ["Ca", "C", "O"], xp: 35, notion: "lime" },
  ] },
  // campagne 13 : équilibres chimiques (EQUILIBRIUM ENGINE 001) — concentrations en mol/L ; H₂ + I₂ ⇌ 2 HI avec K = 54 vers 430 °C
  { id: "c13", kind: "reaction", missions: [
    { id: "c13.m01", goal: { type: "kc", h2: 0.10, i2: 0.10, hi: 0.735, tol: 0.01 }, atoms: ["H", "I"], xp: 15, notion: "kc" },
    { id: "c13.m02", goal: { type: "qHI", h2: 0.20, i2: 0.10, hi: 1.2, tol: 0.01 }, atoms: ["H", "I"], xp: 20, notion: "q" },
    { id: "c13.m03", goal: { type: "shift", p: "q", sys: "hi", h2: 0.20, i2: 0.10, hi: 1.2, options: ["fwd", "none", "back"] }, atoms: ["H", "I"], xp: 20, notion: "qk" },
    { id: "c13.m04", goal: { type: "eqHI", h2: 1.00, i2: 1.00, hi: 0, tol: 0.01 }, atoms: ["H", "I"], xp: 30, notion: "eqConc" },
    { id: "c13.m05", goal: { type: "shift", p: "addReactant", sys: "hi", options: ["fwd", "none", "back"] }, atoms: ["H", "I"], xp: 15, notion: "addReactant" },
    { id: "c13.m06", goal: { type: "shift", p: "heat", sys: "nh3", options: ["fwd", "none", "back"] }, atoms: ["N", "H"], xp: 20, notion: "heat" },
    { id: "c13.m07", goal: { type: "shift", p: "pressureUp", sys: "nh3", options: ["fwd", "none", "back"] }, atoms: ["N", "H"], xp: 20, notion: "pressure" },
    { id: "c13.m08", goal: { type: "shift", p: "pressureUp", sys: "hi", options: ["fwd", "none", "back"] }, atoms: ["H", "I"], xp: 25, notion: "pressureNone" },
    { id: "c13.m09", goal: { type: "shift", p: "catalyst", sys: "nh3", options: ["fwd", "none", "back"] }, atoms: ["N", "H"], xp: 25, notion: "catalyst" },
    { id: "c13.m10", goal: { type: "reverseK", tol: 0.01 }, atoms: ["H", "I"], xp: 30, notion: "reverseK" },
  ] },
  // campagne 14 : l'atome et le noyau (ATOM ENGINE 001) — abondances NIST/IUPAC et énergies de liaison AME (data/isotopes.js)
  { id: "c14", kind: "reaction", missions: [
    { id: "c14.m01", goal: { type: "neutrons", Z: 13, A: 27 }, atoms: ["Al"], xp: 10, notion: "neutrons" },
    { id: "c14.m02", goal: { type: "ionE", Z: 26, q: 3 }, atoms: ["Fe"], xp: 15, notion: "ionElectrons" },
    { id: "c14.m03", goal: { type: "avgMass", Z: 17, tol: 0.005 }, atoms: ["Cl"], xp: 20, notion: "isotopes" },
    { id: "c14.m04", goal: { type: "valence", Z: 16 }, atoms: ["S"], xp: 15, notion: "valence" },
    { id: "c14.m05", goal: { type: "ionCharge", Z: 17, tol: 0.01 }, atoms: ["Cl"], xp: 20, notion: "anion" },
    { id: "c14.m06", goal: { type: "ionCharge", Z: 12, tol: 0.01 }, atoms: ["Mg"], xp: 20, notion: "cation" },
    { id: "c14.m07", goal: { type: "alphaA", Z: 92, A: 238 }, atoms: ["U", "Th"], xp: 20, notion: "alphaA" },
    { id: "c14.m08", goal: { type: "alphaZ", Z: 92, A: 238 }, atoms: ["U", "Th"], xp: 20, notion: "alphaZ" },
    { id: "c14.m09", goal: { type: "betaZ", Z: 6, A: 14 }, atoms: ["C", "N"], xp: 25, notion: "beta" },
    { id: "c14.m10", goal: { type: "bindA", Z: 26, A: 56, tol: 0.005 }, atoms: ["Fe"], xp: 35, notion: "binding" },
  ] },
  // campagne 15 : géométrie des molécules (GEOMETRY ENGINE 001, modèle VSEPR du moteur de molécules)
  { id: "c15", kind: "reaction", missions: [
    { id: "c15.m01", goal: { type: "lonePairs", mol: "nh3" }, atoms: ["N", "H"], xp: 10, notion: "lonePairs" },
    { id: "c15.m02", goal: { type: "shape", mol: "ch4", options: ["tetra", "pyram", "bent4", "trig", "linear"] }, atoms: ["C", "H"], xp: 15, notion: "tetra" },
    { id: "c15.m03", goal: { type: "shape", mol: "nh3", options: ["tetra", "pyram", "bent4", "trig", "linear"] }, atoms: ["N", "H"], xp: 20, notion: "pyram" },
    { id: "c15.m04", goal: { type: "shape", mol: "h2o", options: ["tetra", "pyram", "bent4", "trig", "linear"] }, atoms: ["O", "H"], xp: 20, notion: "bent" },
    { id: "c15.m05", goal: { type: "shape", mol: "co2", options: ["tetra", "pyram", "bent4", "trig", "linear"] }, atoms: ["C", "O"], xp: 20, notion: "linear" },
    { id: "c15.m06", goal: { type: "angle", mol: "h2o", tol: 0.005 }, atoms: ["O", "H"], xp: 20, notion: "angleH2O" },
    { id: "c15.m07", goal: { type: "angle", mol: "nh3", tol: 0.005 }, atoms: ["N", "H"], xp: 20, notion: "angleNH3" },
    { id: "c15.m08", goal: { type: "steric", mol: "ch2o" }, atoms: ["C", "H", "O"], xp: 25, notion: "steric" },
    { id: "c15.m09", goal: { type: "polar", mol: "h2o", options: ["polar", "apolar"] }, atoms: ["O", "H"], xp: 25, notion: "polar" },
    { id: "c15.m10", goal: { type: "polar", mol: "co2", options: ["polar", "apolar"] }, atoms: ["C", "O"], xp: 30, notion: "apolar" },
  ] },
  // campagne 16 : le tableau périodique (PERIODIC ENGINE 001) — électronégativité, énergie d'ionisation et rayon de data/elements.js
  { id: "c16", kind: "reaction", missions: [
    { id: "c16.m01", goal: { type: "period", Z: 14 }, atoms: ["Si"], xp: 10, notion: "period" },
    { id: "c16.m02", goal: { type: "group", Z: 17 }, atoms: ["Cl"], xp: 15, notion: "group" },
    { id: "c16.m03", goal: { type: "group", Z: 20 }, atoms: ["Ca"], xp: 15, notion: "group2" },
    { id: "c16.m04", goal: { type: "extreme", prop: "en", mode: "max", zs: { F: 9, O: 8, N: 7, Cl: 17 }, options: ["F", "O", "N", "Cl"] }, atoms: ["F", "O", "N", "Cl"], xp: 20, notion: "enTrend" },
    { id: "c16.m05", goal: { type: "extreme", prop: "rad", mode: "max", zs: { Li: 3, Na: 11, K: 19 }, options: ["Li", "Na", "K"] }, atoms: ["Li", "Na", "K"], xp: 20, notion: "radTrend" },
    { id: "c16.m06", goal: { type: "extreme", prop: "ie", mode: "min", zs: { Na: 11, Mg: 12, Al: 13, Si: 14 }, options: ["Na", "Mg", "Al", "Si"] }, atoms: ["Na", "Mg", "Al", "Si"], xp: 20, notion: "ieTrend" },
    { id: "c16.m07", goal: { type: "deltaEN", a: 11, b: 17, tol: 0.01 }, atoms: ["Na", "Cl"], xp: 20, notion: "dEN" },
    { id: "c16.m08", goal: { type: "deltaEN", a: 1, b: 17, tol: 0.01 }, atoms: ["H", "Cl"], xp: 25, notion: "dEN2" },
    { id: "c16.m09", goal: { type: "extreme", prop: "ie", mode: "max", zs: { H: 1, He: 2, Li: 3, Ne: 10 }, options: ["H", "He", "Li", "Ne"] }, atoms: ["H", "He", "Li", "Ne"], xp: 25, notion: "ieMax" },
    { id: "c16.m10", goal: { type: "periodLen", n: 4 }, atoms: ["K", "Kr"], xp: 30, notion: "periodLen" },
  ] },
  // campagne 17 : la lumière et l'atome (LIGHT ENGINE 001 sur engines/hydrogen.js et les raies NIST de data/hlines.js)
  { id: "c17", kind: "reaction", missions: [
    { id: "c17.m01", goal: { type: "photonE", nm: 500, tol: 0.005 }, atoms: ["H"], xp: 10, notion: "photon" },
    { id: "c17.m02", goal: { type: "freq", nm: 500, tol: 0.005 }, atoms: ["H"], xp: 15, notion: "frequency" },
    { id: "c17.m03", goal: { type: "levelE", n: 2, tol: 0.005 }, atoms: ["H"], xp: 20, notion: "level" },
    { id: "c17.m04", goal: { type: "ionE1", n: 1, tol: 0.005 }, atoms: ["H"], xp: 20, notion: "ionization" },
    { id: "c17.m05", goal: { type: "lineE", up: 3, low: 2, tol: 0.005 }, atoms: ["H"], xp: 20, notion: "lineEnergy" },
    { id: "c17.m06", goal: { type: "lineNm", up: 3, low: 2, tol: 0.002 }, atoms: ["H"], xp: 25, notion: "halpha" },
    { id: "c17.m07", goal: { type: "series", up: 4, low: 2, options: ["Lyman", "Balmer", "Paschen"] }, atoms: ["H"], xp: 20, notion: "series" },
    { id: "c17.m08", goal: { type: "region", up: 2, low: 1, options: ["uv", "vis", "ir"] }, atoms: ["H"], xp: 20, notion: "lymanAlpha" },
    { id: "c17.m09", goal: { type: "limitNm", low: 2, tol: 0.003 }, atoms: ["H"], xp: 25, notion: "seriesLimit" },
    { id: "c17.m10", goal: { type: "upperN", low: 2, lo: 486, hi: 487 }, atoms: ["H"], xp: 35, notion: "hbeta" },
  ] },
];
export const MISSIONS = CAMPAIGNS.flatMap((c) => c.missions.map((m, i) => ({ ...m, campaign: c.id, kind: c.kind || "molecule", index: i })));
export const missionById = (id) => MISSIONS.find((m) => m.id === id) || null;
export const HINT_BONUS = 5;   // XP en plus quand la mission est réussie sans indice (première réussite seulement)
export const LEVELS = [0, 25, 70, 130, 180, 260, 350, 450, 600, 800, 1050, 1300, 1550, 1800, 2050, 2300, 2550, 2800, 3050, 3300, 3550, 3800];   // seuils d'XP des niveaux 1 à 5 (la campagne 1 complète, même avec indices, donne 180 XP : niveau 5)

const counts = (m) => molCounts(m);
// copie sans atomes H explicites : molAnalyze compte les H implicites à partir des valences (molécule déjà vérifiée complète)
export function heavyOnly(m) { const keep = [], map = {}; m.atoms.forEach((a, i) => { if (a.el !== "H") { map[i] = keep.length; keep.push({ ...a }); } });
  return { atoms: keep, bonds: m.bonds.filter((b) => map[b.a] !== undefined && map[b.b] !== undefined).map((b) => ({ ...b, a: map[b.a], b: map[b.b] })) }; }
const targetCounts = (g) => (g.target ? counts(MOLLIB[g.target].m) : g.formula ? parseFormula(g.formula) : {});
// formule écrite avec indices (C₂H₆O) → comptes
export function parseFormula(f) { const d = "₀₁₂₃₄₅₆₇₈₉", s = String(f).replace(/[₀-₉]/g, (c) => d.indexOf(c)); const out = {}; for (const [, el, n] of s.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[el] = (out[el] || 0) + (n ? +n : 1); return out; }
const keyOf = (m) => { try { return molKey2(m); } catch (e) { return null; } };
export const libKey = (id) => keyOf(MOLLIB[id].m);
// molécule de la bibliothèque reconnue (par empreinte complète), ou null
export function identify(m) { const k = keyOf(m); if (!k) return null; const e = Object.values(MOLLIB).find((x) => keyOf(x.m) === k); return e ? e.id : null; }

/* Vérifie l'espace de travail pour une mission. Renvoie { ok:true, id } ou { ok:false, why, ... } ; why ∈
   empty | element | valence | species | incomplete | formula | arrangement | same.  Ordre : on signale d'abord l'erreur la plus fondamentale. */
export function checkMission(ms, m) {
  if (ms.kind === "crystal") return checkCrystal(ms, m);
  if (ms.kind === "reaction") return checkReaction(ms, m);
  if (!m || !m.atoms || !m.atoms.length) return { ok: false, why: "empty" };
  const bad = m.atoms.find((a) => !ms.atoms.includes(a.el)); if (bad) return { ok: false, why: "element", el: bad.el };
  const ov = m.atoms.findIndex((_, i) => molOver(m, i)); if (ov >= 0) return { ok: false, why: "valence", el: m.atoms[ov].el, val: MVAL[m.atoms[ov].el], n: molBondSum(m, ov), atom: ov };
  const comps = molComponents(m); if (comps.length > 1) return { ok: false, why: "species", n: comps.length };
  if (m.free) { const fv = m.atoms.reduce((s, _, i) => s + molFreeV(m, i), 0); if (fv > 0) { const at = m.atoms.findIndex((_, i) => molFreeV(m, i) > 0); return { ok: false, why: "incomplete", n: fv, el: m.atoms[at].el, atom: at }; } }
  const g = ms.goal;
  if (g.type === "family") { const an = molAnalyze(heavyOnly(m)), have = counts(m);
    if (g.groups) { const miss = g.groups.find((k) => !an.groups.includes(k)); if (miss) return { ok: false, why: "groups", group: miss, got: an.fam }; }
    if (g.fam && an.fam !== g.fam) return { ok: false, why: "notFam", got: an.fam, want: g.fam };
    if (g.nC && (have.C || 0) !== g.nC) return { ok: false, why: "carbons", n: have.C || 0, want: g.nC };
    if (g.alcClass && an.alcClass !== g.alcClass) return { ok: false, why: "alcClass", got: an.alcClass, want: g.alcClass };
    return { ok: true, id: identify(m), fam: an.fam }; }
  const have = counts(m), want = targetCounts(g), missing = {}, extra = {};
  for (const el of new Set([...Object.keys(have), ...Object.keys(want)])) { const d = (want[el] || 0) - (have[el] || 0); if (d > 0) missing[el] = d; else if (d < 0) extra[el] = -d; }
  if (Object.keys(missing).length || Object.keys(extra).length) return { ok: false, why: "formula", missing, extra };
  const k = keyOf(m);
  if (g.type === "isomer") { if (k === libKey(g.not)) return { ok: false, why: "same", id: g.not }; return { ok: true, id: identify(m) }; }
  if (k !== libKey(g.target)) return { ok: false, why: "arrangement", id: identify(m) };
  return { ok: true, id: g.target };
}

/* Missions cristallines. La bonne réponse est toujours calculée à partir de la structure publiée (CRYSTAL ENGINE 002).
   answer : assign → { corner, edge, face, center } ; count → { Na: n, … } ; coord → entier ; density → nombre (g/cm³) ; denser → identifiant. */
export function crystalExpected(g) {
  const S = STRUCTS[g.struct];
  if (g.type === "count") return cellFormula(S);
  if (g.type === "coord") return coordination(S, g.a, g.b);
  if (g.type === "density") return structDensity(S);
  if (g.type === "packing") return packingFraction(S);
  if (g.type === "denser") { const f = g.metric === "packing" ? packingFraction : g.metric === "coord" ? (S2) => coordination(S2, ...g.pairs[S2.id]) : structDensity; return g.options.reduce((b, k) => (f(STRUCTS[k]) > f(STRUCTS[b]) ? k : b)); }
  return null;
}
export function checkCrystal(ms, ans) {
  const g = ms.goal;
  if (g.type === "assign") return checkCubeAssign(ans);
  const want = crystalExpected(g);
  if (ans === null || ans === undefined || ans === "" || (typeof ans === "number" && !isFinite(ans))) return { ok: false, why: "empty" };
  if (g.type === "count") { const S = STRUCTS[g.struct]; for (const sp of g.species) if ((ans[sp] | 0) !== want[sp]) {
      if ((ans[sp] | 0) === visibleCount(S, sp)) return { ok: false, why: "shared", sp }; return { ok: false, why: "count", sp, v: ans[sp] | 0 }; }
    return { ok: true, value: want }; }
  if (g.type === "coord") return +ans === want ? { ok: true, value: want } : { ok: false, why: "coord" };
  if (g.type === "density") { const v = +ans, r = v / want, Z = Object.values(cellFormula(STRUCTS[g.struct])).reduce((a, b) => Math.min(a, b));
    if (Math.abs(r - 1) <= g.tol) return { ok: true, value: want };
    if (Z > 1 && Math.abs(r * Z - 1) <= 0.03) return { ok: false, why: "forgotZ", z: Z };
    const e = Math.log10(r); if (Math.abs(e - Math.round(e)) < 0.02 && Math.round(e) !== 0) return { ok: false, why: "units" };
    return { ok: false, why: "value" }; }
  if (g.type === "packing") { let v = +ans; if (v > 1 && v <= 100) v /= 100;   // « 74 » (en %) ou « 0,74 »
    return Math.abs(v - want) <= g.tol ? { ok: true, value: want } : { ok: false, why: "packing" }; }
  if (g.type === "denser") return ans === want ? { ok: true, value: want } : { ok: false, why: g.metric === "packing" ? "compact" : g.metric === "coord" ? "morecoord" : "denser" };
  return { ok: false, why: "empty" };
}

// ---------- progression, trophées, gemmes, inventaire ----------
export const gameEmpty = () => ({ v: GAME_VERSION, done: {}, xp: 0, atoms: [], mols: [], crys: [], trophies: [] });
// lecture d'une sauvegarde (valeur JSON déjà décodée), sans exception. Version différente de GAME_VERSION ou données abîmées → état vide :
// c'est gameOpen / gameReadStore qui décident alors de mettre l'original de côté avant toute écriture (engines/safestore.js).
// Les missions réussies qui n'existent pas (ou plus) dans ce catalogue sont gardées telles quelles dans « keep » : rien n'est perdu à l'écriture.
export function gameLoad(raw) {
  const e = gameEmpty(); if (!raw || typeof raw !== "object" || Array.isArray(raw) || raw.v !== GAME_VERSION) return e;
  const done = {}, keepDone = {}, isEntry = (d) => d && typeof d === "object" && !Array.isArray(d);
  const kd = raw.keep && isEntry(raw.keep) && isEntry(raw.keep.done) ? raw.keep.done : {};
  for (const [id, d] of Object.entries(kd)) if (isEntry(d) && !missionById(id)) keepDone[id] = d;
  if (isEntry(raw.done)) for (const [id, d] of Object.entries(raw.done)) {
    if (!isEntry(d)) continue;
    if (missionById(id)) done[id] = { hints: d.hints | 0, tries: d.tries | 0, at: typeof d.at === "string" ? d.at : "" };
    else keepDone[id] = d;
  }
  for (const [id, d] of Object.entries(kd)) if (isEntry(d) && missionById(id) && !done[id]) done[id] = { hints: d.hints | 0, tries: d.tries | 0, at: typeof d.at === "string" ? d.at : "" };
  const strs = (x, ok) => (Array.isArray(x) ? [...new Set(x.filter((s) => typeof s === "string" && ok(s)))] : []);
  return { v: GAME_VERSION, done, xp: xpFor(done), atoms: strs(raw.atoms, (s) => !!MVAL[s] || ["Na", "Si", "Fe", "Cu", "Mg", "Cs", "Cl", "Zn", "S", "Ca", "F", "H", "C", "N", "O", "Al", "Ag"].includes(s)), mols: strs(raw.mols, (s) => !!MOLLIB[s]), crys: strs(raw.crys, (s) => !!STRUCTS[s]), trophies: trophiesFor(done), ...(Object.keys(keepDone).length ? { keep: { done: keepDone } } : {}) };
}
/* Ouverture d'une sauvegarde à partir du texte enregistré. Renvoie { state, status, version } :
   "none" (rien), "ok", "corrupt" (texte illisible ou pas un objet), "unknown" (version absente ou inconnue),
   "future" (version plus récente que cette application), "partial" (version connue, mais des données ont dû être écartées).
   Pour tout statut autre que "none" et "ok", l'original doit être mis de côté avant d'écrire (voir gameReadStore). */
export function gameOpen(text) {
  if (text === null || text === undefined || text === "") return { state: gameEmpty(), status: "none", version: null };
  let raw; try { raw = JSON.parse(text); } catch (e) { return { state: gameEmpty(), status: "corrupt", version: null }; }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { state: gameEmpty(), status: "corrupt", version: null };
  const v = raw.v;
  if (typeof v !== "number" || !Number.isInteger(v) || v < 1) return { state: gameEmpty(), status: "unknown", version: v === undefined ? null : v };
  if (v > GAME_VERSION) return { state: gameEmpty(), status: "future", version: v };
  if (v !== GAME_VERSION) return { state: gameEmpty(), status: "unknown", version: v };
  const st = gameLoad(raw);
  // a-t-on dû écarter quelque chose ? (entrées abîmées, atomes, molécules ou cristaux inconnus ; l'XP et les trophées sont recalculés, pas écartés)
  const isEntry = (d) => d && typeof d === "object" && !Array.isArray(d);
  const badDone = isEntry(raw.done) ? Object.values(raw.done).some((d) => !isEntry(d)) : raw.done !== undefined;
  const lost = (x, kept) => (Array.isArray(x) ? new Set(x.filter((s) => typeof s === "string")).size + x.filter((s) => typeof s !== "string").length > kept.length : x !== undefined);
  const partial = badDone || lost(raw.atoms, st.atoms) || lost(raw.mols, st.mols) || lost(raw.crys, st.crys);
  return { state: st, status: partial ? "partial" : "ok", version: v };
}
/* Lecture dans un stockage (localStorage) : { state, status, version, kept, safe }. Si la sauvegarde n'est pas lisible
   telle quelle, une copie exacte est gardée (kept = sa clé). safe = false si cette copie a échoué : il ne faut alors
   rien écrire par-dessus la sauvegarde d'origine. */
export function gameReadStore(storage, quarantine, now = new Date()) {
  let text = null; try { text = storage.getItem(GAME_KEY); } catch (e) { return { state: gameEmpty(), status: "unavailable", version: null, kept: null, safe: false }; }
  const r = gameOpen(text);
  if (r.status === "none" || r.status === "ok") return { ...r, kept: null, safe: true };
  const kept = quarantine(storage, GAME_KEY, text, now);
  return { ...r, kept, safe: !!kept };
}
// XP recalculée à partir des missions réussies : la valeur enregistrée ne peut pas être gonflée à la main
export const xpFor = (done) => Object.entries(done).reduce((s, [id, d]) => { const ms = missionById(id); return s + (ms ? ms.xp + (d.hints === 0 ? HINT_BONUS : 0) : 0); }, 0);
export const levelOf = (xp) => { let l = 1; LEVELS.forEach((t, i) => { if (xp >= t) l = i + 1; }); return { level: l, next: LEVELS[l] ?? null, from: LEVELS[l - 1] }; };
export const TROPHIES = [
  { id: "first", test: (d) => Object.keys(d).length >= 1 },
  { id: "bonds", test: (d) => !!d["c1.m03"] && !!d["c1.m06"] },
  { id: "repair", test: (d) => !!d["c1.m07"] },
  { id: "isomer", test: (d) => !!d["c1.m08"] },
  { id: "noHint", test: (d) => Object.values(d).filter((x) => x.hints === 0).length >= 5 },
  { id: "c1", test: (d) => CAMPAIGNS[0].missions.every((m) => !!d[m.id]) },
  { id: "ionic", test: (d) => !!d["c2.m01"] },
  { id: "density", test: (d) => !!d["c2.m04"] },
  { id: "c2", test: (d) => CAMPAIGNS[1].missions.every((m) => !!d[m.id]) },
  { id: "packing", test: (d) => !!d["c3.m05"] },
  { id: "c3", test: (d) => CAMPAIGNS[2].missions.every((m) => !!d[m.id]) },
  { id: "fluorite", test: (d) => !!d["c4.m06"] && !!d["c4.m07"] },
  { id: "c4", test: (d) => CAMPAIGNS[3].missions.every((m) => !!d[m.id]) },
  { id: "lavoisier", test: (d) => ["c5.m01", "c5.m02", "c5.m03", "c5.m04", "c5.m05"].every((k) => !!d[k]) },
  { id: "c5", test: (d) => CAMPAIGNS[4].missions.every((m) => !!d[m.id]) },
  { id: "neutral", test: (d) => !!d["c6.m06"] && !!d["c6.m07"] },
  { id: "c6", test: (d) => CAMPAIGNS[5].missions.every((m) => !!d[m.id]) },
  { id: "daniell", test: (d) => !!d["c7.m09"] },
  { id: "c7", test: (d) => CAMPAIGNS[6].missions.every((m) => !!d[m.id]) },
  { id: "alcohols", test: (d) => ["c8.m01", "c8.m07", "c8.m08"].every((k) => !!d[k]) },
  { id: "c8", test: (d) => CAMPAIGNS[7].missions.every((m) => !!d[m.id]) },
  { id: "kelvin", test: (d) => ["c9.m05", "c9.m06"].every((k) => !!d[k]) },
  { id: "c9", test: (d) => CAMPAIGNS[8].missions.every((m) => !!d[m.id]) },
  { id: "dilution", test: (d) => ["c10.m04", "c10.m05"].every((k) => !!d[k]) },
  { id: "c10", test: (d) => CAMPAIGNS[9].missions.every((m) => !!d[m.id]) },
  { id: "halflife", test: (d) => ["c11.m04", "c11.m05", "c11.m06"].every((k) => !!d[k]) },
  { id: "balmer", test: (d) => ["c17.m05", "c17.m06", "c17.m07", "c17.m10"].every((k) => !!d[k]) },
  { id: "trends", test: (d) => ["c16.m04", "c16.m05", "c16.m06", "c16.m09"].every((k) => !!d[k]) },
  { id: "vsepr", test: (d) => ["c15.m02", "c15.m03", "c15.m04", "c15.m05"].every((k) => !!d[k]) },
  { id: "decay", test: (d) => ["c14.m07", "c14.m08", "c14.m09"].every((k) => !!d[k]) },
  { id: "chatelier", test: (d) => ["c13.m05", "c13.m06", "c13.m07", "c13.m08", "c13.m09"].every((k) => !!d[k]) },
  { id: "hess", test: (d) => ["c12.m05", "c12.m06"].every((k) => !!d[k]) },
  { id: "c11", test: (d) => CAMPAIGNS[10].missions.every((m) => !!d[m.id]) },
  { id: "c12", test: (d) => CAMPAIGNS[11].missions.every((m) => !!d[m.id]) },
  { id: "c13", test: (d) => CAMPAIGNS[12].missions.every((m) => !!d[m.id]) },
  { id: "c14", test: (d) => CAMPAIGNS[13].missions.every((m) => !!d[m.id]) },
  { id: "c15", test: (d) => CAMPAIGNS[14].missions.every((m) => !!d[m.id]) },
  { id: "c16", test: (d) => CAMPAIGNS[15].missions.every((m) => !!d[m.id]) },
  { id: "c17", test: (d) => CAMPAIGNS[16].missions.every((m) => !!d[m.id]) },
];
export const trophiesFor = (done) => TROPHIES.filter((t) => t.test(done)).map((t) => t.id);
export const gameGems = (st) => (st && Array.isArray(st.trophies) ? st.trophies.length : 0);   // une gemme par trophée (paliers de compréhension)
export const unlocked = (st, id) => { const ms = missionById(id); if (!ms) return false; if (ms.index === 0) return true; const c = CAMPAIGNS.find((x) => x.id === ms.campaign); return !!st.done[c.missions[ms.index - 1].id]; };
/* Mission réussie (le résultat de checkMission a déjà dit ok). Renvoie { state, gained: { xp, trophies, atoms, mols }, first }.
   L'état d'entrée n'est pas modifié. */
export function completeMission(st, id, info) {
  const ms = missionById(id), first = !st.done[id], done = { ...st.done };
  if (first) done[id] = { hints: (info && info.hints) | 0, tries: (info && info.tries) | 0, at: (info && info.at) || "" };
  const atoms = [...new Set([...st.atoms, ...ms.atoms])], mol = info && info.mol && MOLLIB[info.mol] ? info.mol : null, mols = mol && !st.mols.includes(mol) ? [...st.mols, mol] : [...st.mols];
  const prevCrys = st.crys || [], cs = ms.kind === "crystal" ? [ms.goal.struct, ...(ms.goal.options || [])].filter((k) => k && STRUCTS[k]) : [], crys = [...new Set([...prevCrys, ...cs])];
  const trophies = trophiesFor(done), xp = xpFor(done);
  return { state: { v: GAME_VERSION, done, xp, atoms, mols, crys, trophies, ...(st.keep ? { keep: st.keep } : {}) }, first,
    gained: { xp: xp - st.xp, trophies: trophies.filter((t) => !st.trophies.includes(t)), atoms: atoms.filter((a) => !st.atoms.includes(a)), mols: mols.filter((x) => !st.mols.includes(x)), crys: crys.filter((x) => !prevCrys.includes(x)) } };
}
