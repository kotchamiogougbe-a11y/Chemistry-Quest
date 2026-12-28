// SOLUTION ENGINE 001 et campagne 10 : concentrations, préparation, dilution, mélange ; erreurs typiques reconnues.
import test from "node:test"; import assert from "node:assert/strict";
import { massConc, molarConc, prepMass, dilVolume, dilConc, mixConc } from "../engines/solution.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad, unlocked, gameEmpty } from "../engines/game.js";
const near = (a, b, e) => Math.abs(a - b) <= e;
test("formules des solutions", () => {
  assert.equal(massConc(5, 250), 20); assert.ok(near(molarConc(5.85, 500, 58.44), 0.2002, 1e-4)); assert.ok(near(prepMass(0.1, 250, 180.156), 4.5039, 1e-4));
  assert.ok(near(dilVolume(0.1, 0.01, 100), 10, 1e-9)); assert.ok(near(dilConc(0.5, 20, 100), 0.1, 1e-12)); assert.equal(mixConc(0.2, 100, 0.1, 300), 0.125);
});
test("campagne 10 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c10"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c10.m01", 0.02), "unitsV"); assert.equal(c("c10.m02", 0.0002), "unitsV"); assert.equal(c("c10.m03", 18.0), "noVolume"); assert.equal(c("c10.m03", 4504), "unitsV");
  assert.equal(c("c10.m04", 1000), "dilInverse"); assert.equal(c("c10.m05", 2.5), "dilInverse"); assert.equal(c("c10.m06", 0.00342), "divide"); assert.equal(c("c10.m07", 0.10), "stoichIon");
  assert.equal(c("c10.m08", 0.15), "average"); assert.equal(c("c10.m09", 4500), "unitsV"); assert.equal(c("c10.m10", 526), "multiply"); assert.equal(c("c10.m10", 0.5), "value");
  // les missions des campagnes à un chiffre ne sont pas confondues avec celles de la campagne 10
  assert.equal(MISSIONS.filter((m) => m.campaign === "c1").length, 10); assert.ok(unlocked(gameEmpty(), "c10.m01")); assert.ok(!unlocked(gameEmpty(), "c10.m02"));
});
test("campagne 10 : trophées et niveau 15", () => {
  assert.ok(TROPHIES.some((t) => t.id === "dilution") && TROPHIES.some((t) => t.id === "c10")); assert.equal(LEVELS[14], 2050);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[9].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("dilution") && st.trophies.includes("c10"));
});
