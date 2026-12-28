import test from "node:test"; import assert from "node:assert/strict";
import { ameB, breakup, DOC_REACTIONS, reactionQ, conserves, analyseFusion, ameList } from "../engines/fusion.js";
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + " ≠ " + b);
test("énergies de liaison AME2020 : deutérium, hélium 4, carbone 12", () => { near(ameB(1, 1), 2.2246, 1e-4); near(ameB(2, 2), 28.2957, 1e-4); near(ameB(6, 6), 92.1617, 1e-3); assert.equal(ameList().length, 101); });
test("noyaux non liés reconnus : ⁸Be → 2 α (+0,092 MeV), ⁵Li → α + p, ⁵He → α + n ; ⁶Li lié", () => {
  const be = breakup(4, 4); assert.deepEqual([be.a, be.b], [[2, 2], [2, 2]]); near(be.Q, 0.0918, 5e-4);
  const li = breakup(3, 2); near(li.Q, 1.965, 0.01); assert.deepEqual(li.b, [2, 2]); near(breakup(2, 3).Q, 0.735, 0.01); assert.equal(breakup(3, 3), null); assert.equal(breakup(2, 2), null); });
test("réactions documentées : nucléons conservés, Q de référence", () => {
  for (const r of DOC_REACTIONS) assert.ok(conserves(r), r.key);
  const Q = (k) => reactionQ(DOC_REACTIONS.find((r) => r.key === k));
  near(Q("dt"), 17.589, 0.002); near(Q("dd"), 3.269, 0.002); near(Q("np"), 2.2246, 1e-4); near(Q("dhe3"), 18.353, 0.002); near(Q("3a"), 7.275, 0.002);
  near(Q("ca"), 7.162, 0.002); near(Q("li6d"), 22.37, 0.01); near(Q("b11p"), 8.68, 0.01); near(Q("he3he4"), 1.586, 0.002); near(Q("pp"), 0.42, 1e-9); });
test("analyse : documentée, non liée, sans données, sans proton, noyau composé", () => {
  assert.equal(analyseFusion([[1, 0], [0, 1]]).kind, "doc");
  const a = analyseFusion([[1, 0], [2, 2]]); assert.equal(a.kind, "unbound"); assert.deepEqual(a.br.b, [2, 2]);
  assert.equal(analyseFusion([[2, 2], [2, 2]]).kind, "unbound");
  assert.equal(analyseFusion([[0, 1], [0, 1]]).kind, "nonuc");
  assert.equal(analyseFusion([[1, 0], [1, 0], [1, 0]]).kind, "nodata", "³Li : aucune valeur mesurée");
  const c = analyseFusion([[1, 1], [3, 4]]); assert.equal(c.kind, "compound"); near(c.Q, ameB(4, 5) - ameB(1, 1) - ameB(3, 4), 1e-9); assert.ok(c.Q > 0);
  const h = analyseFusion([[8, 8], [8, 8]], (z, n) => ({ B: z === 16 ? 271.78 : 127.62, measured: false })); assert.equal(h.kind, "compound"); assert.equal(h.measured, false);
  assert.equal(analyseFusion([[8, 8], [8, 8]]).kind, "nodata"); });
