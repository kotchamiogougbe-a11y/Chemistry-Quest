/* Caméra indépendante d'un espace SVG (carte, et plus tard molécules, cristaux…) : calcul pur, sans affichage.
   Le zoom ne change que la portion visible du dessin (viewBox), jamais la taille des textes et boutons de l'interface.
   Une caméra c = { x, y, w, h } en unités du dessin. Limites lim = { bounds: {x,y,w,h}, minW, maxW }.
   Hypothèse de rendu : preserveAspectRatio="xMidYMid meet" (valeur par défaut du SVG). */

export const camOf = (vb) => ({ x: vb[0], y: vb[1], w: vb[2], h: vb[3] });
export const camVB = (c) => [c.x, c.y, c.w, c.h].map((v) => +v.toFixed(4)).join(" ");

// garde la largeur entre minW et maxW (rapport largeur/hauteur conservé) et le centre de la vue à l'intérieur des bornes
export function camClamp(c, lim) {
  const r = c.h / c.w, w = Math.min(lim.maxW, Math.max(lim.minW, c.w)), h = w * r, B = lim.bounds;
  let cx = c.x + c.w / 2, cy = c.y + c.h / 2;
  cx = Math.min(B.x + B.w, Math.max(B.x, cx)); cy = Math.min(B.y + B.h, Math.max(B.y, cy));
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

// zoom d'un facteur f (> 1 : on s'approche) autour du point (px, py) du dessin, qui reste immobile à l'écran
export function camZoom(c, f, px, py, lim) {
  if (!(f > 0)) return c;
  const n = camClamp({ x: c.x, y: c.y, w: c.w / f, h: c.h / f }, { ...lim, bounds: { x: -1e9, y: -1e9, w: 2e9, h: 2e9 } });
  const k = n.w / c.w;   // facteur réellement appliqué après limitation
  return camClamp({ x: px - (px - c.x) * k, y: py - (py - c.y) * k, w: n.w, h: n.h }, lim);
}

// déplacement de (dx, dy) en unités du dessin
export const camPan = (c, dx, dy, lim) => camClamp({ ...c, x: c.x + dx, y: c.y + dy }, lim);

// conversion écran → dessin : rect = rectangle de l'élément SVG à l'écran, (sx, sy) en pixels relatifs à ce rectangle
export function camScreenToSvg(c, rect, sx, sy) {
  const s = Math.min(rect.width / c.w, rect.height / c.h), ox = (rect.width - c.w * s) / 2, oy = (rect.height - c.h * s) / 2;
  return [c.x + (sx - ox) / s, c.y + (sy - oy) / s];
}
// nombre d'unités du dessin par pixel d'écran
export const camUnitsPerPx = (c, rect) => 1 / Math.min(rect.width / c.w, rect.height / c.h);

// niveau de zoom par rapport à une vue de référence (1 = vue d'origine)
export const camLevel = (c, base) => base.w / c.w;

// boîte englobante d'un tracé SVG fait de commandes absolues M, L, Z (cartes générées) : { x, y, w, h } ou null
export function pathBox(d) {
  const n = String(d).match(/-?\d*\.?\d+(?:e-?\d+)?/g); if (!n || n.length < 2) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) { const x = +n[i], y = +n[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
// caméra qui montre la boîte b avec une marge (pad = fraction de la taille), au rapport hauteur/largeur r de la vue, dans les limites
export function camFit(b, r, lim, pad = 0.35) {
  const w0 = Math.max(b.w, b.h / r) * (1 + 2 * pad), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const c = camClamp({ x: cx - w0 / 2, y: cy - (w0 * r) / 2, w: w0, h: w0 * r }, { ...lim, bounds: { x: -1e9, y: -1e9, w: 2e9, h: 2e9 } });
  return camClamp({ x: cx - c.w / 2, y: cy - c.h / 2, w: c.w, h: c.h }, lim);
}

/* Boîte « principale » d'un pays fait de plusieurs morceaux (M … Z) : le plus grand morceau, plus les morceaux proches
   (îles voisines). Les territoires lointains sont écartés : Hawaï pour les États-Unis, la Guyane pour la France,
   le morceau de la Russie ou des Fidji situé de l'autre côté de la carte. Renvoie { x, y, w, h, cx, cy } ou null. */
export function pathMainBox(d) {
  const parts = String(d).split(/(?=M)/).map((s) => { const n = (s.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number); if (n.length < 6) return null;
    let a = 0; for (let i = 0; i + 3 < n.length; i += 2) a += n[i] * n[i + 3] - n[i + 2] * n[i + 1];
    a += n[n.length - 2] * n[1] - n[0] * n[n.length - 1]; return { b: pathBox(s), a: Math.abs(a) / 2 }; }).filter(Boolean);
  if (!parts.length) return null;
  const M = parts.reduce((p, q) => (q.a > p.a ? q : p)).b, used = new Set();
  let x0 = M.x, y0 = M.y, x1 = M.x + M.w, y1 = M.y + M.h, grew = true;
  // on agrège de proche en proche les morceaux séparés du groupe par un écart faible (archipels), jamais les lointains
  while (grew) { grew = false; const g = 0.12 * Math.max(x1 - x0, y1 - y0) + 2;
    parts.forEach(({ b }, i) => { if (used.has(i)) return; const dx = Math.max(0, b.x - x1, x0 - (b.x + b.w)), dy = Math.max(0, b.y - y1, y0 - (b.y + b.h));
      if (Math.hypot(dx, dy) <= g) { used.add(i); grew = true; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); } }); }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: M.x + M.w / 2, cy: M.y + M.h / 2 };
}
