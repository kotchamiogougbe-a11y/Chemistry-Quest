/* ATOMIC STATE ENGINE 001 — états de l'atome d'hydrogène et transitions (calcul pur, sans affichage).
   Modèle : hydrogène non relativiste (énergies de Bohr avec masse réduite, identiques à celles de Schrödinger) ;
   structure fine et déplacement de Lamb négligés : les sous-couches d'un même n ont la même énergie (dégénérescence).
   Transitions radiatives : dipolaires électriques (règle Δl = ±1). Ne s'applique PAS aux autres atomes. */
import { bohrEnergy, photonWavelength, seriesName } from "./hydrogen.js";
import { K_B_EV, A0_PM } from "./constants.js";
export const L_LET = "spdfghiklmnoqrtuv";
export const HS_TOL = 0.005;   // tolérance de l'expérience virtuelle (eV) ; la largeur naturelle réelle des raies est bien plus faible
export const stateName = (s) => (s.ion ? "H⁺ + e⁻" : s.n + (L_LET[s.l] || "?"));
export const stateEnergy = (s) => (s.ion ? s.ek : bohrEnergy(s.n));
export const validState = (s) => !!s && (s.ion ? s.ek >= 0 : Number.isInteger(s.n) && s.n >= 1 && Number.isInteger(s.l) && s.l >= 0 && s.l < s.n);
export const degeneracy = (n) => 2 * n * n;   // avec le spin
/* Durées de vie de quelques états (valeurs théoriques bien établies, arrondies) ; 2s : désexcitation à deux photons. */
export const LIFETIME = { "2s": 0.122, "2p": 1.6e-9, "3s": 1.6e-7, "3p": 5.3e-9, "3d": 1.56e-8 };
// nature de l'état
export function stateKind(s) { if (s.ion) return "ion"; if (s.n === 1) return "ground"; if (s.n === 2 && s.l === 0) return "metastable"; if (s.n >= 10) return "rydberg"; return "excited"; }
// règle de sélection dipolaire électrique (un photon) entre deux états liés
export const e1Allowed = (a, b) => !a.ion && !b.ion && a.n !== b.n && Math.abs(a.l - b.l) === 1;
const mk = (n, l) => ({ ion: false, n, l });
// émissions spontanées possibles depuis s (vers des niveaux plus bas, Δl = ±1)
export function emissions(s) { if (s.ion) return []; const out = [];
  for (let n = 1; n < s.n; n++) for (const l of [s.l - 1, s.l + 1]) if (l >= 0 && l < n) { const to = mk(n, l), E = bohrEnergy(s.n) - bohrEnergy(n); out.push({ to, E, nm: photonWavelength(E), series: seriesName(n) }); }
  return out; }
// absorptions possibles depuis s jusqu'à nmax
export function absorptions(s, nmax) { if (s.ion) return []; const out = [];
  for (let n = s.n + 1; n <= nmax; n++) for (const l of [s.l + 1, s.l - 1]) if (l >= 0 && l < n) { const E = bohrEnergy(n) - bohrEnergy(s.n); out.push({ to: mk(n, l), E, nm: photonWavelength(E) }); }
  return out; }
/* Un photon d'énergie E (eV) arrive sur l'atome dans l'état s. Résultats possibles :
   photoionisation (E ≥ énergie d'ionisation), émission stimulée (E = une émission permise), absorption (E = une absorption permise),
   ou rien (l'atome est transparent à ce photon). nmax : plus haut niveau envisagé pour l'absorption. */
export function photonHit(s, E, nmax = 30, tol = HS_TOL) {
  if (s.ion) return { kind: "pass", why: "ion" };
  const I = -bohrEnergy(s.n);
  // à la résonance, l'émission stimulée l'emporte de très loin sur la photoionisation (sections efficaces de plusieurs ordres de grandeur supérieures)
  const st = emissions(s).find((x) => Math.abs(x.E - E) <= tol); if (st) return { kind: "stim", to: st.to, E: st.E, alsoIon: E >= I };
  if (E >= I - 1e-12) return { kind: "photoion", to: { ion: true, ek: E - I }, I };
  // la résonance la plus proche (pour les états de Rydberg, les niveaux voisins sont plus proches que la tolérance)
  const ab = absorptions(s, nmax).filter((x) => Math.abs(x.E - E) <= tol).sort((x, y) => Math.abs(x.E - E) - Math.abs(y.E - E) || y.to.l - x.to.l);
  if (ab.length) { const best = ab.filter((x) => x.to.n === ab[0].to.n); return { kind: "abs", to: best[0].to, alt: best.slice(1).map((x) => x.to), E: best[0].E }; }
  return { kind: "pass", why: "nomatch" };
}
/* Collision avec un électron d'énergie cinétique ek : il peut céder n'importe quelle énergie ΔE ≤ ek (pas de règle Δl : un électron n'est pas un photon).
   target : un état lié plus haut, ou { ion: true } pour l'ionisation par impact. */
export function collide(s, ek, target) {
  if (s.ion) return { ok: false, why: "ion" };
  if (target.ion) { const I = -bohrEnergy(s.n); return ek >= I - 1e-12 ? { ok: true, to: { ion: true, ek: 0 }, left: ek - I, dE: I } : { ok: false, why: "energy", need: I }; }
  if (target.n <= s.n) return { ok: false, why: "down" };
  const dE = bohrEnergy(target.n) - bohrEnergy(s.n); return ek >= dE - 1e-12 ? { ok: true, to: target, left: ek - dE, dE } : { ok: false, why: "energy", need: dE };
}
// recombinaison radiative : un électron libre d'énergie ek est capturé dans le niveau n ; le photon emporte ek + énergie d'ionisation de n
export function recombine(ek, n, l = 0) { const E = ek - bohrEnergy(n); return { to: mk(n, l), E, nm: photonWavelength(E) }; }
// populations à l'équilibre thermique (Boltzmann, atomes neutres, ionisation ignorée)
export const popRatio = (n, T) => (n * n) * Math.exp(-(bohrEnergy(n) - bohrEnergy(1)) / (K_B_EV * T));
// tailles : rayon du modèle de Bohr n²·a0 et valeur moyenne quantique ⟨r⟩ = (3n² − l(l+1))/2 · a0
export const bohrRadiusPm = (n) => n * n * A0_PM;
export const meanRadiusPm = (n, l) => ((3 * n * n - l * (l + 1)) / 2) * A0_PM;
// domaine du spectre électromagnétique d'un photon (nm, vide)
export function band(nm) { if (nm < 10) return "x"; if (nm < 380) return "uv"; if (nm <= 750) return "vis"; if (nm < 1e6) return "ir"; return "radio"; }
