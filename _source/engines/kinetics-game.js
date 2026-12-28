// KINETICS ENGINE 002 (jeu) — missions « Cinétique » : vitesses, ordre, demi-vie, datation, loi d'Arrhenius.
// Réutilise le moteur existant engines/kinetics.js (lois de vitesse d'ordre 0, 1, 2) pour l'ordre 1.
// Constante des gaz R exacte (SI 2019) ; demi-vie du carbone 14 : 5 700 ± 30 ans, valeur recommandée par le Decay Data Evaluation Project (DDEP).
import { concentration, halfTime } from "./kinetics.js";
import { R } from "./gas.js";
export const C14_HALF = 5700;
export const avgRate = (c0, c1, dt) => Math.abs(c1 - c0) / dt;
export const rateRatio = (v, a, b) => (v * b) / a;                      // vitesse d'une espèce de coefficient b, connaissant celle de l'espèce de coefficient a
export const halfLife = (k) => halfTime(1, 1, k);                      // ordre 1 : ln 2 / k
export const kFromHalf = (t) => Math.LN2 / t;
export const afterHalves = (m0, n) => m0 / 2 ** n;
export const timeForFraction = (f, th) => th * Math.log2(1 / f);
export const firstOrderC = (c0, k, t) => concentration(1, c0, k, t);
export const arrhenius = (Ea, t1, t2) => Math.exp((Ea / R) * (1 / (t1 + 273.15) - 1 / (t2 + 273.15)));   // k(t2) / k(t1), Ea en J/mol, t en °C
export const orderEffect = (order, factor) => factor ** order;
