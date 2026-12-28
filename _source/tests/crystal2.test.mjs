import test from "node:test"; import assert from "node:assert/strict";
import { DIAMOND, GRAPHITE, QUARTZ, cellFormula, structDensity, nearestDistance, coordination, blockSites, bondPairs } from "../engines/crystal.js";
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, a + " ≠ " + b);
test("diamant : 8 C par maille, C–C = a√3/4 ≈ 154,4 pm, coordinence 4, ρ ≈ 3,515 g/cm³", () => {
  assert.equal(cellFormula(DIAMOND).C, 8); near(nearestDistance(DIAMOND, "C", "C"), 356.672 * Math.sqrt(3) / 4, 1e-6); near(nearestDistance(DIAMOND, "C", "C"), 154.4, 0.1);
  assert.equal(coordination(DIAMOND, "C", "C"), 4); near(structDensity(DIAMOND), 3.515, 0.002); });
test("graphite : 4 C par maille, C–C = a/√3 ≈ 142,3 pm dans le plan, 3 voisins, feuillets à c/2 = 335,6 pm, ρ ≈ 2,26 g/cm³", () => {
  assert.equal(cellFormula(GRAPHITE).C, 4); near(nearestDistance(GRAPHITE, "C", "C"), 246.4 / Math.sqrt(3), 1e-6); assert.equal(coordination(GRAPHITE, "C", "C"), 3);
  near(structDensity(GRAPHITE), 2.261, 0.002); });
test("quartz α : Si₃O₆ par maille, chaque Si entouré de 4 O à ≈ 161 pm, chaque O lié à 2 Si, ρ ≈ 2,65 g/cm³", () => {
  const c = cellFormula(QUARTZ); assert.equal(c.Si, 3); assert.equal(c.O, 6);
  near(nearestDistance(QUARTZ, "Si", "O"), 161, 1.5); assert.equal(coordination(QUARTZ, "Si", "O"), 4); assert.equal(coordination(QUARTZ, "O", "Si"), 2);
  near(structDensity(QUARTZ), 2.65, 0.01); });
test("bloc et liaisons : aucune liaison Si–Si ni O–O sous 200 pm dans le quartz", () => {
  const s = blockSites(QUARTZ, 2); assert.equal(bondPairs(s, 200, "Si", "Si").length, 0); assert.equal(bondPairs(s, 200, "O", "O").length, 0); assert.ok(bondPairs(s, 170, "Si", "O").length > 20); });
