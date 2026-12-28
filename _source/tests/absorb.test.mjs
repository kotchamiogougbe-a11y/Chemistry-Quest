// Phase 3, étape 2 : populations des niveaux (loi de Boltzmann, atomes neutres, g_n = 2n²).
import { test } from "node:test";
import assert from "node:assert/strict";
import { levelPopulationRatio } from "../engines/hydrogen.js";
import { K_B_EV } from "../engines/constants.js";
test("constante de Boltzmann en eV/K = 8,617 333 262 × 10⁻⁵", () => { assert.ok(Math.abs(K_B_EV - 8.617333262e-5) < 1e-14); });
test("gaz froid : pratiquement aucun atome au niveau 2", () => { assert.ok(levelPopulationRatio(2, 300) < 1e-150); });
test("10 000 K : environ 3 × 10⁻⁵ atome au niveau 2 par atome au niveau 1", () => { const r = levelPopulationRatio(2, 10000); assert.ok(r > 2.5e-5 && r < 3.3e-5, String(r)); });
test("le rapport croît avec la température et tend vers g2/g1 = 4", () => {
  let prev = 0; for (const T of [1000, 3000, 6000, 10000, 20000, 1e6]) { const r = levelPopulationRatio(2, T); assert.ok(r > prev); prev = r; }
  assert.ok(Math.abs(levelPopulationRatio(2, 1e12) - 4) < 1e-3); assert.equal(levelPopulationRatio(1, 5000), 1);
});
