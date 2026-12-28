/* CRYSTAL ENGINE 001 — réseaux cristallins construits à partir de vraies coordonnées (calcul pur, sans affichage).
   Une structure = maille (paramètre a, cubique ici) + motif en coordonnées fractionnaires. Les positions affichées en 3D
   sont calculées ici, jamais dessinées à la main. */
export const NA = 6.02214076e23;
const FCC = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
// type sel gemme (NaCl, groupe d'espace Fm-3m) : anions en réseau cubique à faces centrées, cations décalés de a/2
export const ROCKSALT = { id: "rocksalt", system: "cubic", lattice: "cF", group: "Fm-3m (225)",
  basis: [...FCC.map((p) => ({ sp: "an", f: p })), ...FCC.map((p) => ({ sp: "cat", f: [(p[0] + 0.5) % 1, p[1], p[2]] }))] };
const eps = 1e-9, on = (x, v) => Math.abs(x - v) < eps;
// part d'un site appartenant à la maille [0,1]³ : 1 à l'intérieur, 1/2 sur une face, 1/4 sur une arête, 1/8 à un sommet
export function siteShare(f) { let k = 0; for (const x of f) if (on(x, 0) || on(x, 1)) k++; return 1 / (1 << k); }
export function siteKind(f) { const k = f.filter((x) => on(x, 0) || on(x, 1)).length; return ["interior", "face", "edge", "corner"][k]; }
/* Sites d'un bloc de n × n × n mailles (bornes comprises, pour montrer des faces complètes). Chaque site : espèce, coordonnées fractionnaires
   (en unités de maille), position cartésienne (même unité que a), et, pour n = 1, sa part dans la maille. */
export function crystalSites(st, a, n) {
  const out = [], seen = new Set();
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) for (const b of st.basis) {
    const f = [b.f[0] + i, b.f[1] + j, b.f[2] + k]; if (f.some((x) => x > n + eps)) continue;
    const key = b.sp + f.map((x) => Math.round(x * 1000)).join(","); if (seen.has(key)) continue; seen.add(key);
    out.push({ sp: b.sp, f, p: f.map((x) => x * a), share: n === 1 ? siteShare(f) : null, kind: n === 1 ? siteKind(f) : null }); }
  return out;
}
// contenu d'une maille : somme des parts, par espèce (doit donner 4 et 4 pour le sel gemme)
export function cellContent(sites) { const c = {}; for (const s of sites) c[s.sp] = (c[s.sp] || 0) + s.share; return c; }
// masse volumique ρ = Z·M / (N_A·a³), a en pm → g/cm³
export const crystalDensity = (Z, M, aPm) => (Z * M) / (NA * Math.pow(aPm * 1e-10, 3));
const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
// plus proches voisins d'un site (d'une autre espèce si other) : indices et distance
export function neighbours(sites, i, other) {
  let best = Infinity; const p = sites[i].p;
  sites.forEach((s, j) => { if (j === i || (other && s.sp === sites[i].sp)) return; const d = d2(p, s.p); if (d < best - 1e-9) best = d; });
  return { d: Math.sqrt(best), ids: sites.map((s, j) => j).filter((j) => j !== i && (!other || sites[j].sp !== sites[i].sp) && Math.abs(d2(p, sites[j].p) - best) < 1e-6) };
}
// site le plus proche du centre du bloc (pour montrer une coordinence complète)
export function centralSite(sites, sp, c) { let b = -1, bd = Infinity; sites.forEach((s, j) => { if (sp && s.sp !== sp) return; const d = d2(s.p, c); if (d < bd) { bd = d; b = j; } }); return b; }

/* ---------- Mailles quelconques (CRYSTAL ENGINE 002) : cubique, hexagonale, trigonale ----------
   Une structure = paramètres de maille (a, c en pm ; γ) + motif en coordonnées fractionnaires ; les positions viennent des articles cités.
   Aucune position n'est ajustée à la main : les tests vérifient les distances (liaisons) qui en découlent. */
const FCC4 = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
// diamant : Fd-3m (227), C en 8a ; a = 356,672 pm à 20 °C (Straumanis et Aka, J. Am. Chem. Soc. 73, 5643, 1951 ; AMCSD 0014082)
export const DIAMOND = { id: "diamond", system: "cubic", group: "Fd-3m (227)", cell: { a: 356.672, c: 356.672, hex: false }, el: { C: 12.011 },
  basis: [...FCC4.map((f) => ({ sp: "C", f })), ...FCC4.map((f) => ({ sp: "C", f: f.map((x) => x + 0.25) }))] };
// graphite hexagonal : P6₃/mmc (194), C en 2b et 2c ; a = 246,4 pm, c = 671,1 pm (Trucano et Chen, Nature 258, 136, 1975)
export const GRAPHITE = { id: "graphite", system: "hexagonal", group: "P6₃/mmc (194)", cell: { a: 246.4, c: 671.1, hex: true }, el: { C: 12.011 },
  basis: [[0, 0, 0.25], [1 / 3, 2 / 3, 0.25], [0, 0, 0.75], [2 / 3, 1 / 3, 0.75]].map((f) => ({ sp: "C", f })) };
// quartz α : P3₂21 (154) ; a = 491,60 pm, c = 540,54 pm ; Si (x, 0, 0) x = 0,4697 ; O (0,4135 ; 0,2669 ; 0,1191)
// (Levien, Prewitt et Weidner, American Mineralogist 65, 920, 1980, mesure à 1 atm). L'origine de l'article diffère de celle des Tables internationales
// (AMCSD : décalage d'origine 0 0 2/3) : on ajoute 2/3 à z pour utiliser les opérations de symétrie standard.
const P3221 = [(p) => [p[0], p[1], p[2]], (p) => [-p[1], p[0] - p[1], p[2] + 2 / 3], (p) => [-p[0] + p[1], -p[0], p[2] + 1 / 3],
  (p) => [p[1], p[0], -p[2]], (p) => [p[0] - p[1], -p[1], -p[2] + 1 / 3], (p) => [-p[0], -p[0] + p[1], -p[2] + 2 / 3]];
const wrap = (f) => f.map((x) => { const y = x - Math.floor(x + 1e-9); return Math.abs(y - 1) < 1e-9 ? 0 : y; });
export function orbit(ops, p) { const out = [], seen = new Set(); for (const op of ops) { const f = wrap(op(p)), k = f.map((x) => Math.round(x * 1e5)).join(","); if (!seen.has(k)) { seen.add(k); out.push(f); } } return out; }
export const QUARTZ = { id: "quartz", system: "trigonal", group: "P3₂21 (154)", cell: { a: 491.60, c: 540.54, hex: true }, el: { Si: 28.085, O: 15.999 },
  basis: [...orbit(P3221, [0.4697, 0, 2 / 3]).map((f) => ({ sp: "Si", f })), ...orbit(P3221, [0.4135, 0.2669, 0.1191 + 2 / 3]).map((f) => ({ sp: "O", f }))] };
// fractionnaire → cartésien (pm) ; maille hexagonale : a1 = a(1, 0, 0), a2 = a(−1/2, √3/2, 0), a3 = c(0, 0, 1)
export function toCart(f, cell) { return cell.hex ? [cell.a * (f[0] - f[1] / 2), cell.a * (f[1] * Math.sqrt(3) / 2), cell.c * f[2]] : [cell.a * f[0], cell.a * f[1], cell.a * f[2]]; }
export const cellVolume = (cell) => (cell.hex ? cell.a * cell.a * Math.sqrt(3) / 2 * cell.c : cell.a ** 3);   // pm³
// sites d'un bloc nx × ny × nz (bornes comprises : faces complètes) ; seulement les sites dans le bloc
export function blockSites(st, n) {
  const N = Array.isArray(n) ? n : [n, n, n], out = [], seen = new Set();
  for (let i = 0; i <= N[0]; i++) for (let j = 0; j <= N[1]; j++) for (let k = 0; k <= N[2]; k++) for (const b of st.basis) {
    const f = [b.f[0] + i, b.f[1] + j, b.f[2] + k]; if (f.some((x, q) => x > N[q] + eps)) continue;
    const key = b.sp + f.map((x) => Math.round(x * 1000)).join(","); if (seen.has(key)) continue; seen.add(key);
    out.push({ sp: b.sp, f, p: toCart(f, st.cell) }); }
  return out;
}
// contenu d'une maille (motif) et masse volumique calculée ρ = Σ M / (N_A · V)
export function cellFormula(st) { const c = {}; for (const b of st.basis) c[b.sp] = (c[b.sp] || 0) + 1; return c; }
export function structDensity(st) { const c = cellFormula(st); let m = 0; for (const s in c) m += c[s] * st.el[s]; return m / (NA * cellVolume(st.cell) * 1e-30); }
// paires de sites à une distance ≤ dmax (pm), éventuellement limitées à deux espèces
export function bondPairs(sites, dmax, spA, spB) { const out = [];
  for (let i = 0; i < sites.length; i++) for (let j = i + 1; j < sites.length; j++) { const a = sites[i], b = sites[j];
    if (spA && !((a.sp === spA && b.sp === spB) || (a.sp === spB && b.sp === spA))) continue;
    if (d2(a.p, b.p) <= dmax * dmax) out.push([i, j]); }
  return out; }
// distance au plus proche voisin, calculée dans un bloc 3 × 3 × 3 autour de la maille centrale (cristal « complet » pour le site testé)
export function nearestDistance(st, spA, spB) { const s = blockSites(st, 3); let best = Infinity;
  s.forEach((a) => { if (a.sp !== spA || a.f.some((x) => x < 1 || x >= 2)) return; s.forEach((b) => { if (b === a || (spB && b.sp !== spB)) return; const d = d2(a.p, b.p); if (d > 1e-6 && d < best) best = d; }); });
  return Math.sqrt(best); }
// coordinence d'un site intérieur : nombre de voisins à moins de (1 + tol) × la plus courte distance
export function coordination(st, spA, spB, tol = 0.05) { const s = blockSites(st, 3), d = nearestDistance(st, spA, spB); const a = s.find((x) => x.sp === spA && x.f.every((y) => y >= 1 && y < 2));
  return s.filter((b) => b !== a && (!spB || b.sp === spB) && Math.sqrt(d2(a.p, b.p)) <= d * (1 + tol)).length; }

// sel gemme au format générique (CRYSTAL ENGINE 002) : Fm-3m, Cl⁻ aux sommets et centres des faces, Na⁺ aux milieux des arêtes et au centre ;
// a = 564 pm (Handbook of Mineralogy, fiche Halite ; Deer, Howie et Zussman 2013) ; masses molaires IUPAC abrégées
export const NACL = { id: "nacl", system: "cubic", group: "Fm-3m (225)", cell: { a: 564.0, c: 564.0, hex: false }, el: { Na: 22.990, Cl: 35.45 },
  basis: [...FCC4.map((f) => ({ sp: "Cl", f })), ...[[0.5, 0, 0], [0, 0.5, 0], [0, 0, 0.5], [0.5, 0.5, 0.5]].map((f) => ({ sp: "Na", f }))] };
// les 27 positions d'une maille cubique à faces centrées « double » (grille 0, ½, 1) et leur classe
export const CUBE_CLASSES = ["corner", "edge", "face", "center"];
export function cubeGrid() { const out = []; for (const x of [0, 0.5, 1]) for (const y of [0, 0.5, 1]) for (const z of [0, 0.5, 1]) { const h = [x, y, z].filter((v) => v === 0.5).length; out.push({ f: [x, y, z], cls: CUBE_CLASSES[h] }); } return out; }
/* Vérifie une répartition d'ions sur les 4 classes de positions (sommets, milieux des arêtes, centres des faces, centre).
   Critère physique, pas une réponse apprise : chaque position occupée, et deux plus proches voisins (distance a/2) jamais de la même espèce.
   Renvoie { ok:true } ou { ok:false, why:"empty", cls } | { ok:false, why:"same", sp, a, b }. */
export function checkCubeAssign(assign) {
  for (const c of CUBE_CLASSES) if (!assign || !assign[c]) return { ok: false, why: "empty", cls: c };
  const g = cubeGrid();
  for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const d = g[i].f.map((v, k) => Math.abs(v - g[j].f[k])); if (d.filter((v) => v === 0.5).length === 1 && d.filter((v) => v === 0).length === 2) {
    const a = assign[g[i].cls], b = assign[g[j].cls]; if (a === b) return { ok: false, why: "same", sp: a, a: g[i].cls, b: g[j].cls }; } }
  return { ok: true };
}
// nombre de sites visibles d'une espèce dans une maille (bornes comprises), pour reconnaître l'erreur « j'ai compté tout ce que je vois »
export function visibleCount(st, sp) { return blockSites(st, 1).filter((s) => s.sp === sp).length; }

// ---------- Métaux (19 décembre 2026) ----------
// fer α : cubique centré, Im-3m (229), a = 286,65 pm à 298 K (Wyckoff, Crystal Structures 1, 1963 ; AMCSD 0011214)
export const FE_ALPHA = { id: "fe", system: "cubic", group: "Im-3m (229)", cell: { a: 286.65, c: 286.65, hex: false }, el: { Fe: 55.845 }, metal: true,
  basis: [[0, 0, 0], [0.5, 0.5, 0.5]].map((f) => ({ sp: "Fe", f })) };
// cuivre : cubique à faces centrées, Fm-3m (225), a = 361,50 pm à 291 K (Owen et Yates, Philosophical Magazine 15, 472, 1933 ; ICSD 52256)
export const CU = { id: "cu", system: "cubic", group: "Fm-3m (225)", cell: { a: 361.50, c: 361.50, hex: false }, el: { Cu: 63.546 }, metal: true,
  basis: FCC4.map((f) => ({ sp: "Cu", f })) };
// magnésium : hexagonal compact, P6₃/mmc (194), Mg en 2c ; a = 320,94 pm, c = 521,05 pm (Straumanis, Journal of Applied Physics 20, 726, 1949)
export const MG = { id: "mg", system: "hexagonal", group: "P6₃/mmc (194)", cell: { a: 320.94, c: 521.05, hex: true }, el: { Mg: 24.305 }, metal: true,
  basis: [[1 / 3, 2 / 3, 0.25], [2 / 3, 1 / 3, 0.75]].map((f) => ({ sp: "Mg", f })) };
// compacité d'un métal pur : volume des sphères (rayon = moitié de la plus courte distance) / volume de la maille
export function packingFraction(st) { const sp = st.basis[0].sp, r = nearestDistance(st, sp, sp) / 2, Z = st.basis.length; return (Z * (4 / 3) * Math.PI * r ** 3) / cellVolume(st.cell); }

// ---------- CRYSTAL ENGINE 003 : autres cristaux ioniques ----------
// chlorure de césium : Pm-3m (221), Cl en 1a (0,0,0), Cs en 1b (½,½,½). a = 412,3 pm (valeur la plus citée ; une autre source donne 411,9 pm).
// Article de référence de la mesure à 298 K : Ganesan et Girirajan, Pramana – J. Phys. 27, 469 (1986), non consulté directement → valeur signalée comme à confirmer.
// Avec 412,3 pm, la masse volumique calculée (3,989 g/cm³) correspond à la valeur mesurée tabulée (3,988 g/cm³, CRC Handbook).
export const CSCL = { id: "cscl", system: "cubic", group: "Pm-3m (221)", cell: { a: 412.3, c: 412.3, hex: false }, el: { Cs: 132.905, Cl: 35.45 }, ionic: true, verify: true,
  basis: [{ sp: "Cl", f: [0, 0, 0] }, { sp: "Cs", f: [0.5, 0.5, 0.5] }] };
// blende (sphalérite) ZnS synthétique : F-43m (216), Zn en 4a, S en 4c (¼,¼,¼) ; a = 540,93 pm (Skinner, American Mineralogist 46, 1399, 1961 ; AMCSD 0000110)
export const ZNS = { id: "zns", system: "cubic", group: "F-43m (216)", cell: { a: 540.93, c: 540.93, hex: false }, el: { Zn: 65.38, S: 32.06 }, ionic: true,
  basis: [...FCC4.map((f) => ({ sp: "Zn", f })), ...FCC4.map((f) => ({ sp: "S", f: f.map((x) => x + 0.25) }))] };
// fluorine CaF₂ : Fm-3m (225), Ca en 4a, F en 8c (¼,¼,¼ et ¾,¾,¾) ; a = 546,32 pm (Schreyer et al., Journal of Applied Crystallography 47, 659, 2014 ; COD 2300449)
export const CAF2 = { id: "caf2", system: "cubic", group: "Fm-3m (225)", cell: { a: 546.32, c: 546.32, hex: false }, el: { Ca: 40.078, F: 18.998 }, ionic: true,
  basis: [...FCC4.map((f) => ({ sp: "Ca", f })), ...FCC4.map((f) => ({ sp: "F", f: f.map((x) => x + 0.25) })), ...FCC4.map((f) => ({ sp: "F", f: wrap(f.map((x) => x + 0.75)) }))] };   // ramenées dans la maille [0, 1[
// rayons ioniques effectifs de Shannon (Acta Cryst. A32, 751, 1976), en pm, pour l'affichage « sphères en contact » et la règle des rayons
// Cs⁺ (coordinence 8) 174 ; Na⁺ (6) 102 ; Cl⁻ (6) 181 ; Zn²⁺ (4) 60 ; S²⁻ (6) 184 ; Ca²⁺ (8) 112 ; F⁻ 133 (valeur de référence, coordinence 6)
export const RION = { Cs: 174, Na: 102, Cl: 181, Zn: 60, S: 184, Ca: 112, F: 133 };
