// REACTION ENGINE 001 et campagne 5 : réponses calculées, erreurs typiques reconnues, progression.
import test from "node:test"; import assert from "node:assert/strict";
import { formulaCounts, molarMass, atomTally, minimalCoefs, RX, RX_SP, reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, CAMPAIGNS, TROPHIES, LEVELS, gameLoad, checkMission, unlocked, gameEmpty } from "../engines/game.js";
const near = (a, b, e = 1e-3) => Math.abs(a - b) <= e;
test("formules : indices, parenthèses", () => {
  assert.deepEqual(formulaCounts("C₆H₁₂O₆"), { C: 6, H: 12, O: 6 }); assert.deepEqual(formulaCounts("Ca(OH)₂"), { Ca: 1, O: 2, H: 2 }); assert.deepEqual(formulaCounts("Fe₂O₃"), { Fe: 2, O: 3 });
});
test("masses molaires à partir des masses atomiques IUPAC de l'application", () => {
  assert.ok(near(molarMass("H₂O"), 18.015)); assert.ok(near(molarMass("CO₂"), 44.009)); assert.ok(near(molarMass("CH₄"), 16.043)); assert.ok(near(molarMass("C₆H₁₂O₆"), 180.156));
});
test("coefficients minimaux : chaque réaction est équilibrée et irréductible", () => {
  const want = { water: [2, 1, 2], methane: [1, 2, 1, 2], nh3: [1, 3, 2], rust: [4, 3, 2], propane: [1, 5, 3, 4] };
  for (const [k, c] of Object.entries(want)) { assert.deepEqual(minimalCoefs(RX[k]), c, k); assert.ok(atomTally(RX[k], c).every((x) => x.left === x.right)); }
  for (const id of Object.values(RX).flatMap((r) => [...r.l, ...r.r])) assert.ok(RX_SP[id], id);
});
test("campagne 5 : 10 missions, réponses de référence acceptées", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c5"); assert.equal(ms.length, 10);
  for (const m of ms) { const w = reactionExpected(m.goal); assert.ok(checkMission(m, w).ok, m.id); }
  assert.ok(near(reactionExpected(missionById("c5.m07").goal), 0.4996, 1e-4)); assert.ok(near(reactionExpected(missionById("c5.m08").goal), 43.89, 0.01));
  assert.ok(near(reactionExpected(missionById("c5.m09").goal), 63.82, 0.01)); assert.equal(reactionExpected(missionById("c5.m10").goal), "o2");
});
test("campagne 5 : erreurs typiques reconnues", () => {
  const c = (id, a) => checkReaction(missionById(id), a);
  assert.deepEqual(c("c5.m01", [1, 1, 1]), { ok: false, why: "atoms", el: "O", l: 2, r: 1 }); assert.equal(c("c5.m01", [4, 2, 4]).why, "notMin"); assert.equal(c("c5.m01", [0, 1, 2]).why, "zero");
  assert.equal(c("c5.m04", [2, 3, 1]).why, "atoms"); assert.equal(c("c5.m06", 29.02).why, "subscript"); assert.equal(c("c5.m06", 100).why, "value");
  assert.equal(c("c5.m07", 90 * 180.156).why, "inverse"); assert.equal(c("c5.m09", 31.91).why, "ratio"); assert.equal(c("c5.m08", 16).why, "sameMass"); assert.equal(c("c5.m10", "h2").why, "limiting");
  assert.equal(c("c5.m07", "").why, "empty");
});
test("campagne 5 : trophées, niveau 10, sauvegarde", () => {
  assert.ok(TROPHIES.some((t) => t.id === "lavoisier") && TROPHIES.some((t) => t.id === "c5")); assert.ok(LEVELS.length >= 10 && LEVELS[9] === 800);
  const done = Object.fromEntries(CAMPAIGNS[4].missions.map((m) => [m.id, { hints: 1, tries: 1, at: "" }]));
  const st = gameLoad({ v: 1, done }); assert.ok(st.trophies.includes("lavoisier") && st.trophies.includes("c5"));
  assert.ok(unlocked(gameEmpty(), "c5.m01")); assert.ok(!unlocked(gameEmpty(), "c5.m02"));
});
