/* CHROMATOGRAPHY ENGINE 001 — chromatographie sur couche mince (calcul pur, sans affichage).
   Rapport frontal : Rf = distance parcourue par la tache / distance parcourue par le solvant, toutes deux depuis la ligne de départ.
   Rf mesurés des pigments de feuille, sur silice :
     « a » : cyclohexane, propanone, éthoxyéthane (5:3:2), plaques Polygram SIL G/UV254 — NCBE, université de Reading (D. Madden), tableau 3 ;
     « b » : hexane, propanone, trichlorométhane (3:1:1) — Reiss 1994, cité par Science in School n° 47 (2019), tableau 1 ; les xanthophylles y sont
             données par un intervalle, dessiné comme tel ; la phéophytine n'y figure pas : elle n'est donc pas dessinée.
   Les colorants des stylos (CHR_INK) sont des colorants MODÈLES, inventés pour l'exercice : ce ne sont pas des mesures, et l'écran le dit. */
export const CHR_SOLV = {
  a: { car: [0.93, 0.93], pheo: [0.55, 0.55], cha: [0.47, 0.47], chb: [0.42, 0.42], xan: [0.40, 0.40] },
  b: { car: [0.98, 0.98], cha: [0.59, 0.59], chb: [0.42, 0.42], xan: [0.15, 0.35] },
};
export const CHR_INK = { jaune: 0.86, rouge: 0.58, bleu: 0.31, violet: 0.44 };
export const CHR_PENS = [["jaune", "bleu"], ["rouge", "bleu"], ["jaune", "rouge", "bleu"], ["jaune", "violet"]];   // quatre stylos noirs, mélanges différents
export const CHR_IDS = ["plate", "ink", "leaf", "split"];
export const CHR_SPOT = 3;          // diamètre d'une tache (mm) : choix du modèle
export const CHR_FRONT = 60;        // trajet du solvant (mm)

export const rf = (spot, front) => (front > 0 && spot >= 0 && spot <= front ? spot / front : null);
// taches d'un mélange de pigments après un trajet « front » (mm) : [{ k, lo, hi }] distances en mm depuis la ligne de départ
export const chrSpots = (solv, front) => Object.entries(CHR_SOLV[solv]).map(([k, [lo, hi]]) => ({ k, lo: lo * front, hi: hi * front }));
export const chrInk = (pen, front) => CHR_PENS[pen].map((k) => ({ k, lo: CHR_INK[k] * front, hi: CHR_INK[k] * front }));
// espace vide entre deux taches (mm) ; négatif ou nul = elles se touchent ou se recouvrent
export function chrGap(p, q, size = CHR_SPOT) { const [u, v] = p.lo <= q.lo ? [p, q] : [q, p]; return v.lo - u.hi - size; }
/* Mission « Préparer » : trois choix ; renvoie ce qui rate, dans l'ordre où on le verrait. Vide = plaque réussie. */
export const CHR_SETUP = { line: ["ink", "pencil"], level: ["above", "below"], lid: ["open", "closed"] };
export function chrPlate(s) { const e = []; if (s.level === "above") e.push("level"); if (s.line === "ink") e.push("line"); if (s.lid === "open") e.push("lid"); return e; }
/* Mission « Séparer deux pigments » : chlorophylle b et xanthophylles se recouvrent dans le solvant a. Trois changements possibles. */
export const CHR_TRY = { longer: { solv: "a", front: 65, size: CHR_SPOT }, more: { solv: "a", front: CHR_FRONT, size: CHR_SPOT * 2 }, solvent: { solv: "b", front: CHR_FRONT, size: CHR_SPOT } };
export function chrTry(k) { const t = CHR_TRY[k] || { solv: "a", front: CHR_FRONT, size: CHR_SPOT }, sp = chrSpots(t.solv, t.front), f = (id) => sp.find((x) => x.k === id); const gap = chrGap(f("chb"), f("xan"), t.size); return { ...t, spots: sp, gap, ok: gap > 0 }; }
/* Mission « Feuille » : l'élève lit deux distances (au millimètre), calcule Rf, puis nomme le pigment. Tolérance : un demi-millimètre de lecture sur la tache, plus l'arrondi à deux décimales. */
export const CHR_ASK = ["car", "pheo", "cha"];
export const chrRead = (k, front = CHR_FRONT) => Math.round(CHR_SOLV.a[k][0] * front);
export function chrCheckRf(k, val, front = CHR_FRONT) {
  if (!Number.isFinite(val)) return "none"; const d = chrRead(k, front);
  if (Math.abs(val - d / front) <= 1 / front + 0.005 + 1e-9) return "ok";
  if (Math.abs(val - front / d) <= 0.03) return "inverse"; if (val > 1) return "gt1"; return "no";
}
// pigment du tableau dont le Rf est le plus proche d'une mesure
export function chrNearest(val, solv = "a") { return Object.entries(CHR_SOLV[solv]).map(([k, [lo, hi]]) => [k, val < lo ? lo - val : val > hi ? val - hi : 0]).sort((x, y) => x[1] - y[1])[0][0]; }
export const CHR_KEY = "cq:chr";
export const chrLoad = (raw) => { const d = raw && Array.isArray(raw.done) ? raw.done : []; return CHR_IDS.filter((id) => d.includes(id)); };
