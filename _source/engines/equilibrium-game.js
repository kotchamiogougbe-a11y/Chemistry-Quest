// EQUILIBRIUM ENGINE 001 — logique pure (sans interface) des équilibres chimiques : source unique de la constante et du calcul exact
// utilisés par le laboratoire « Équilibres » (onglet Q et K) et par la campagne 13 du jeu.

// H₂ + I₂ ⇌ 2 HI vers 430 °C : K ≈ 54 (valeur expérimentale reprise telle quelle du laboratoire, 0.99.31)
export const EB_K = 54;
// avancement x à l'équilibre depuis [H₂] = a, [I₂] = b, [HI] = c : (c + 2x)² = K (a − x)(b − x), x entre −c/2 et min(a, b)
export function ebSolve(a, b, c, K = EB_K) {
  const g = (x) => (c + 2 * x) * (c + 2 * x) - K * (a - x) * (b - x);
  let lo = -c / 2, hi = Math.min(a, b); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
export const kcHI = (h2, i2, hi) => (hi * hi) / (h2 * i2);      // K ou Q de H₂ + I₂ ⇌ 2 HI
export const eqHI = (a, b, c) => c + 2 * ebSolve(a, b, c);     // [HI] à l'équilibre
export const reverseK = (K) => 1 / K;

// systèmes qualitatifs : variation du nombre de moles de gaz (Δn), signe de ΔH quand il est utile
// (ammoniac : ΔH = −92 kJ/mol, valeur du laboratoire Le Chatelier)
export const EQ_SYS = { hi: { dng: 0 }, nh3: { dng: -2, dH: -92 } };
// sens de déplacement : "fwd" (sens direct), "back" (sens inverse), "none"
export function shiftDir(p, sys, Q, K = EB_K) {
  const s = EQ_SYS[sys];
  if (p === "q") return Math.abs(Q - K) / K < 0.02 ? "none" : Q < K ? "fwd" : "back";
  if (p === "addReactant" || p === "removeProduct") return "fwd";
  if (p === "addProduct" || p === "removeReactant") return "back";
  if (p === "heat") return s.dH < 0 ? "back" : "fwd";
  if (p === "cool") return s.dH < 0 ? "fwd" : "back";
  if (p === "pressureUp") return s.dng < 0 ? "fwd" : s.dng > 0 ? "back" : "none";
  if (p === "catalyst") return "none";
  throw new Error("perturbation inconnue : " + p);
}
// clé du message d'erreur, selon la perturbation
export const shiftWhy = (p, sys) => ({ q: "lcQ", addReactant: "lcAdd", removeProduct: "lcAdd", addProduct: "lcAdd", removeReactant: "lcAdd", heat: "lcHeat", cool: "lcHeat", catalyst: "lcCat" }[p] || (EQ_SYS[sys].dng === 0 ? "lcPnone" : "lcP"));
