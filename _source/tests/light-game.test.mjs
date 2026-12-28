// LIGHT ENGINE 001 et campagne 17 : photon (E = hc/λ), fréquence, niveaux de Bohr, ionisation, raies de Balmer comparées aux mesures du NIST.
import test from "node:test"; import assert from "node:assert/strict";
import { photonEV, freqTHz, levelEV, ionEV, lineNm, lineEV, limitNm, series, region, measuredNm, upperFromMeasured } from "../engines/light-game.js";
import { vacuumToAir } from "../engines/hydrogen.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
const near = (a, b, e) => Math.abs(a - b) <= e;
test("photon et niveaux", () => {
  assert.ok(near(photonEV(500), 2.47968, 1e-5)); assert.ok(near(freqTHz(500), 599.585, 1e-3));
  assert.ok(near(levelEV(1), -13.5983, 1e-4)); assert.ok(near(levelEV(2), levelEV(1) / 4, 1e-12)); assert.ok(near(ionEV(1), 13.5983, 1e-4));
  assert.ok(near(lineEV(3, 2), photonEV(lineNm(3, 2)), 1e-12), "E = hc/λ cohérent");
});
test("raies de Balmer : le calcul retrouve les mesures du NIST", () => {
  for (const [up, lo, hi] of [[3, 656, 657], [4, 486, 487], [5, 434, 435], [6, 410, 411]]) { const m = measuredNm(lo, hi), c = vacuumToAir(lineNm(up, 2)); assert.ok(Math.abs(c - m) / m < 2e-5, "n = " + up + " : " + c + " / " + m); assert.equal(upperFromMeasured(m, 2), up); }
  assert.ok(near(limitNm(2), 364.705, 1e-3)); assert.ok(limitNm(2) < lineNm(9, 2));
  assert.equal(series(4, 2), "Balmer"); assert.equal(series(2, 1), "Lyman"); assert.equal(region(lineNm(2, 1)), "uv"); assert.equal(region(lineNm(3, 2)), "vis"); assert.equal(region(lineNm(4, 3)), "ir");
  assert.throws(() => measuredNm(600, 601));
});
test("campagne 17 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c17"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why, ok = (id, a) => checkMission(missionById(id), a).ok;
  assert.ok(ok("c17.m01", 2.48)); assert.equal(c("c17.m01", 0.403), "photonInv"); assert.ok(ok("c17.m02", 600));
  assert.ok(ok("c17.m03", -3.4)); assert.equal(c("c17.m03", 3.4), "bohrSign"); assert.equal(c("c17.m03", -6.8), "bohrN");
  assert.ok(ok("c17.m04", 13.6)); assert.equal(c("c17.m04", -13.6), "ionSign");
  assert.ok(ok("c17.m05", 1.89)); assert.equal(c("c17.m05", 4.91), "levelSum"); assert.equal(c("c17.m05", -1.89), "photonNeg");
  assert.ok(ok("c17.m06", 656.3) && ok("c17.m06", 656.5), "656,3 (air) et 656,5 (vide) acceptés");
  assert.equal(c("c17.m07", "Paschen"), "seriesLow"); assert.equal(c("c17.m08", "vis"), "regionNm");
  assert.ok(ok("c17.m09", 364.6)); assert.equal(c("c17.m09", 656.5), "seriesFirst"); assert.equal(c("c17.m10", 3), "nOneMore"); assert.equal(c("c17.m10", 5), "value");
});
test("campagne 17 : trophées et niveau 22", () => {
  assert.ok(TROPHIES.some((t) => t.id === "balmer") && TROPHIES.some((t) => t.id === "c17")); assert.equal(LEVELS[21], 3800);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[16].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("balmer") && st.trophies.includes("c17"));
});
