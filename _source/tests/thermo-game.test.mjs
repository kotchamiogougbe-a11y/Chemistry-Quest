// THERMO ENGINE 001 et campagne 12 : énergies de liaison, calorimétrie, enthalpie molaire, loi de Hess (CODATA), ΔG = ΔH − TΔS ; erreurs typiques reconnues.
import test from "node:test"; import assert from "node:assert/strict";
import { TH_BE, TH_RX, TH_G, DF_H, bondDH, bondDHnoCoef, heatQ, molarDH, hessDiff, scaleDH, gibbs, crossT } from "../engines/thermo-game.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
import { readFileSync } from "node:fs";
const near = (a, b, e) => Math.abs(a - b) <= e;
test("données : identiques à celles du laboratoire 0.99.31, CODATA pour la loi de Hess", () => {
  assert.equal(TH_BE["H–Cl"], 431); assert.equal(TH_BE["C=O"], 799); assert.equal(TH_RX.h2o.exp, -484); assert.deepEqual(TH_G.caco3, [178.3, 160.6]);
  assert.deepEqual(DF_H, { co2: -393.51, co: -110.53 });
  const src = readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8");
  assert.ok(!/const TH_BE =|const TH_RX =|const TH_G =/.test(src), "le laboratoire lit ses données dans le moteur (source unique)");
});
test("formules de thermochimie", () => {
  assert.equal(bondDH("hcl"), -183); assert.equal(bondDH("ch4"), -802); assert.equal(bondDHnoCoef("hcl"), 248);
  assert.ok(near(heatQ(200, 4.18, 10), 8.36, 1e-9)); assert.ok(near(molarDH(2.8, 0.05), -56, 1e-9)); assert.ok(near(hessDiff(-393.51, -282.98), -110.53, 1e-9));
  assert.equal(scaleDH(-484, -0.5), 242); assert.ok(near(gibbs(-92.2, -198.7, 25), -32.958, 0.001)); assert.ok(near(crossT(40.7, 109), 100.24, 0.01));
  assert.ok(near(gibbs(TH_G.caco3[0], TH_G.caco3[1], crossT(...TH_G.caco3)), 0, 1e-9), "ΔG = 0 à la température de basculement");
  for (const k of Object.keys(TH_RX)) assert.ok(Math.abs(bondDH(k) - TH_RX[k].exp) / Math.abs(TH_RX[k].exp) < 0.25, "estimation proche de la valeur tabulée : " + k);
});
test("campagne 12 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c12"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c12.m01", 183), "signFlip"); assert.equal(c("c12.m01", 248), "noCoef"); assert.equal(c("c12.m02", 802), "signFlip"); assert.equal(c("c12.m02", -351), "noCoef");
  assert.equal(c("c12.m03", 8360), "unitsJ"); assert.equal(c("c12.m03", 257.6), "kelvinT"); assert.equal(c("c12.m03", 0.0418), "noMass");
  assert.equal(c("c12.m04", 56), "signFlip"); assert.equal(c("c12.m04", 0.14), "qTimesN");
  assert.equal(c("c12.m05", -676.5), "hessAdd"); assert.equal(c("c12.m05", 110.5), "signFlip");
  assert.equal(c("c12.m06", -242), "signFlip"); assert.equal(c("c12.m06", 484), "noScale");
  assert.equal(c("c12.m07", 59150), "unitsS"); assert.equal(c("c12.m07", -87.2), "gibbsC"); assert.equal(c("c12.m08", 174.3), "gibbsC");
  assert.equal(c("c12.m09", 373.4), "crossK"); assert.equal(c("c12.m09", 0.373), "unitsS"); assert.equal(c("c12.m10", 1110), "crossK"); assert.equal(c("c12.m10", 500), "value");
  for (const [id, a] of [["c12.m01", "−183"], ["c12.m05", -110.5], ["c12.m07", -33], ["c12.m08", 130], ["c12.m09", 100], ["c12.m10", 837]]) assert.ok(checkMission(missionById(id), typeof a === "string" ? -183 : a).ok, id);
});
test("campagne 12 : trophées et niveau 17", () => {
  assert.ok(TROPHIES.some((t) => t.id === "hess") && TROPHIES.some((t) => t.id === "c12")); assert.equal(LEVELS[16], 2550);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[11].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("hess") && st.trophies.includes("c12"));
});
