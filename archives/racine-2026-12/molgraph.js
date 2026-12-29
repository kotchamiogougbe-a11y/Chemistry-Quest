/* MOLECULAR ENGINE 001 — espace de travail à plusieurs espèces : calcul pur sur le graphe { atoms, bonds }.
   Une « espèce » de l'espace de travail = un ensemble d'atomes reliés entre eux (composante connexe).
   Rien n'est fusionné ni transformé automatiquement : mettre deux espèces côte à côte n'est pas une réaction. */

export const MOL_MAX_ATOMS = 400;   // protection de l'appareil (affichage et calculs) — limite technique documentée, pas scientifique

// espèces = composantes connexes, chacune donnée par la liste triée de ses atomes ; ordre : plus petit indice d'abord
export function molComponents(m) {
  const n = m.atoms.length, p = Array.from({ length: n }, (_, i) => i);
  const f = (i) => { while (p[i] !== i) { p[i] = p[p[i]]; i = p[i]; } return i; };
  for (const b of m.bonds) { if (b.a < n && b.b < n) { const x = f(b.a), y = f(b.b); if (x !== y) p[Math.max(x, y)] = Math.min(x, y); } }
  const g = new Map(); for (let i = 0; i < n; i++) { const r = f(i); if (!g.has(r)) g.set(r, []); g.get(r).push(i); }
  return [...g.values()].sort((a, b) => a[0] - b[0]);
}
export const molComponentOf = (comps, i) => { const k = comps.findIndex((c) => c.includes(i)); return k < 0 ? 0 : k; };

// sous-molécule (atomes renumérotés), en gardant le mode « atomes libres »
export function molSub(m, idx) {
  const map = new Map(idx.map((i, k) => [i, k]));
  const out = { atoms: idx.map((i) => ({ ...m.atoms[i] })), bonds: m.bonds.filter((b) => map.has(b.a) && map.has(b.b)).map((b) => ({ ...b, a: map.get(b.a), b: map.get(b.b) })) };
  if (m.free) out.free = true;
  return out;
}

// retire des atomes (et leurs liaisons), renumérote le reste
export function molRemove(m, idx) {
  const drop = new Set(idx), keep = m.atoms.map((_, i) => i).filter((i) => !drop.has(i)), map = new Map(keep.map((i, k) => [i, k]));
  const out = { ...m, atoms: keep.map((i) => ({ ...m.atoms[i] })), bonds: m.bonds.filter((b) => map.has(b.a) && map.has(b.b)).map((b) => ({ ...b, a: map.get(b.a), b: map.get(b.b) })) };
  return out;
}

export function molBox(m) {
  if (!m.atoms.length) return { x0: 0, y0: 0, x1: 0, y1: 0, w: 0, h: 0 };
  const xs = m.atoms.map((a) => a.x), ys = m.atoms.map((a) => a.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

/* Ajoute `count` exemplaires de `add` à l'espace `m`, sans rien modifier de ce qui existe.
   Les copies sont posées à droite de l'existant, en rangées de `perRow`. Renvoie { m, added: [indices des atomes ajoutés], refused }.
   Si la limite d'atomes serait dépassée, n'ajoute que ce qui tient et l'indique (refused = exemplaires non ajoutés). */
export function molMerge(m, add, count = 1, opts = {}) {
  const gap = opts.gap ?? 1.6, perRow = opts.perRow ?? 4, max = opts.max ?? MOL_MAX_ATOMS;
  const out = { ...m, atoms: m.atoms.map((a) => ({ ...a })), bonds: m.bonds.map((b) => ({ ...b })) }, added = [];
  const A = molBox(add), B = molBox(m), x0 = m.atoms.length ? B.x1 + gap : 0, y0 = m.atoms.length ? B.y0 : 0;
  let k = 0;
  for (; k < count; k++) {
    if (out.atoms.length + add.atoms.length > max) break;
    const col = k % perRow, row = Math.floor(k / perRow), dx = x0 + col * (A.w + gap) - A.x0, dy = y0 + row * (A.h + gap) - A.y0, base = out.atoms.length;
    for (const a of add.atoms) { out.atoms.push({ ...a, x: a.x + dx, y: a.y + dy }); added.push(out.atoms.length - 1); }
    for (const b of add.bonds) out.bonds.push({ ...b, a: b.a + base, b: b.b + base });
  }
  return { m: out, added, refused: count - k };
}

// duplique l'espèce formée par les atomes idx (une copie posée à côté de l'ensemble)
export const molDuplicate = (m, idx, count = 1, opts) => molMerge(m, molSub(m, idx), count, opts);

/* inventaire des espèces : regroupe les espèces identiques (même clé), dans l'ordre d'apparition.
   key(sub) est fourni par l'application (par exemple sa clé de structure) ; renvoie [{ key, comps:[[…]], sub }] */
export function molInventory(m, key) {
  const groups = new Map();
  for (const c of molComponents(m)) { const s = molSub(m, c), k = key(s); if (!groups.has(k)) groups.set(k, { key: k, comps: [], sub: s }); groups.get(k).comps.push(c); }
  return [...groups.values()];
}
