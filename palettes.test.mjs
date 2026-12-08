// Palettes de la scène atomique (étape 2.4) : contraste avec le fond et écarts de couleur, en vision normale
// et dans trois simulations de daltonisme (Machado et al., 2009). Seuils : contraste ≥ 3:1 (WCAG 2.1, 1.4.11,
// éléments graphiques) ; ΔE*ab ≥ 40 entre proton et neutron ; ΔE*ab ≥ 15 entre sous-couches (≥ 20 pour « cvd »).
import { test } from "node:test";
import assert from "node:assert/strict";
import { ATOM_PALETTES, PALETTE_ORDER, ATOM_BG, hexContrast, deltaE, perceivedLab } from "../engines/palettes.js";
import { orbitsFor, shellRadii, SCENE_COLORS } from "../engines/atomScene.js";
const VIS = [undefined, "protan", "deutan", "tritan"];
const pairs = (a) => a.flatMap((x, i) => a.slice(i + 1).map((y) => [x, y]));

test("la palette classique reprend exactement les couleurs historiques", () => {
  const c = ATOM_PALETTES.classic;
  assert.deepEqual([c.p.m, c.n.m, ...c.sub], ["#E85A47", "#8C9AB4", "#E8C778", "#6FD3E8", "#86D79A", "#B98AE0"]);
  assert.deepEqual({ shell: c.shell, ruth: c.ruth, th: c.th }, SCENE_COLORS);
});
test("chaque couleur ressort sur le fond de l'atome (contraste ≥ 3:1)", () => {
  for (const k of PALETTE_ORDER) { const P = ATOM_PALETTES[k];
    for (const c of [P.p.m, P.n.m, ...P.sub, P.shell, P.ruth, P.th]) assert.ok(hexContrast(c, ATOM_BG) >= 3, `${k} ${c} ${hexContrast(c, ATOM_BG).toFixed(2)}`); }
});
test("proton et neutron restent distincts dans toutes les visions simulées", () => {
  for (const k of PALETTE_ORDER) for (const v of VIS) { const d = deltaE(ATOM_PALETTES[k].p.m, ATOM_PALETTES[k].n.m, v); assert.ok(d >= 40, `${k} ${v} ${d.toFixed(1)}`); }
});
test("les quatre sous-couches restent distinctes dans toutes les visions simulées", () => {
  for (const k of PALETTE_ORDER) { const min = k === "cvd" ? 20 : 15;
    for (const v of VIS) for (const [a, b] of pairs(ATOM_PALETTES[k].sub)) { const d = deltaE(a, b, v); assert.ok(d >= min, `${k} ${v} ${a}/${b} ${d.toFixed(1)}`); } }
});
test("palette « cvd » : proton et neutron diffèrent aussi par la clarté (lisibles en niveaux de gris)", () => {
  const P = ATOM_PALETTES.cvd; assert.ok(hexContrast(P.p.m, P.n.m) >= 2);
});
test("simulation : le blanc et le noir ne changent pas ; le rouge et le vert se rapprochent pour un deutéranope", () => {
  for (const v of VIS) { const w = perceivedLab("#FFFFFF", v); assert.ok(Math.abs(w[0] - 100) < 0.5 && Math.hypot(w[1], w[2]) < 2, `${v}`); }
  assert.ok(deltaE("#FF0000", "#00FF00", "deutan") < deltaE("#FF0000", "#00FF00") / 2);
});
test("les orbites prennent les couleurs de la palette choisie", () => {
  const subs = [{ n: 1, l: 0, count: 2 }, { n: 2, l: 0, count: 2 }, { n: 2, l: 1, count: 4 }];
  const P = ATOM_PALETTES.cvd, o = orbitsFor("edu", subs, shellRadii(subs), 8, (l) => P.sub[l], P);
  assert.deepEqual(o.map((x) => x.color), [P.sub[0], P.sub[0], P.sub[1]]);
  assert.ok(orbitsFor("bohr", subs, shellRadii(subs), 8, (l) => P.sub[l], P).every((x) => x.color === P.shell));
});
