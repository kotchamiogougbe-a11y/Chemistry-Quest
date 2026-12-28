// THERMO ENGINE 001 — logique pure (sans interface) de la thermochimie : source unique des données
// du laboratoire « Thermodynamique » et de la campagne 12 du jeu. Aucune valeur de réponse n'est écrite à la main.

// Énergies moyennes de liaison (kJ/mol) — valeurs reprises telles quelles du laboratoire (0.99.31)
export const TH_BE = { "C–H": 413, "O=O": 498, "C=O": 799, "O–H": 463, "H–H": 436, "Cl–Cl": 243, "H–Cl": 431, "N≡N": 945, "N–H": 391 };
// réactions : [liaisons rompues], [liaisons formées], ΔH tabulé (kJ par mole de réaction)
export const TH_RX = {
  ch4: { eq: "CH₄ + 2 O₂ → CO₂ + 2 H₂O(g)", br: [["C–H", 4], ["O=O", 2]], fo: [["C=O", 2], ["O–H", 4]], exp: -802 },
  hcl: { eq: "H₂ + Cl₂ → 2 HCl", br: [["H–H", 1], ["Cl–Cl", 1]], fo: [["H–Cl", 2]], exp: -185 },
  nh3: { eq: "N₂ + 3 H₂ → 2 NH₃", br: [["N≡N", 1], ["H–H", 3]], fo: [["N–H", 6]], exp: -92 },
  h2o: { eq: "2 H₂ + O₂ → 2 H₂O(g)", br: [["H–H", 2], ["O=O", 1]], fo: [["O–H", 4]], exp: -484 },
};
// ΔH (kJ/mol) et ΔS (J/(mol·K)) standard — valeurs reprises telles quelles du laboratoire (0.99.31)
export const TH_G = { melt: [6.01, 22.0], boil: [40.7, 109.0], nh3: [-92.2, -198.7], caco3: [178.3, 160.6], diam: [-1.9, 3.3], glu: [-2803, 259] };
// enthalpies standard de formation à 298,15 K (kJ/mol), gaz : valeurs CODATA (Cox, Wagman, Medvedev, 1984),
// lues dans le NIST Chemistry WebBook le 21 décembre 2026 (CO₂ : −393,51 ± 0,13 ; CO : −110,53 ± 0,17)
export const DF_H = { co2: -393.51, co: -110.53 };
// capacité thermique massique de l'eau liquide, valeur scolaire arrondie (J·g⁻¹·K⁻¹) ; donnée dans l'énoncé
export const C_WATER = 4.18;

const sumBE = (list) => list.reduce((a, [b, n]) => a + TH_BE[b] * n, 0);
export const bondDH = (rx) => sumBE(TH_RX[rx].br) - sumBE(TH_RX[rx].fo);
export const bondDHnoCoef = (rx) => sumBE(TH_RX[rx].br.map(([b]) => [b, 1])) - sumBE(TH_RX[rx].fo.map(([b]) => [b, 1]));
export const heatQ = (m, c, dT) => (m * c * dT) / 1000;                 // kJ
export const molarDH = (qReleased, n) => -qReleased / n;                 // kJ/mol (chaleur dégagée → ΔH < 0)
export const hessDiff = (h1, h2) => h1 - h2;                             // réaction 1 − réaction 2
export const scaleDH = (h, k) => h * k;                                  // k < 0 : réaction inversée
export const gibbs = (dH, dS, tC) => dH - ((tC + 273.15) * dS) / 1000;   // kJ/mol, ΔS en J/(mol·K)
export const crossT = (dH, dS) => (dH * 1000) / dS - 273.15;             // °C
