/* Atome d'hydrogène (et ions à un électron) — calculs purs, sans affichage.
   Deux modèles, à ne pas confondre :
   - modèle de Bohr (1913) : niveaux E_n = −Z²·Ry·μ/m_e / n² ; ce modèle historique donne les bonnes énergies pour
     un seul électron, mais pas la forme de l'atome ;
   - mécanique quantique (Schrödinger, 1926) : fonctions d'onde ψ = R_nl(r)·Y_lm, qui donnent les mêmes énergies
     et, en plus, la probabilité de présence de l'électron.
   Unités : énergies en eV, longueurs d'onde en nm, distances en rayons de Bohr a0 (sauf mention). */
import { HC_EV_NM, RY_EV, MP_ME, K_B_EV, ME_U } from "./constants.js";

/* Correction de masse réduite : le noyau n'est pas infiniment lourd. Pour l'hydrogène, μ/m_e = 1/(1 + m_e/m_p).
   Bohr l'a lui-même introduite dès 1914 (spectre de He⁺). nucleusMassMe = masse du noyau en masses d'électron. */
export const reducedMassFactor = (nucleusMassMe = MP_ME) => (Number.isFinite(nucleusMassMe) ? 1 / (1 + 1 / nucleusMassMe) : 1);

/** Énergie du niveau n (eV, négative : électron lié). */
export const bohrEnergy = (n, Z = 1, nucleusMassMe = MP_ME) => (-Z * Z * RY_EV * reducedMassFactor(nucleusMassMe)) / (n * n);

/** Énergie d'ionisation depuis le niveau n (eV, positive). */
export const ionizationEnergy = (n = 1, Z = 1, nucleusMassMe = MP_ME) => -bohrEnergy(n, Z, nucleusMassMe);

/** Longueur d'onde dans le vide (nm) d'un photon d'énergie ΔE (eV). */
export const photonWavelength = (deltaE) => HC_EV_NM / Math.abs(deltaE);

/** Énergie (eV) d'un photon de longueur d'onde λ (nm, vide). */
export const photonEnergy = (nm) => HC_EV_NM / nm;

/** Longueur d'onde dans le vide (nm) de la transition entre les niveaux a et b. */
export const transitionWavelength = (a, b, Z = 1, nucleusMassMe = MP_ME) => photonWavelength(bohrEnergy(a, Z, nucleusMassMe) - bohrEnergy(b, Z, nucleusMassMe));

/* Passage vide → air (conditions standard : 15 °C, 101 325 Pa, air sec, 450 ppm CO₂).
   Formule de l'IAU adoptée par le NIST (Morton 2000, d'après Ciddor 1996), valable au-dessus de 200 nm.
   Utile pour comparer un calcul (vide) aux raies mesurées publiées dans l'air. */
export function vacuumToAir(nmVac) {
  const s2 = (1e3 / nmVac) ** 2;   // s = 10⁴ / λ(Å) = 10³ / λ(nm), en µm⁻¹
  const n = 1 + 8.34254e-5 + 2.406147e-2 / (130 - s2) + 1.5998e-4 / (38.9 - s2);
  return nmVac / n;
}

/** Nom de la série spectrale de l'hydrogène selon le niveau d'arrivée. */
export const seriesName = (low) => ["", "Lyman", "Balmer", "Paschen", "Brackett", "Pfund", "Humphreys"][low] || "";

/** Polynôme de Laguerre associé L_k^a(x) (convention moderne : L_1^a = 1 + a − x), par récurrence. */
export function laguerre(k, a, x) {
  if (k === 0) return 1;
  let l0 = 1, l1 = 1 + a - x;
  for (let i = 1; i < k; i++) { const l2 = ((2 * i + 1 + a - x) * l1 - (i + a) * l0) / (i + 1); l0 = l1; l1 = l2; }
  return l1;
}

/** Fonction de Legendre associée P_l^m(x), m ≥ 0 (avec le facteur de Condon-Shortley), par récurrence. */
export function legendre(l, m, x) {
  let pmm = 1; const sx = Math.sqrt(Math.max(0, 1 - x * x));
  for (let i = 1; i <= m; i++) pmm *= -(2 * i - 1) * sx;
  if (l === m) return pmm;
  let p1 = x * (2 * m + 1) * pmm; if (l === m + 1) return p1;
  let p0 = pmm;
  for (let ll = m + 2; ll <= l; ll++) { const p2 = ((2 * ll - 1) * x * p1 - (ll + m - 1) * p0) / (ll - m); p0 = p1; p1 = p2; }
  return p1;
}

/** Partie radiale R_nl(r) NON normalisée (Z = 1, r en a0) : suffit pour les formes, que l'on rapporte au maximum. */
export const radialShape = (n, l, r) => Math.pow((2 * r) / n, l) * Math.exp(-r / n) * laguerre(n - l - 1, 2 * l + 1, (2 * r) / n);

const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
/** Partie radiale R_nl(r) normalisée : ∫ r²·R² dr = 1 (Z = 1, r en a0). */
export const radialR = (n, l, r) => Math.sqrt((2 / n) ** 3 * fact(n - l - 1) / (2 * n * fact(n + l))) * radialShape(n, l, r);

/** Densité radiale de probabilité P(r) = r²·R_nl(r)² (normalisée). */
export const radialDensity = (n, l, r) => { const R = radialR(n, l, r); return r * r * R * R; };

/** Distance moyenne ⟨r⟩ = [3n² − l(l+1)] / 2 (en a0), résultat exact. */
export const meanRadius = (n, l) => (3 * n * n - l * (l + 1)) / 2;

/** Nombre de surfaces nodales : n − l − 1 sphériques, l angulaires. */
export const nodeCount = (n, l) => ({ radial: n - l - 1, angular: l });

/** Générateur pseudo-aléatoire reproductible (même graine → mêmes points, pas de scintillement). */
export function lcg(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* Nuage de points d'une orbitale réelle : la loi radiale r²R² est tabulée puis inversée,
   la partie angulaire |Y|² est tirée par rejet. angular(x, y, z) = harmonique réelle (point de la sphère unité).
   Renvoie pts = [x, y, z, signe de ψ] × count et scale = 175 / r95 (r95 : rayon contenant 95 % de la probabilité). */
export function sampleOrbitalCloud(n, l, angular, count, seed) {
  const rnd = lcg(seed);
  const rmax = 2.6 * n * n + 12, G = 900, cdf = new Float64Array(G + 1);
  for (let i = 1; i <= G; i++) { const r = (i / G) * rmax, R = radialShape(n, l, r); cdf[i] = cdf[i - 1] + r * r * R * R; }
  const tot = cdf[G];
  const drawR = () => {
    const u = rnd() * tot; let lo = 0, hi = G;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cdf[m] < u) lo = m; else hi = m; }
    return ((lo + rnd()) / G) * rmax;
  };
  let r95 = rmax;
  for (let i = 1; i <= G; i++) if (cdf[i] >= 0.95 * tot) { r95 = (i / G) * rmax; break; }
  let amax = 0;
  for (let i = 0; i < 4000; i++) {
    const u = 2 * rnd() - 1, ph = 2 * Math.PI * rnd(), q = Math.sqrt(1 - u * u);
    const a = angular(q * Math.cos(ph), q * Math.sin(ph), u); amax = Math.max(amax, a * a);
  }
  const pts = new Float32Array(count * 4);
  for (let k = 0; k < count; ) {
    const u = 2 * rnd() - 1, ph = 2 * Math.PI * rnd(), q = Math.sqrt(1 - u * u);
    const x = q * Math.cos(ph), y = q * Math.sin(ph), z = u, a = angular(x, y, z);
    if (rnd() * amax * 1.02 > a * a) continue;
    const r = drawR(), sg = Math.sign(a * radialShape(n, l, r)) || 1;
    pts[k * 4] = x * r; pts[k * 4 + 1] = y * r; pts[k * 4 + 2] = z * r; pts[k * 4 + 3] = sg;
    k++;
  }
  return { pts, scale: 175 / r95, r95 };
}

/** ψ réelle = R(r)·P_l^m(cos θ)·cos(mφ), non normalisée (pour les nuages 3D et les coupes). */
export const realPsi = (n, l, m, x, y, z) => { const r = Math.hypot(x, y, z) || 1e-9; return radialShape(n, l, r) * legendre(l, m, z / r) * Math.cos(m * Math.atan2(y, x)); };

/* ===== Phase 3, étape 1 : toutes les séries de l'hydrogène =====
   Raies calculées (Bohr avec masse réduite, vide) et, au-dessus de 200 nm, converties dans l'air pour être comparées
   aux mesures publiées dans l'air. La comparaison se fait toujours dans le même milieu que la mesure. */
export function hydrogenLines(lows = [1, 2, 3, 4, 5, 6], nUpMax = 9, Z = 1, massMe = MP_ME) {
  const out = [];
  for (const low of lows) for (let up = low + 1; up <= nUpMax; up++) {
    const vac = transitionWavelength(up, low, Z, massMe);
    out.push({ low, up, vac, air: vac > 200 ? vacuumToAir(vac) : null, E: bohrEnergy(up, Z, massMe) - bohrEnergy(low, Z, massMe) });
  }
  return out;
}
/** Limite de la série (n → ∞) arrivant au niveau low, dans le vide (nm). */
export const seriesLimit = (low, Z = 1, massMe = MP_ME) => photonWavelength(bohrEnergy(low, Z, massMe));
/* Associe à chaque raie calculée les composantes mesurées (en Å) situées à moins de tol (écart relatif), dans le même milieu.
   Mesure retenue : moyenne des composantes pondérée par leur intensité. */
export function matchMeasured(lines, strong, tol = 1e-3) {
  return lines.map((l) => {
    const ref = l.air != null ? l.air : l.vac, list = l.air != null ? strong.air : strong.vac;
    const comps = list.filter(([a]) => Math.abs(a / 10 - ref) / ref < tol);
    if (!comps.length) return { ...l, meas: null, medium: l.air != null ? "air" : "vac", comps: [] };
    const w = comps.reduce((t, c) => t + c[1], 0), meas = comps.reduce((t, c) => t + (c[0] / 10) * c[1], 0) / w;
    return { ...l, meas, medium: l.air != null ? "air" : "vac", comps, rel: (ref - meas) / meas };
  });
}

/* ===== Phase 3, étape 2 : absorption et émission =====
   Rapport des populations N(n) / N(1) des atomes d'hydrogène NEUTRES à l'équilibre thermique (loi de Boltzmann),
   poids statistiques g_n = 2n². Simplification assumée : l'ionisation (équation de Saha) n'est pas prise en compte. */
export const levelPopulationRatio = (n, T, Z = 1) => (n * n) * Math.exp(-(bohrEnergy(n, Z) - bohrEnergy(1, Z)) / (K_B_EV * T));

/* ===== Phase 3, étape 3 : ions à un seul électron =====
   Masse du noyau en masses d'électron. Hélium 4 : particule α, mα/me = 7294,299 541 71 (CODATA 2022).
   Lithium 7 : masse atomique 7,016 003 4366 u (NIST, Atomic Weights and Isotopic Compositions) moins 3 électrons ;
   l'énergie de liaison des électrons (environ 200 eV, soit 2 × 10⁻⁷ u) est négligée. */
export const NUC_MASS_ME = { 1: MP_ME, 2: 7294.29954171, 3: (7.0160034366 - 3 * ME_U) / ME_U };
