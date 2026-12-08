// Phase 3, étape 1 : séries de l'hydrogène calculées et raies mesurées (NIST, « Strong Lines of Hydrogen »).
import { test } from "node:test";
import assert from "node:assert/strict";
import { hydrogenLines, matchMeasured, seriesLimit } from "../engines/hydrogen.js";
import { H_STRONG } from "../data/hlines.js";
const m = matchMeasured(hydrogenLines([1, 2, 3, 4, 5, 6], 9), H_STRONG);
test("les 30 raies du tableau NIST sont toutes associées à une transition, chacune une seule fois", () => {
  const used = m.flatMap((l) => l.comps.map((c) => c[0])), all = [...H_STRONG.vac, ...H_STRONG.air].map((c) => c[0]);
  assert.equal(all.length, 30); assert.equal(used.length, 30); assert.deepEqual([...used].sort((a, b) => a - b), [...all].sort((a, b) => a - b));
});
test("calcul de Bohr (masse réduite) et mesure s'accordent à mieux que 15 ppm, dans le même milieu", () => {
  for (const l of m.filter((x) => x.meas)) assert.ok(Math.abs(l.rel) < 15e-6, `${l.up}→${l.low} ${(l.rel * 1e6).toFixed(1)} ppm`);
});
test("milieu de comparaison : vide sous 200 nm, air au-dessus", () => {
  for (const l of m) assert.equal(l.medium, l.vac > 200 ? "air" : "vac");
  assert.equal(m.find((l) => l.up === 2 && l.low === 1).medium, "vac");
});
test("raies repères : Lyman α ≈ 121,567 nm (vide), Hα ≈ 656,28 nm (air), Paschen α ≈ 1875,1 nm (air)", () => {
  const f = (u, d) => m.find((l) => l.up === u && l.low === d);
  assert.ok(Math.abs(f(2, 1).meas - 121.567) < 0.001); assert.ok(Math.abs(f(3, 2).meas - 656.28) < 0.01); assert.ok(Math.abs(f(4, 3).meas - 1875.101) < 0.001);
});
test("limites des séries : Lyman ≈ 91,18 nm, Balmer ≈ 364,7 nm (vide), et 4× pour Balmer", () => {
  assert.ok(Math.abs(seriesLimit(1) - 91.18) < 0.01); assert.ok(Math.abs(seriesLimit(2) / seriesLimit(1) - 4) < 1e-12);
});
