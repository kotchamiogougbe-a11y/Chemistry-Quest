/* Échelles de visualisation — calculs purs, réutilisables (tableau périodique, comparateur, graphiques).
   Une échelle transforme une valeur en position t ∈ [0, 1] (linéaire ou logarithmique) et propose des graduations lisibles. */

/** Construit une échelle à partir des valeurs disponibles (les null sont ignorés). */
export function makeScale(values, { log = false } = {}) {
  const v = values.filter((x) => x != null && Number.isFinite(x) && (!log || x > 0));
  if (!v.length) return null;
  const lo = Math.min(...v), hi = Math.max(...v), f = log ? Math.log10 : (x) => x, span = f(hi) - f(lo) || 1;
  const t = (x) => Math.max(0, Math.min(1, (f(x) - f(lo)) / span));
  return { lo, hi, log, n: v.length, t, ticks: (k = 5) => niceTicks(lo, hi, k, log) };
}

/** Graduations « rondes » (1, 2, 5 × 10ⁿ) entre lo et hi ; en échelle log, les puissances de 10. */
export function niceTicks(lo, hi, k = 5, log = false) {
  if (log) { const a = Math.ceil(Math.log10(lo)), b = Math.floor(Math.log10(hi)), out = []; for (let e = a; e <= b; e++) out.push(Number("1e" + e)); return out; }
  const raw = (hi - lo) / Math.max(1, k), p = 10 ** Math.floor(Math.log10(raw)), m = raw / p, step = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  const out = []; for (let x = Math.ceil(lo / step) * step; x <= hi + step * 1e-9; x += step) out.push(+x.toPrecision(12));
  return out;
}

/* Palette viridis (Smith et van der Walt, 2015, domaine public / CC0) : perceptuellement uniforme,
   lisible par les personnes daltoniennes et en niveaux de gris. 5 points d'ancrage, interpolation linéaire. */
const VIR = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]];
export const viridisRGB = (t) => { t = Math.max(0, Math.min(1, t)) * 4; const i = Math.min(3, Math.floor(t)), f = t - i, a = VIR[i], b = VIR[i + 1]; return a.map((x, k) => Math.round(x + (b[k] - x) * f)); };
export const viridis = (t) => `rgb(${viridisRGB(t).join(",")})`;

/** Luminance relative (WCAG 2) d'une couleur [r, g, b] 0–255 ; sert à choisir un texte clair ou sombre lisible. */
export const luminance = ([r, g, b]) => { const c = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
/** Rapport de contraste WCAG entre deux luminances. */
export const contrast = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

/** Conversions de température. */
export const cToK = (c) => c + 273.15;
export const kToC = (k) => k - 273.15;
export const cToF = (c) => (c * 9) / 5 + 32;
export const fToC = (f) => ((f - 32) * 5) / 9;
