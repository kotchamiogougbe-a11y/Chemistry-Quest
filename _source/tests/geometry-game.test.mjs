// GEOMETRY ENGINE 001 et campagne 15 : doublets non liants, forme et angle (VSEPR du moteur de molécules), nombre stérique, polarité.
import test from "node:test"; import assert from "node:assert/strict";
import { GEO_MOL, central, lonePairs, stericNumber, shapeOf, angleOf, bondOrderSum, isPolar } from "../engines/geometry-game.js";
import { ANGLE } from "../engines/molecule.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
test("VSEPR : formes, angles et doublets calculés par le moteur de molécules", () => {
  assert.deepEqual(Object.fromEntries(Object.keys(GEO_MOL).map((k) => [k, shapeOf(k)])), { ch4: "tetra", nh3: "pyram", h2o: "bent4", co2: "linear", ch2o: "trig" });
  assert.deepEqual([lonePairs("ch4"), lonePairs("nh3"), lonePairs("h2o"), lonePairs("co2")], [0, 1, 2, 0]);
  assert.deepEqual([stericNumber("ch4"), stericNumber("co2"), stericNumber("ch2o")], [4, 2, 3]);
  assert.equal(angleOf("h2o"), ANGLE.bent4); assert.equal(angleOf("h2o"), 104.5); assert.equal(angleOf("nh3"), 107); assert.equal(angleOf("ch4"), 109.5);
  assert.equal(bondOrderSum("ch2o"), 4); assert.equal(central("co2").deg, 2);
});
test("polarité", () => {
  assert.equal(isPolar("ch4"), false); assert.equal(isPolar("co2"), false); assert.equal(isPolar("h2o"), true); assert.equal(isPolar("nh3"), true); assert.equal(isPolar("ch2o"), true, "liaisons différentes autour du carbone");
});
test("campagne 15 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c15"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c15.m01", 0), "lpNone"); assert.equal(c("c15.m01", 3), "value");
  assert.equal(c("c15.m02", "trig"), "shapeFlat"); assert.equal(c("c15.m03", "trig"), "shapeLp"); assert.equal(c("c15.m04", "linear"), "shapeLpLin"); assert.equal(c("c15.m04", "tetra"), "shapeLp"); assert.equal(c("c15.m05", "bent4"), "shapeDouble");
  assert.equal(c("c15.m06", 109.5), "angleLp"); assert.equal(c("c15.m06", 90), "angleFlat"); assert.equal(c("c15.m07", 120), "angleFlat"); assert.ok(checkMission(missionById("c15.m06"), 104).ok, "104° accepté (arrondi)");
  assert.equal(c("c15.m08", 4), "snBondOrder"); assert.equal(c("c15.m09", "apolar"), "polBent"); assert.equal(c("c15.m10", "polar"), "polSym");
  for (const m of ms.filter((x) => x.goal.type === "shape")) assert.ok(m.goal.options.includes(reactionExpected(m.goal)));
});
test("campagne 15 : trophées et niveau 20", () => {
  assert.ok(TROPHIES.some((t) => t.id === "vsepr") && TROPHIES.some((t) => t.id === "c15")); assert.equal(LEVELS[19], 3300);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[14].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("vsepr") && st.trophies.includes("c15"));
});
