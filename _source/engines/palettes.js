/* Palettes de la scène atomique (étape 2.4). Données pures et outils de vérification des couleurs.
   - « classic » : les couleurs historiques de l'application (inchangées).
   - « cvd » : pensée pour les personnes daltoniennes, d'après la palette d'Okabe et Ito
     (B. Wong, « Points of view: Color blindness », Nature Methods 8, 441, 2011).
   - « contrast » : couleurs vives et neutron presque blanc, pour un projecteur ou un écran en plein soleil.
   Chaque nucléon a trois teintes (reflet l, ton moyen m, ombre d) pour son dégradé en relief.
   Les tests (tests/palettes.test.mjs) vérifient le contraste avec le fond de l'atome et l'écart entre couleurs
   en vision normale et dans trois simulations de daltonisme (Machado, Oliveira et Fernandes, IEEE TVCG 15(6), 2009,
   matrices de sévérité 1). Ce sont des simulations : elles ne remplacent pas un essai avec des personnes concernées. */
import { luminance, contrast } from "./scale.js";

export const ATOM_BG = "#16244f";   // partie la plus claire du fond de l'atome (pire cas pour le contraste)

export const ATOM_PALETTES = {
  classic: {
    p: { l: "#FFC2B6", m: "#E85A47", d: "#7A2014" }, n: { l: "#EEF3FB", m: "#8C9AB4", d: "#36425A" },
    sub: ["#E8C778", "#6FD3E8", "#86D79A", "#B98AE0"], shell: "#9AD8FF", ruth: "#BFE6FF", th: "#8FD0FF",
  },
  cvd: {
    p: { l: "#F6C3A0", m: "#D55E00", d: "#6B2F00" }, n: { l: "#FFFFFF", m: "#BBBBBB", d: "#5C5C5C" },
    sub: ["#F0E442", "#56B4E9", "#CC79A7", "#FFFFFF"], shell: "#56B4E9", ruth: "#56B4E9", th: "#56B4E9",
  },
  contrast: {
    p: { l: "#FFC7C3", m: "#FF453A", d: "#8A1A12" }, n: { l: "#FFFFFF", m: "#F2F2F7", d: "#8E8E93" },
    sub: ["#FFD60A", "#64D2FF", "#00FFB3", "#BF5AF2"], shell: "#64D2FF", ruth: "#64D2FF", th: "#64D2FF",
  },
};
export const PALETTE_ORDER = ["classic", "cvd", "contrast"];

export const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const hexContrast = (a, b) => contrast(luminance(hexRgb(a)), luminance(hexRgb(b)));

const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
// Machado et al. (2009), dichromatie (sévérité 1), appliquée en RVB linéaire
export const CVD_MATRICES = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
const toLab = ([r, g, b]) => {   // RVB linéaire (sRGB, D65) → CIELAB
  const X = 0.4124 * r + 0.3576 * g + 0.1805 * b, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = 0.0193 * r + 0.1192 * g + 0.9505 * b;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(X / 0.95047), fy = f(Y), fz = f(Z / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
};
// couleur telle que perçue (vision normale si type absent), en CIELAB
export const perceivedLab = (hex, type) => {
  const v = hexRgb(hex).map(lin), M = CVD_MATRICES[type];
  const s = M ? M.map((row) => Math.min(1, Math.max(0, row[0] * v[0] + row[1] * v[1] + row[2] * v[2]))) : v;
  return toLab(s);
};
// écart de couleur ΔE*ab (CIE 1976) entre deux couleurs, pour une vision donnée
export const deltaE = (a, b, type) => { const p = perceivedLab(a, type), q = perceivedLab(b, type); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
