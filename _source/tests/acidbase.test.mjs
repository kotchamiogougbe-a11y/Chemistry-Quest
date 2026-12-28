// ACID-BASE ENGINE 001 et campagne 6 : réponses calculées, erreurs typiques reconnues.
import test from "node:test"; import assert from "node:assert/strict";
import { pHAcid, pHBase, h3oOf, classify, eqVolume, eqConc, parseSci } from "../engines/acidbase.js";
import { reactionExpected, checkReaction, minimalCoefs, RX } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
test("pH des acides et bases forts à 25 °C", () => {
  assert.ok(near(pHAcid(0.01), 2)); assert.ok(near(pHBase(0.01), 12)); assert.ok(near(h3oOf(3), 1e-3, 1e-15));
  assert.equal(classify(8.5), "basic"); assert.equal(classify(7), "neutral"); assert.equal(classify(2.4), "acid");
});
test("dosage : volume et concentration à l'équivalence", () => {
  assert.ok(near(eqVolume(0.05, 20, 1, 0.1), 10)); assert.ok(near(eqVolume(0.05, 10, 2, 0.1), 10)); assert.ok(near(eqConc(25, 1, 0.1, 12.5), 0.05));
  assert.deepEqual(minimalCoefs(RX.neutHCl), [1, 1, 1, 1]); assert.deepEqual(minimalCoefs(RX.neutH2SO4), [1, 2, 1, 2]);
});
test("lecture souple des nombres", () => {
  for (const s of ["0,001", "1e-3", "1,0 × 10⁻³", "1.0x10^-3", "1×10-3"]) assert.ok(near(parseSci(s), 1e-3, 1e-15), s);
  assert.ok(Number.isNaN(parseSci("")));
});
test("campagne 6 : 10 missions, réponses de référence acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c6"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c6.m01", -2), "sign"); assert.equal(c("c6.m01", 1), "phValue"); assert.equal(c("c6.m02", 3), "power"); assert.equal(c("c6.m03", 2), "pOH");
  assert.equal(c("c6.m04", "acid"), "classify"); assert.equal(c("c6.m05", 1), "dilSame"); assert.equal(c("c6.m07", [1, 1, 1, 1]), "atoms");
  assert.equal(c("c6.m09", 5), "protons"); assert.equal(c("c6.m08", 0.01), "unitsV"); assert.equal(c("c6.m10", 0.1), "value");
  assert.ok(checkReaction(missionById("c6.m02"), parseSci("1,0×10⁻³")).ok);
});
test("campagne 6 : trophées et niveau 11", () => {
  assert.ok(TROPHIES.some((t) => t.id === "neutral") && TROPHIES.some((t) => t.id === "c6")); assert.equal(LEVELS[10], 1050);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[5].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) });
  assert.ok(st.trophies.includes("neutral") && st.trophies.includes("c6"));
});
