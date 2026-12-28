// LIGHT ENGINE 001 — logique pure (sans interface) de la campagne 17 « La lumière et l'atome ».
// Tout vient de engines/hydrogen.js (énergies de Bohr avec masse réduite, longueurs d'onde, passage vide → air)
// et de engines/constants.js (h, c, e exacts ; énergie de Rydberg CODATA) ; les raies mesurées viennent de data/hlines.js (NIST).
import { bohrEnergy, ionizationEnergy, photonEnergy, transitionWavelength, vacuumToAir, seriesLimit, seriesName } from "./hydrogen.js";
import { C } from "./constants.js";
import { H_STRONG } from "../data/hlines.js";

export const photonEV = (nm) => photonEnergy(nm);
export const freqTHz = (nm) => C / (nm * 1e-9) / 1e12;
export const levelEV = (n) => bohrEnergy(n);
export const ionEV = (n = 1) => ionizationEnergy(n);
export const lineNm = (up, low) => transitionWavelength(up, low);                 // dans le vide
export const lineEV = (up, low) => bohrEnergy(up) - bohrEnergy(low);              // énergie du photon émis (> 0)
export const limitNm = (low) => seriesLimit(low);
export const series = (up, low) => seriesName(low);
// domaine du spectre : repère scolaire courant (400 nm et 700 nm) ; les limites réelles de la vision varient selon les sources (≈ 380 à 780 nm)
export const region = (nm) => (nm < 400 ? "uv" : nm <= 700 ? "vis" : "ir");
// raie mesurée la plus intense du NIST (dans l'air) dans une fenêtre de longueurs d'onde, en nm
export function measuredNm(loNm, hiNm) {
  const c = H_STRONG.air.filter(([a]) => a / 10 >= loNm && a / 10 <= hiNm); if (!c.length) throw new Error("aucune raie mesurée dans " + loNm + "–" + hiNm + " nm");
  return c.reduce((b, x) => (x[1] > b[1] ? x : b))[0] / 10;
}
// niveau de départ n d'une raie de la série « low », retrouvé à partir de sa longueur d'onde mesurée dans l'air
export function upperFromMeasured(nmAir, low, nMax = 12) {
  let best = null; for (let n = low + 1; n <= nMax; n++) { const d = Math.abs(vacuumToAir(lineNm(n, low)) - nmAir); if (!best || d < best[1]) best = [n, d]; }
  return best[0];
}
