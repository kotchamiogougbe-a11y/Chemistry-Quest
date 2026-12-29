import test from "node:test";
import assert from "node:assert/strict";
import { makeScale, niceTicks, viridisRGB, luminance, contrast, cToK, cToF, fToC, kToC } from "../engines/scale.js";

test("échelle linéaire : extrémités à 0 et 1, null ignorés", () => {
  const s = makeScale([2, null, 6, 4]);
  assert.equal(s.lo, 2); assert.equal(s.hi, 6); assert.equal(s.n, 3);
  assert.equal(s.t(2), 0); assert.equal(s.t(6), 1); assert.equal(s.t(4), 0.5);
});
test("échelle logarithmique : 1 → 0, 10 → 0,5, 100 → 1", () => {
  const s = makeScale([1, 10, 100], { log: true });
  assert.equal(s.t(1), 0); assert.ok(Math.abs(s.t(10) - 0.5) < 1e-12); assert.equal(s.t(100), 1);
});
test("graduations rondes", () => {
  assert.deepEqual(niceTicks(0, 10, 5), [0, 2, 4, 6, 8, 10]);
  assert.deepEqual(niceTicks(0.7, 4, 5), [1, 1.5, 2, 2.5, 3, 3.5, 4]);
  assert.deepEqual(niceTicks(0.00009, 22.6, 5, true), [0.0001, 0.001, 0.01, 0.1, 1, 10]);
});
test("viridis : extrémités de la palette publiée", () => {
  assert.deepEqual(viridisRGB(0), [68, 1, 84]); assert.deepEqual(viridisRGB(1), [253, 231, 37]);
});
test("viridis : luminance strictement croissante (lisible en niveaux de gris)", () => {
  let prev = -1; for (let i = 0; i <= 20; i++) { const L = luminance(viridisRGB(i / 20)); assert.ok(L > prev); prev = L; }
});
test("contraste WCAG : noir sur blanc = 21", () => {
  assert.ok(Math.abs(contrast(luminance([0, 0, 0]), luminance([255, 255, 255])) - 21) < 1e-9);
});
test("températures : 0 °C = 273,15 K = 32 °F ; −40 °C = −40 °F ; aller-retour exact", () => {
  assert.equal(cToK(0), 273.15); assert.equal(cToF(0), 32); assert.equal(cToF(-40), -40);
  for (const c of [-273.15, 25, 1538]) { assert.ok(Math.abs(fToC(cToF(c)) - c) < 1e-9); assert.ok(Math.abs(kToC(cToK(c)) - c) < 1e-9); }
});
