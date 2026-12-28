/* Cinétique chimique — lois de vitesse intégrées pour une réaction A → produits, d'ordre 0, 1 ou 2. */

/** Concentration [A](t) pour l'ordre o, concentration initiale c0, constante k. */
export const concentration = (o, c0, k, t) => (o === 0 ? Math.max(0, c0 - k * t) : o === 1 ? c0 * Math.exp(-k * t) : c0 / (1 + k * c0 * t));
/** Temps de demi-réaction : c0/2k (ordre 0), ln2/k (ordre 1, indépendant de c0), 1/(k·c0) (ordre 2). */
export const halfTime = (o, c0, k) => (o === 0 ? c0 / (2 * k) : o === 1 ? Math.LN2 / k : 1 / (k * c0));
/** Vitesse initiale v0 = k·c0^o. */
export const initialRate = (o, c0, k) => k * Math.pow(c0, o);
