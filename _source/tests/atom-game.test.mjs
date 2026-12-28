// ATOM ENGINE 001 et campagne 14 : nucléons, ions, masse moyenne (abondances NIST/IUPAC), couches (Z ≤ 20), désintégrations α et β⁻, énergie de liaison (AME).
import test from "node:test"; import assert from "node:assert/strict";
import { neutrons, ionElectrons, avgMassApprox, plainMean, shellsSimple, valence, ionCharge, alphaDaughter, betaMinusDaughter, bindingPerNucleon } from "../engines/atom-game.js";
import { NATURAL_ABUND, B_MEASURED } from "../data/isotopes.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
import { readFileSync } from "node:fs";
const near = (a, b, e) => Math.abs(a - b) <= e;
test("données isotopiques : source unique", () => {
  const src = readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8");
  assert.ok(!/const NATURAL_ABUND =|const B_MEASURED =/.test(src), "l'application lit les tables dans data/isotopes.js");
  assert.deepEqual(NATURAL_ABUND[17], { 35: 75.8, 37: 24.2 }); assert.equal(B_MEASURED["26-56"], 492.254); assert.equal(B_MEASURED["92-238"], 1801.69);
  for (const z of Object.keys(NATURAL_ABUND)) { const t = Object.values(NATURAL_ABUND[z]).reduce((a, b) => a + b, 0); assert.ok(near(t, 100, 0.6), "abondances ≈ 100 % pour Z = " + z + " (" + t + ")"); }
});
test("formules de l'atome", () => {
  assert.equal(neutrons(13, 27), 14); assert.equal(ionElectrons(26, 3), 23); assert.equal(ionElectrons(8, -2), 10);
  assert.ok(near(avgMassApprox(17), 35.484, 1e-9)); assert.equal(plainMean(17), 36);
  assert.deepEqual(shellsSimple(16), [2, 8, 6]); assert.deepEqual(shellsSimple(20), [2, 8, 8, 2]); assert.throws(() => shellsSimple(26));
  assert.equal(valence(16), 6); assert.equal(ionCharge(17), -1); assert.equal(ionCharge(12), 2); assert.equal(ionCharge(11), 1); assert.equal(ionCharge(8), -2); assert.equal(ionCharge(18), 0); assert.throws(() => ionCharge(6));
  assert.deepEqual(alphaDaughter(92, 238), { Z: 90, A: 234 }); assert.deepEqual(betaMinusDaughter(6, 14), { Z: 7, A: 14 });
  assert.ok(near(bindingPerNucleon("26-56"), 8.7903, 1e-4)); assert.ok(bindingPerNucleon("26-56") > bindingPerNucleon("92-238") && bindingPerNucleon("26-56") > bindingPerNucleon("2-4"), "le fer plus lié par nucléon que l'uranium et l'hélium");
  assert.throws(() => bindingPerNucleon("99-999"));
});
test("campagne 14 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c14"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c14.m01", 27), "nucleonsA"); assert.equal(c("c14.m01", 40), "addZA"); assert.equal(c("c14.m01", 15), "value");
  assert.equal(c("c14.m02", 29), "chargeSign"); assert.equal(c("c14.m02", 26), "ignoreCharge");
  assert.equal(c("c14.m03", 36), "plainMean"); assert.ok(checkMission(missionById("c14.m03"), 35.5).ok); assert.ok(checkMission(missionById("c14.m03"), 35.45).ok, "la masse réelle 35,45 est acceptée");
  assert.equal(c("c14.m04", 16), "allElectrons"); assert.equal(c("c14.m05", 1), "ionSignOnly"); assert.equal(c("c14.m05", 7), "ionLose"); assert.equal(c("c14.m06", -6), "ionLose");
  assert.equal(c("c14.m07", 236), "alphaA2"); assert.equal(c("c14.m07", 238), "decayNoChange"); assert.equal(c("c14.m08", 94), "alphaAdd"); assert.equal(c("c14.m08", 88), "alphaZ4");
  assert.equal(c("c14.m09", 5), "betaMinus"); assert.equal(c("c14.m09", 6), "decayNoChange");
  assert.equal(c("c14.m10", 492.254), "noDivideA"); assert.equal(c("c14.m10", 18.93), "divZ"); assert.ok(checkMission(missionById("c14.m10"), 8.79).ok);
});
test("campagne 14 : trophées et niveau 19", () => {
  assert.ok(TROPHIES.some((t) => t.id === "decay") && TROPHIES.some((t) => t.id === "c14")); assert.equal(LEVELS[18], 3050);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[13].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("decay") && st.trophies.includes("c14"));
});
