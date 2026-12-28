import test from "node:test"; import assert from "node:assert/strict";
import { ROCKSALT, crystalSites, cellContent, crystalDensity, neighbours, centralSite, siteShare, siteKind, NA } from "../engines/crystal.js";
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + " ≠ " + b);
test("maille isolée du sel gemme : 27 sites, 4 Na⁺ + 4 Cl⁻ en comptant les parts", () => {
  const s = crystalSites(ROCKSALT, 564, 1); assert.equal(s.length, 27); assert.deepEqual(cellContent(s), { an: 4, cat: 4 });
  const k = (sp, kind) => s.filter((x) => x.sp === sp && x.kind === kind).length;
  assert.equal(k("an", "corner"), 8); assert.equal(k("an", "face"), 6); assert.equal(k("cat", "edge"), 12); assert.equal(k("cat", "interior"), 1); });
test("parts des sites", () => { assert.equal(siteShare([0, 0, 0]), 1 / 8); assert.equal(siteShare([0.5, 0, 0]), 1 / 4); assert.equal(siteShare([0.5, 0.5, 0]), 1 / 2); assert.equal(siteShare([0.5, 0.5, 0.5]), 1); assert.equal(siteKind([1, 0.5, 0.5]), "face"); });
test("coordonnées réelles : positions = fractions × a, bloc sans doublon", () => {
  const b = crystalSites(ROCKSALT, 5.64, 3); assert.equal(b.length, 343); assert.equal(new Set(b.map((x) => x.p.join())).size, 343);
  for (const x of b) for (let k = 0; k < 3; k++) near(x.p[k], x.f[k] * 5.64, 1e-9); });
test("coordinence octaédrique : 6 voisins de charge opposée à a/2", () => {
  const b = crystalSites(ROCKSALT, 564, 2), c = centralSite(b, null, [564, 564, 564]), nb = neighbours(b, c, true);
  assert.equal(b[c].sp, "an"); assert.equal(nb.ids.length, 6); near(nb.d, 282, 1e-9); for (const j of nb.ids) assert.equal(b[j].sp, "cat");
  const s1 = crystalSites(ROCKSALT, 564, 1), ci = centralSite(s1, null, [282, 282, 282]); assert.equal(s1[ci].sp, "cat"); assert.equal(neighbours(s1, ci, true).ids.length, 6); });
test("masse volumique calculée ρ = Z·M/(N_A·a³), proche de la valeur mesurée", () => { assert.equal(NA, 6.02214076e23); near(crystalDensity(4, 58.44, 564), 2.164, 0.001); assert.ok(Math.abs(crystalDensity(4, 58.44, 564) - 2.165) < 0.01); });
