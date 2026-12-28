// GAS ENGINE 001 et campagne 9 : gaz parfaits, réponses calculées, erreurs typiques reconnues.
import test from "node:test"; import assert from "node:assert/strict";
import { R, toK, idealV, idealN, boyle, charles, gayLussac, gasDensity } from "../engines/gas.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
const near = (a, b, e) => Math.abs(a - b) <= e;
test("constante et lois des gaz parfaits", () => {
  assert.ok(near(R, 6.02214076e23 * 1.380649e-23, 1e-9)); assert.equal(toK(25), 298.15);
  assert.ok(near(idealV(1, 101.325, 273.15), 22.414, 0.001)); assert.ok(near(idealN(22.414, 101.325, 273.15), 1, 1e-4));
  assert.equal(boyle(10, 100, 250), 4); assert.ok(near(charles(3, 300.15, 400.15), 4, 0.001)); assert.ok(near(gayLussac(100, 293.15, 353.15), 120.47, 0.01));
  assert.ok(near(gasDensity(44.009, 100, 298.15), 1.775, 0.001));
});
test("campagne 9 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c9"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c9.m01", 25), "noK"); assert.equal(c("c9.m02", 0.0224), "unitsL"); assert.equal(c("c9.m03", 0.903), "celsius"); assert.equal(c("c9.m03", 81.2), "unitsL");
  assert.equal(c("c9.m04", 25), "direct"); assert.equal(c("c9.m05", 14.1), "celsius"); assert.equal(c("c9.m06", 400), "celsius"); assert.equal(c("c9.m07", 23.6), "molar22");
  assert.equal(c("c9.m08", 24.7), "ratio"); assert.equal(c("c9.m09", 2127), "percent"); assert.equal(c("c9.m10", 21.2), "celsius"); assert.equal(c("c9.m10", 5), "value");
  assert.ok(checkMission(missionById("c9.m02"), 22.4).ok); assert.ok(checkMission(missionById("c9.m05"), 4.0).ok);
});
test("campagne 9 : trophées et niveau 14", () => {
  assert.ok(TROPHIES.some((t) => t.id === "kelvin") && TROPHIES.some((t) => t.id === "c9")); assert.equal(LEVELS[13], 1800);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[8].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("kelvin") && st.trophies.includes("c9"));
});
