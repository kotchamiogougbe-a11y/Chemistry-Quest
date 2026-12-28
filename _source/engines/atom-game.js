// ATOM ENGINE 001 — logique pure (sans interface) de la campagne 14 « L'atome et le noyau ».
// Données : data/isotopes.js (abondances NIST/IUPAC, énergies de liaison AME), source unique partagée avec l'application.
import { NATURAL_ABUND, B_MEASURED } from "../data/isotopes.js";

export const neutrons = (Z, A) => A - Z;
export const ionElectrons = (Z, q) => Z - q;
// masse atomique moyenne approchée : chaque isotope compté avec sa masse ≈ son nombre de masse A
export function avgMassApprox(Z) {
  const ab = NATURAL_ABUND[Z]; if (!ab) throw new Error("abondances inconnues : Z = " + Z);
  const tot = Object.values(ab).reduce((a, b) => a + b, 0);
  return Object.entries(ab).reduce((a, [A, p]) => a + +A * p, 0) / tot;
}
export const plainMean = (Z) => { const As = Object.keys(NATURAL_ABUND[Z]).map(Number); return As.reduce((a, b) => a + b, 0) / As.length; };
// couches K, L, M, N pour Z ≤ 20 (règle scolaire 2, 8, 8, 2 — identique au remplissage réel jusqu'au calcium)
export function shellsSimple(Z) {
  if (!(Z >= 1 && Z <= 20)) throw new Error("règle simple limitée à Z ≤ 20");
  const cap = [2, 8, 8, 2], out = []; let e = Z;
  for (const c of cap) { if (e <= 0) break; const k = Math.min(c, e); out.push(k); e -= k; }
  return out;
}
export const valence = (Z) => { const s = shellsSimple(Z); return s[s.length - 1]; };
// charge de l'ion monoatomique habituel (Z ≤ 20, hors gaz nobles et éléments à 4 électrons externes)
export function ionCharge(Z) {
  const v = valence(Z); if ([2, 10, 18].includes(Z)) return 0;
  if (v <= 3) return v; if (v >= 5) return v - 8;
  throw new Error("pas d'ion simple pour Z = " + Z);
}
export const alphaDaughter = (Z, A) => ({ Z: Z - 2, A: A - 4 });
export const betaMinusDaughter = (Z, A) => ({ Z: Z + 1, A });
export function bindingPerNucleon(key) { const B = B_MEASURED[key]; if (B === undefined) throw new Error("énergie de liaison non mesurée : " + key); return B / +key.split("-")[1]; }
