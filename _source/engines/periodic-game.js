// PERIODIC ENGINE 001 — logique pure (sans interface) de la campagne 16 « Le tableau périodique ».
// Données : data/elements.js (électronégativité de Pauling, première énergie d'ionisation NIST, rayon de van der Waals), sans nouvelle valeur.
import { ELDATA, IE1, RVDW } from "../data/elements.js";

export const NOBLE = [2, 10, 18, 36, 54, 86, 118];
export const period = (Z) => NOBLE.findIndex((n) => Z <= n) + 1;
export const periodLength = (n) => NOBLE[n - 1] - (n > 1 ? NOBLE[n - 2] : 0);
// numéro de groupe IUPAC (1 à 18), périodes 1 à 5 (les lanthanides et actinides, périodes 6 et 7, ne sont pas traités ici)
export function group(Z) {
  const n = period(Z); if (n > 5) throw new Error("groupe non calculé au-delà de la période 5");
  const pos = Z - (n > 1 ? NOBLE[n - 2] : 0);
  if (n === 1) return Z === 1 ? 1 : 18;
  if (n <= 3) return pos <= 2 ? pos : pos + 10;
  return pos;
}
// électrons de valence des éléments des groupes principaux (1, 2, 13 à 18), périodes 1 à 5
export const valenceMain = (Z) => { const g = group(Z); return g <= 2 ? g : g >= 13 ? g - 10 : null; };
const PROP = { en: (Z) => ELDATA[Z - 1][4], ie: (Z) => IE1[Z - 1], rad: (Z) => RVDW[Z - 1] };
export const prop = (Z, p) => { const v = PROP[p](Z); if (v === null || v === undefined) throw new Error("valeur absente : " + p + " pour Z = " + Z); return v; };
// symbole de l'élément extrême parmi les candidats { symbole: Z }
export function extreme(zs, p, mode) {
  const e = Object.entries(zs).map(([s, z]) => [s, prop(z, p)]); e.sort((a, b) => (mode === "max" ? b[1] - a[1] : a[1] - b[1]));
  if (e.length > 1 && e[0][1] === e[1][1]) throw new Error("égalité : pas de réponse unique");
  return e[0][0];
}
export const deltaEN = (a, b) => Math.abs(prop(a, "en") - prop(b, "en"));
