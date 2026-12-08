// Atomic Journey, étape 2 : tailles du voyage depuis un élément (rayon de van der Waals, R ≈ 1,2 A^(1/3) fm).
import { test } from "node:test";
import assert from "node:assert/strict";
import { RVDW } from "../data/elements.js";
const R = (A) => 1.2 * Math.cbrt(A);
test("noyau de fer 56 : R ≈ 4,6 fm ; atome ≈ 42 000 fois plus large (rayon de van der Waals 194 pm)", () => {
  assert.ok(Math.abs(R(56) - 4.59) < 0.01); assert.equal(RVDW[25], 194);
  const k = (RVDW[25] * 1000) / R(56); assert.ok(k > 41000 && k < 43000);
});
test("rayon du noyau en A^(1/3) : 8 fois plus de nucléons, rayon doublé", () => { assert.ok(Math.abs(R(216) / R(27) - 2) < 1e-12); });
test("les éléments sans rayon de van der Waals dans nos données sont ceux de Z ≥ 100 (taille non affichée)", () => {
  RVDW.forEach((r, i) => { if (r == null) assert.ok(i + 1 >= 100, `Z=${i + 1}`); });
});
