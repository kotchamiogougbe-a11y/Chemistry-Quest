// REDOX ENGINE 001 et campagne 7 : potentiels, conservation des charges, réponses calculées, erreurs typiques.
import test from "node:test"; import assert from "node:assert/strict";
import { E0, reacts, emf, depositMass, FARADAY } from "../engines/redox.js";
import { chargeOf, atomTally, minimalCoefs, RX, reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
test("charges des ions et ligne de charge du bilan", () => {
  assert.equal(chargeOf("Cu²⁺"), 2); assert.equal(chargeOf("Ag⁺"), 1); assert.equal(chargeOf("Al³⁺"), 3); assert.equal(chargeOf("Cl⁻"), -1); assert.equal(chargeOf("H₂O"), 0);
  const q = atomTally(RX.cuAg, [1, 1, 1, 1]).find((x) => x.el === "q"); assert.deepEqual([q.left, q.right], [1, 2]);
  assert.ok(!atomTally(RX.water, [2, 1, 2]).some((x) => x.el === "q"));
  assert.deepEqual(minimalCoefs(RX.cuAg), [1, 2, 1, 2]); assert.deepEqual(minimalCoefs(RX.alCu), [2, 3, 2, 3]); assert.deepEqual(minimalCoefs(RX.mgH), [1, 2, 1, 1]);
});
test("potentiels standard (CRC) : prévisions, pile, électrolyse", () => {
  assert.ok(!reacts("cu2p", "zn2p")); assert.ok(reacts("zn2p", "cu2p")); assert.ok(reacts("fe2p", "cu2p")); assert.ok(reacts("cu2p", "agp"));
  assert.ok(Math.abs(emf("cu2p", "zn2p") - 1.1037) < 1e-9); assert.ok(Math.abs(depositMass(0.2, 2, 63.546) - 6.3546) < 1e-9);
  assert.ok(Math.abs(FARADAY - 6.02214076e23 * 1.602176634e-19) < 1e-3); assert.equal(E0.hp, 0);
});
test("campagne 7 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c7"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c7.m01", [1, 1, 1, 1]), "charge"); assert.equal(c("c7.m01", [1, 2, 1, 1]), "atoms"); assert.equal(c("c7.m02", 1), "electrons"); assert.equal(c("c7.m03", "cu"), "role");
  assert.equal(c("c7.m04", [1, 1, 1, 1]), "charge"); assert.equal(c("c7.m07", "yes"), "predictNo"); assert.equal(c("c7.m08", "no"), "predictYes");
  assert.equal(c("c7.m09", -1.10), "emfOrder"); assert.equal(c("c7.m09", 0.42), "emfSum"); assert.equal(c("c7.m10", 12.7), "depositZ"); assert.equal(c("c7.m10", 3), "value");
  assert.equal(reactionExpected(missionById("c7.m03").goal), "agp");
});
test("campagne 7 : trophées et niveau 12", () => {
  assert.ok(TROPHIES.some((t) => t.id === "daniell") && TROPHIES.some((t) => t.id === "c7")); assert.equal(LEVELS[11], 1300);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[6].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) });
  assert.ok(st.trophies.includes("daniell") && st.trophies.includes("c7"));
});
