// Étape 2.5 : images fixes des modèles et transition dessinée.
import { test } from "node:test";
import assert from "node:assert/strict";
import { staticScene, lerpScene } from "../engines/atomScene.js";
const subs26 = [{ n: 1, l: 0, count: 2 }, { n: 2, l: 0, count: 2 }, { n: 2, l: 1, count: 6 }, { n: 3, l: 0, count: 2 }, { n: 3, l: 1, count: 6 }, { n: 3, l: 2, count: 6 }, { n: 4, l: 0, count: 2 }];
const base = { subs: subs26, totalE: 26, Z: 26, protons: 26, neutrons: 30, subColor: (l) => ["#a", "#b", "#c", "#d"][l] };
const M = ["edu", "thomson", "rutherford", "bohr", "sommerfeld", "quantum"];
test("chaque image fixe dessine tous les électrons, et le noyau sauf chez Thomson", () => {
  for (const m of M) { const s = staticScene(m, base); assert.equal(s.electrons.length, 26, m);
    assert.equal(s.nucleus.length, m === "thomson" ? 0 : 56, m); assert.equal(!!s.sphere, m === "thomson");
    for (const e of s.electrons) assert.ok(Number.isFinite(e.x) && Number.isFinite(e.y) && Math.abs(e.x) < 250 && Math.abs(e.y) < 250, m); }
});
test("image fixe identique d'un appel à l'autre (y compris le modèle quantique)", () => {
  for (const m of M) assert.deepEqual(staticScene(m, base), staticScene(m, base));
});
test("transition : t = 0 donne A, t = 1 donne B, t = 0,5 est à mi-chemin", () => {
  const A = staticScene("bohr", base), B = staticScene("quantum", base);
  const p0 = lerpScene(A, B, 0).electrons, p1 = lerpScene(A, B, 1).electrons, ph = lerpScene(A, B, 0.5).electrons;
  A.electrons.forEach((e, i) => { assert.ok(Math.abs(p0[i].x - e.x) < 1e-9); assert.ok(Math.abs(p1[i].y - B.electrons[i].y) < 1e-9);
    assert.ok(Math.abs(ph[i].x - (e.x + B.electrons[i].x) / 2) < 1e-9); });
});
test("transition vers Thomson : le noyau s'efface progressivement", () => {
  const A = staticScene("bohr", base), B = staticScene("thomson", base);
  assert.equal(lerpScene(A, B, 0).layers[0].nucOp, 1); assert.equal(lerpScene(A, B, 1).layers[0].nucOp, 0);
});
