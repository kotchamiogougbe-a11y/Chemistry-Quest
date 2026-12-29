/* KOTCHAMI DEEP ZOOM — moteur de zoom continu par puissances de dix (Atomic Journey, étape 3).
   Module indépendant de l'affichage et de Chemistry Quest : il ne connaît que des longueurs en mètres,
   et peut être réutilisé tel quel par d'autres produits (Physics Quest, Mathematics Quest, Infinitia…).
   Un « repère » est un objet de taille connue : { id, size (m), range?: [min, max] (m), status, chain?: true }.
   status : "obs" mesuré · "est" estimé par une formule · "ord" ordre de grandeur (taille variable d'un objet à l'autre)
            · "lim" limite supérieure seulement · "def" longueur définie (unité). chain : fait partie de l'objet suivi au zoom. */

export const ZOOM_EXP_MIN = -18, ZOOM_EXP_MAX = 0;   // largeur de l'image : de 1 m à 10⁻¹⁸ m

/** Largeur de l'image (m) pour un exposant e : 10^e. */
export const viewWidth = (e) => 10 ** e;

/** Rapport taille de l'objet / largeur de l'image (1 = l'objet remplit l'image). */
export const fitRatio = (size, e) => size / viewWidth(e);

/** Repères lisibles à l'exposant e : ni simples points (fit < minFit), ni plus grands que l'image (fit > maxFit). */
export function landmarksAt(list, e, minFit = 0.02, maxFit = 1.6) {
  return list.filter((l) => { const f = fitRatio(l.size, e); return f >= minFit && f <= maxFit; });
}

/** Repère de la chaîne suivie le plus proche de remplir l'image (|log10(fit)| minimal). */
export function focusLandmark(list, e) {
  let best = null, bd = Infinity;
  for (const l of list) { if (!l.chain) continue; const d = Math.abs(Math.log10(fitRatio(l.size, e))); if (d < bd) { bd = d; best = l; } }
  return best;
}

/** Unité SI la plus lisible pour une longueur (m) : [valeur, symbole]. */
export function siLength(m) {
  const U = [[1, "m"], [1e-3, "mm"], [1e-6, "µm"], [1e-9, "nm"], [1e-12, "pm"], [1e-15, "fm"], [1e-18, "am"]];
  for (const [f, s] of U) if (m >= f * 0.9999) return [m / f, s];
  return [m / 1e-18, "am"];
}

/* Repères du voyage « grain de sel » (choix validé le 8 décembre 2026). La chaîne suit le grain jusqu'aux quarks ;
   les autres repères servent de comparaison à la même échelle (ils ne sont pas dans le grain). Sources : voir ZOOM_SRC. */
export const SALT_ZOOM = [
  { id: "metre", size: 1, status: "def", src: "si" },
  { id: "hair", size: 75e-6, range: [50e-6, 100e-6], status: "ord", src: "wpfr" },
  { id: "grain", size: 5e-4, status: "ord", chain: true, src: "app" },
  { id: "rbc", size: 7.7e-6, status: "obs", src: "bion" },
  { id: "bact", size: 1.5e-6, range: [1e-6, 2e-6], status: "ord", src: "futura" },
  { id: "light", size: 5.6e-7, range: [3.8e-7, 7.5e-7], status: "obs", src: "app" },
  { id: "virus", size: 1e-7, range: [2e-8, 3e-7], status: "ord", src: "wpfr" },
  { id: "dna", size: 2e-9, range: [2e-9, 3e-9], status: "ord", src: "kart" },
  { id: "cell", size: 5.64e-10, status: "obs", chain: true, src: "app" },
  { id: "ion", size: 3.62e-10, status: "obs", chain: true, src: "app" },
  { id: "water", size: 3e-10, status: "ord", src: "kart" },
  { id: "nucleus", size: 2 * 1.2 * Math.cbrt(35) * 1e-15, status: "est", chain: true, src: "r0" },
  { id: "proton", size: 2 * 0.84e-15, status: "obs", chain: true, src: "app" },
  { id: "quark", size: 1e-18, status: "lim", chain: true, src: "app" },
];
export const ZOOM_SRC = {   // références bibliographiques (titres d'origine) ; les valeurs sont dans SALT_ZOOM
  si: "SI Brochure, BIPM (définition du mètre)",
  wpfr: "Wikipédia (fr), « Ordres de grandeur de longueur »",
  bion: "BioNumbers (Harvard Medical School), ID 108239 — Cell Size Database",
  futura: "Futura Sciences, « Micron »",
  kart: "Kartable, « Connaître les échelles du vivant »",
  r0: "OpenStax, College Physics, ch. 31 (R ≈ r₀ A^(1/3), r₀ = 1,2 fm)",
  shannon: "R. D. Shannon, Acta Cryst. A32, 751 (1976) — rayons ioniques, coordinence 6 : Na⁺ 102 pm, Cl⁻ 181 pm",
  app: "Chemistry Quest, voyage par étapes : NaCl 564 pm ; Cl⁻ 181 pm ; proton 0,84 fm ; quark < 10⁻¹⁸ m",
};

/* Tableau périodique : échelle d'ouverture. Si la vue d'ensemble (échelle s0) donne des cases d'au moins 24 px (minimum WCAG 2.2, critère 2.5.8),
   on la garde ; sinon le tableau s'ouvre avec des cases de 30 px et se fait glisser de côté. */
export const PT_MIN = 24, PT_READ = 30;
export const ptReadScale = (s0, cell) => (s0 * cell >= PT_MIN ? s0 : PT_READ / cell);
