// KINETICS ENGINE 001 et campagne 11 : vitesses, ordre, demi-vie, datation (14C : 5 700 ans, DDEP), Arrhenius ; erreurs typiques reconnues.
import test from "node:test"; import assert from "node:assert/strict";
import { C14_HALF, avgRate, rateRatio, halfLife, kFromHalf, afterHalves, timeForFraction, firstOrderC, arrhenius, orderEffect } from "../engines/kinetics-game.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
const near = (a, b, e) => Math.abs(a - b) <= e;
test("formules de cinétique", () => {
  assert.ok(near(avgRate(0.5, 0.3, 40), 0.005, 1e-12)); assert.equal(rateRatio(0.01, 2, 4), 0.02); assert.ok(near(halfLife(0.0231), 30.0, 0.01)); assert.ok(near(kFromHalf(15), 0.04621, 1e-5));
  assert.equal(afterHalves(80, 3), 10); assert.equal(timeForFraction(1 / 16, 5), 20); assert.ok(near(firstOrderC(0.1, 0.05, 10), 0.06065, 1e-5)); assert.equal(orderEffect(2, 2), 4);
  assert.ok(near(arrhenius(50000, 25, 35), 1.924, 0.001)); assert.equal(C14_HALF, 5700);
  assert.ok(near(firstOrderC(1, kFromHalf(7), 7), 0.5, 1e-12), "cohérence demi-vie / loi exponentielle");
});
test("campagne 11 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c11"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c11.m01", 0.20), "noDt"); assert.equal(c("c11.m02", 0.010), "sameRate"); assert.equal(c("c11.m02", 0.005), "rateInverse"); assert.equal(c("c11.m03", 2), "orderLinear");
  assert.equal(c("c11.m04", 43.3), "noLn2"); assert.equal(c("c11.m05", 13.3), "divN"); assert.equal(c("c11.m05", 40), "oneHalf"); assert.equal(c("c11.m06", 80), "fractionLinear");
  assert.equal(c("c11.m07", 0.0667), "noLn2"); assert.equal(c("c11.m08", 0.05), "expLinear"); assert.equal(c("c11.m09", 22800), "fractionLinear"); assert.equal(c("c11.m10", 1.034), "linearT"); assert.equal(c("c11.m10", 3), "value");
  assert.ok(checkMission(missionById("c11.m04"), 30).ok); assert.ok(checkMission(missionById("c11.m09"), 11400).ok);
});
test("campagne 11 : trophées et niveau 16", () => {
  assert.ok(TROPHIES.some((t) => t.id === "halflife") && TROPHIES.some((t) => t.id === "c11")); assert.equal(LEVELS[15], 2300);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[10].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("halflife") && st.trophies.includes("c11"));
});
