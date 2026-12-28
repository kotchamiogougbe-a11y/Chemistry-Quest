// PERIODIC ENGINE 001 et campagne 16 : période, groupe (IUPAC 1–18), longueur des périodes, tendances (électronégativité, rayon, ionisation), Δχ.
import test from "node:test"; import assert from "node:assert/strict";
import { period, periodLength, group, valenceMain, prop, extreme, deltaEN } from "../engines/periodic-game.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
test("périodes et groupes", () => {
  assert.deepEqual([1, 2, 3, 10, 11, 18, 19, 36, 37, 54, 55, 86, 87, 118].map(period), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(periodLength), [2, 8, 8, 18, 18, 32, 32]); assert.equal([1, 2, 3, 4, 5, 6, 7].map(periodLength).reduce((a, b) => a + b), 118);
  const G = []; for (let z = 1; z <= 54; z++) G.push(group(z));
  assert.deepEqual(G.slice(0, 18), [1, 18, 1, 2, 13, 14, 15, 16, 17, 18, 1, 2, 13, 14, 15, 16, 17, 18]);
  assert.deepEqual(G.slice(18, 36), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]); assert.deepEqual(G.slice(36), G.slice(18, 36));
  assert.throws(() => group(57)); assert.equal(valenceMain(17), 7); assert.equal(valenceMain(26), null);
});
test("tendances, à partir des données de l'application", () => {
  assert.equal(prop(9, "en"), 3.98); assert.throws(() => prop(2, "en"), /absente/);
  assert.equal(extreme({ F: 9, O: 8, N: 7, Cl: 17 }, "en", "max"), "F"); assert.equal(extreme({ Li: 3, Na: 11, K: 19 }, "rad", "max"), "K");
  assert.equal(extreme({ Na: 11, Mg: 12, Al: 13, Si: 14 }, "ie", "min"), "Na"); assert.equal(extreme({ H: 1, He: 2, Li: 3, Ne: 10 }, "ie", "max"), "He");
  for (const [a, b] of [[3, 11], [11, 19], [19, 37]]) assert.ok(prop(b, "ie") < prop(a, "ie") && prop(b, "rad") > prop(a, "rad"), "en descendant le groupe 1 : rayon ↑, ionisation ↓");
  assert.ok(Math.abs(deltaEN(11, 17) - 2.23) < 1e-9); assert.ok(Math.abs(deltaEN(1, 17) - 0.96) < 1e-9);
});
test("campagne 16 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c16"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c16.m01", 14), "periodGroup"); assert.equal(c("c16.m02", 7), "groupOld"); assert.equal(c("c16.m03", 4), "groupPeriod");
  assert.equal(c("c16.m04", "Cl"), "trend_en"); assert.equal(c("c16.m05", "Li"), "trend_rad"); assert.equal(c("c16.m06", "Si"), "trend_ie"); assert.equal(c("c16.m09", "Ne"), "trend_ie");
  assert.equal(c("c16.m07", 4.09), "enSum"); assert.equal(c("c16.m08", 5.36), "enSum"); assert.equal(c("c16.m10", 8), "periodShort");
  for (const m of ms.filter((x) => x.goal.type === "extreme")) { assert.deepEqual(m.goal.options, Object.keys(m.goal.zs)); assert.ok(m.goal.options.includes(reactionExpected(m.goal))); }
});
test("campagne 16 : trophées et niveau 21", () => {
  assert.ok(TROPHIES.some((t) => t.id === "trends") && TROPHIES.some((t) => t.id === "c16")); assert.equal(LEVELS[20], 3550);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[15].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("trends") && st.trophies.includes("c16"));
});
