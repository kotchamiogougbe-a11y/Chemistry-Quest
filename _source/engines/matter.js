/* MATTER EXPLORER 001 — graphe de la matière : calcul pur, sans affichage.
   Un graphe = { nodes: [{ id, kind, name, formula?, density?, … }], edges: [{ from, rel, to, … }], sources: [{ id, ref }] }.
   Relations : "contains" (objet → constituant), "member" (famille ou série → minéral), "unit" (minéral → unité structurale).
   Les éléments chimiques ne sont pas des nœuds recopiés dans chaque minéral : ils se lisent dans la formule (une seule définition par élément).
   Rien n'est inventé ici : une grandeur n'est calculée que si la formule est fixe et la masse volumique documentée ; sinon la fonction dit pourquoi elle s'abstient. */

export const MATTER_RELS = ["contains", "member", "unit"];
export const MATTER_KINDS = ["rock", "object", "family", "series", "mineral", "unit", "ion"];

export function matterIndex(g) {
  const byId = new Map(g.nodes.map((n) => [n.id, n])), out = new Map(), inn = new Map();
  for (const n of g.nodes) { out.set(n.id, []); inn.set(n.id, []); }
  for (const e of g.edges) { if (out.has(e.from)) out.get(e.from).push(e); if (inn.has(e.to)) inn.get(e.to).push(e); }
  return { byId, out, in: inn };
}

// contrôle du graphe : identifiants uniques, arêtes cohérentes, noms dans les trois langues, sources existantes, proportions ≤ 100 %
export function validateMatter(g) {
  const errs = [], ids = new Set(), src = new Set((g.sources || []).map((s) => s.id));
  for (const n of g.nodes) {
    if (ids.has(n.id)) errs.push("identifiant en double : " + n.id); ids.add(n.id);
    if (!MATTER_KINDS.includes(n.kind)) errs.push(n.id + " : genre inconnu " + n.kind);
    for (const l of ["fr", "en", "ar"]) if (!n.name || !n.name[l]) errs.push(n.id + " : nom manquant (" + l + ")");
    if (!n.sources || !n.sources.length) errs.push(n.id + " : aucune source"); else for (const s of n.sources) if (!src.has(s)) errs.push(n.id + " : source inconnue " + s);
    if (n.density && !(n.density.length === 2 && n.density[0] > 0 && n.density[0] <= n.density[1])) errs.push(n.id + " : masse volumique mal formée");
    if (n.formula && !formulaElements(n.formula).length) errs.push(n.id + " : formule illisible");
  }
  const seen = new Set(), vol = new Map();
  for (const e of g.edges) {
    if (!ids.has(e.from) || !ids.has(e.to)) errs.push("arête vers un nœud absent : " + e.from + " → " + e.to);
    if (!MATTER_RELS.includes(e.rel)) errs.push("relation inconnue : " + e.rel);
    const k = e.from + ">" + e.rel + ">" + e.to; if (seen.has(k)) errs.push("arête en double : " + k); seen.add(k);
    if (typeof e.vol === "number") { if (!(e.vol > 0 && e.vol <= 100)) errs.push("proportion hors limites : " + k); vol.set(e.from, (vol.get(e.from) || 0) + e.vol); if (!e.source || !src.has(e.source)) errs.push("proportion sans source : " + k); }
  }
  for (const [id, v] of vol) if (v > 100 + 1e-9) errs.push(id + " : proportions > 100 %");
  return errs;
}

// navigation descendante, ascendante et latérale
export const matterDown = (ix, id, rel) => (ix.out.get(id) || []).filter((e) => !rel || e.rel === rel);
export const matterUp = (ix, id) => (ix.in.get(id) || []).map((e) => e.from);
export function matterSiblings(ix, id, parent) { return matterDown(ix, parent).map((e) => e.to).filter((x) => x !== id); }

// feuilles minérales sous un nœud (un minéral à formule propre), en traversant familles et séries
export function matterMinerals(ix, id) {
  const outS = new Set(), walk = (x) => { const n = ix.byId.get(x); if (!n) return; if (n.kind === "mineral") outS.add(x); for (const e of ix.out.get(x) || []) if (e.rel !== "unit") walk(e.to); };
  walk(id); return [...outS];
}

/* Formules : « KAlSi3O8 », « Ca5(PO4)3F », et formules à composition variable « K(Mg,Fe)3AlSi3O10(OH)2 » (virgule = l'un ou l'autre). */
export const formulaElements = (f) => [...new Set(String(f).match(/[A-Z][a-z]?/g) || [])];
export const formulaIsFixed = (f) => !String(f).includes(",");
// nombres d'atomes par élément ; null si la composition est variable
export function formulaCounts(f) {
  if (!formulaIsFixed(f)) return null;
  const s = String(f); let i = 0;
  const num = () => { let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++; const v = j > i ? +s.slice(i, j) : 1; i = j; return v; };
  const group = () => { const c = {}; while (i < s.length && s[i] !== ")") {
      if (s[i] === "(") { i++; const g = group(); if (s[i] !== ")") return null; i++; const k = num(); for (const x in g) c[x] = (c[x] || 0) + g[x] * k; }
      else { const m = /^[A-Z][a-z]?/.exec(s.slice(i)); if (!m) return null; i += m[0].length; const k = num(); c[m[0]] = (c[m[0]] || 0) + k; } }
    return c; };
  const c = group(); return c && i === s.length ? c : null;
}
// masse molaire (g/mol) d'une formule fixe ; mass(symbole) fournit la masse atomique. null si formule variable ou masse inconnue
export function formulaMass(f, mass) {
  const c = formulaCounts(f); if (!c) return null; let M = 0;
  for (const x in c) { const m = mass(x); if (!(m > 0)) return null; M += m * c[x]; } return M;
}

// navigation transversale : où retrouve-t-on cet élément ? (tous les minéraux du graphe dont la formule le contient)
export function matterOccurrences(g, sym) { return g.nodes.filter((n) => (n.kind === "mineral" || n.kind === "series") && n.formula && formulaElements(n.formula).includes(sym)).map((n) => n.id); }
// éléments d'un nœud : ceux de sa formule, ou la réunion de ceux de ses minéraux
export function matterElements(ix, id) {
  const n = ix.byId.get(id); if (n && n.formula) return formulaElements(n.formula);
  const s = new Set(); for (const m of matterMinerals(ix, id)) for (const x of formulaElements(ix.byId.get(m).formula || "")) s.add(x); return [...s];
}

/* Analyse quantitative d'un échantillon de volume V (cm³), à partir des proportions en volume documentées.
   Pour chaque constituant : volume ; masse [min, max] si la masse volumique est documentée ; quantité de matière [min, max] et masses d'éléments
   seulement si la formule est fixe. why : "variable" (composition variable), "nodensity", ou null. */
export function matterQuantify(g, rockId, V, mass) {
  const ix = matterIndex(g), rows = [];
  for (const e of matterDown(ix, rockId, "contains")) {
    if (typeof e.vol !== "number") continue;
    const n = ix.byId.get(e.to), vol = V * e.vol / 100, r = { id: e.to, volPct: e.vol, vol, mass: null, n: null, M: null, elements: null, why: null };
    if (n.density) r.mass = [vol * n.density[0], vol * n.density[1]]; else r.why = "nodensity";
    const M = n.formula ? formulaMass(n.formula, mass) : null;
    if (r.mass && M) { r.M = M; r.n = [r.mass[0] / M, r.mass[1] / M]; const c = formulaCounts(n.formula); r.elements = Object.keys(c).map((x) => ({ sym: x, per: c[x], n: [r.n[0] * c[x], r.n[1] * c[x]], mass: [r.n[0] * c[x] * mass(x), r.n[1] * c[x] * mass(x)] })); }
    else if (r.mass) r.why = "variable";
    rows.push(r);
  }
  const listed = rows.reduce((a, r) => a + r.volPct, 0);
  return { rows, listedPct: listed, restPct: Math.max(0, 100 - listed) };
}

/* Échantillon illustré : découpage du rectangle w × h en grains (cellules de Voronoï autour de germes tirés de façon reproductible),
   puis attribution des grains pour approcher au mieux les proportions en surface. C'est une illustration, pas une lame mince mesurée. */
export function matterRng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clipHalf = (poly, px, py, nx, ny) => {   // garde le côté (x-px)·nx + (y-py)·ny ≤ 0
  const out = [], d = (p) => (p[0] - px) * nx + (p[1] - py) * ny;
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = d(a), db = d(b);
    if (da <= 0) out.push(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  return out; };
export const polyArea = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
export function matterGrains(w, h, cols, rows, seed, parts) {
  const rnd = matterRng(seed), pts = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pts.push([(c + 0.15 + 0.7 * rnd()) * w / cols, (r + 0.15 + 0.7 * rnd()) * h / rows]);
  const cells = pts.map((p, i) => { let poly = [[0, 0], [w, 0], [w, h], [0, h]];
    for (let j = 0; j < pts.length && poly.length; j++) { if (j === i) continue; const q = pts[j]; poly = clipHalf(poly, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, q[0] - p[0], q[1] - p[1]); }
    return { i, c: p, poly, area: polyArea(poly), kind: null }; });
  // attribution : du plus grand grain au plus petit, au constituant le plus en retard sur sa cible
  const total = w * h, sum = parts.reduce((a, p) => a + p.share, 0), got = parts.map(() => 0);
  for (const cell of [...cells].sort((a, b) => b.area - a.area)) { let best = 0, bd = -Infinity;
    parts.forEach((p, k) => { const d = p.share / sum * total - got[k]; if (d > bd) { bd = d; best = k; } }); cell.kind = parts[best].id; got[best] += cell.area; }
  return cells;
}
export function grainShares(cells) { const t = cells.reduce((a, c) => a + c.area, 0), m = {}; for (const c of cells) m[c.kind] = (m[c.kind] || 0) + c.area / t; return m; }
// chemin le plus court de la racine à un nœud (pour ouvrir directement un minéral depuis la recherche ou un lien) ; passe par « via » quand l'arête le précise
export function matterPath(g, id) {
  const ix = matterIndex(g), prev = new Map([[g.root, null]]), q = [g.root];
  while (q.length) { const x = q.shift(); if (x === id) break; for (const e of ix.out.get(x) || []) { if (prev.has(e.to)) continue; prev.set(e.to, x); q.push(e.to); } }
  if (!prev.has(id)) return null; const p = []; for (let x = id; x; x = prev.get(x)) p.unshift(x);
  if (p.length === 2) { const e = (ix.out.get(p[0]) || []).find((y) => y.to === p[1]); if (e && e.via) p.splice(1, 0, e.via); }
  return p;
}
