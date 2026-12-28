// ACID-BASE ENGINE 001 — logique pure pour les missions « Acides et bases ».
// Domaine de validité, affiché dans les textes : acides et bases forts, solutions diluées, 25 °C (Ke = 1,0 × 10⁻¹⁴),
// pH = −log[H₃O⁺] avec [H₃O⁺] en mol/L (on assimile activité et concentration, ce qui suppose une solution diluée).
export const KE25 = 1.0e-14;
export const pHAcid = (c) => -Math.log10(c);                       // acide fort monoacide totalement dissocié
export const pHBase = (c, ke = KE25) => -Math.log10(ke / c);       // base forte : [HO⁻] = c, [H₃O⁺] = Ke / c
export const h3oOf = (pH) => 10 ** -pH;
export const classify = (pH) => (Math.abs(pH - 7) < 1e-9 ? "neutral" : pH < 7 ? "acid" : "basic");   // à 25 °C
// dosage : à l'équivalence, n(acide) × nH = n(base) × nOH (nombre de H⁺ cédés et de HO⁻ captés par entité)
export const eqVolume = (cA, vA, nH, cB, nOH = 1) => (cA * vA * nH) / (cB * nOH);   // volume de base versé (même unité que vA)
export const eqConc = (vA, nH, cB, vB, nOH = 1) => (cB * vB * nOH) / (vA * nH);     // concentration de l'acide
// lecture souple d'un nombre : « 0,001 », « 1e-3 », « 1,0 × 10⁻³ », « 1.0x10^-3 »
export function parseSci(s) {
  if (typeof s === "number") return s; if (s === null || s === undefined) return NaN;
  const sup = { "⁻": "-", "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
  let t = String(s).trim().replace(/\s+/g, "").replace(/,/g, ".").replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => sup[c]).replace(/−/g, "-");
  const m = t.match(/^([-+]?\d*\.?\d+)(?:[×x*·]10\^?([-+]?\d+))?$/i); if (m) return +m[1] * (m[2] !== undefined ? 10 ** +m[2] : 1);
  return t === "" ? NaN : Number(t);
}
