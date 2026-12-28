// Cohérence entre les jalons du voyage historique (texte, sources vérifiées) et les dates de découverte des fiches.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ELDATA } from "../data/elements.js";
const year = (z) => ELDATA[z - 1][6];

test("dates citées dans la frise = dates des fiches", () => {
  const cited = { 15: 1669, 31: 1875, 21: 1879, 32: 1886, 18: 1894, 2: 1895, 10: 1898, 36: 1898, 54: 1898 };
  for (const [z, y] of Object.entries(cited)) assert.equal(year(+z), y, "Z=" + z);
});

test("éléments connus depuis l'Antiquité comptés dès le début", () => {
  for (const z of [6, 16, 26, 29, 47, 50, 79, 80, 82]) assert.equal(year(z), null, "Z=" + z);
});

test("laboratoire de Mendeleïev : voisins inconnus en 1871 exclus", () => {
  assert.ok(year(31) > 1871 && year(32) > 1871 && year(21) > 1871);
  for (const z of [13, 49, 30, 14, 50, 33, 20, 22, 39]) { const y = year(z); assert.ok(y == null || y <= 1871, "Z=" + z); }
});

test("inversions de masse illustrées (Te/I, Co/Ni)", () => {
  assert.ok(ELDATA[51][0] > ELDATA[52][0]);
  assert.ok(ELDATA[26][0] > ELDATA[27][0]);
});

test("les 118 éléments ont une date ou l'Antiquité, et la dernière date ≤ 2016", () => {
  const ys = ELDATA.map((r) => r[6]).filter((y) => y != null);
  assert.equal(ELDATA.length, 118);
  assert.ok(Math.max(...ys) <= 2016);
});
