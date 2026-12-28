// GAS ENGINE 001 — logique pure pour les missions « Les gaz » (modèle du gaz parfait).
// R = N_A × k_B = 8,314462618 J·mol⁻¹·K⁻¹ (valeur exacte depuis la redéfinition du SI de 2019). Pressions en kPa, volumes en L, températures en °C sauf mention.
export const R = 8.314462618;
export const K0 = 273.15;
export const toK = (c) => c + K0;
export const idealV = (n, PkPa, TK) => (n * R * TK) / (PkPa * 1000) * 1000;      // L
export const idealN = (VL, PkPa, TK) => (PkPa * 1000 * VL / 1000) / (R * TK);     // mol
export const boyle = (V1, P1, P2) => (V1 * P1) / P2;                              // T constante
export const charles = (V1, T1K, T2K) => (V1 * T2K) / T1K;                        // P constante
export const gayLussac = (P1, T1K, T2K) => (P1 * T2K) / T1K;                      // V constant
export const gasDensity = (Mgmol, PkPa, TK) => (PkPa * 1000 * Mgmol) / (R * TK) / 1000;   // g/L
