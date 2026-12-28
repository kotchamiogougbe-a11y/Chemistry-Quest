// EQUILIBRIUM ENGINE 001 et campagne 13 : K et Q de H₂ + I₂ ⇌ 2 HI (K = 54 vers 430 °C), concentration à l'équilibre, Le Chatelier, K de la réaction inverse.
import test from "node:test"; import assert from "node:assert/strict";
import { EB_K, ebSolve, kcHI, eqHI, reverseK, shiftDir, shiftWhy } from "../engines/equilibrium-game.js";
import { reactionExpected, checkReaction } from "../engines/reaction.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
import { readFileSync } from "node:fs";
const near = (a, b, e) => Math.abs(a - b) <= e;
test("moteur : K = 54 du laboratoire, calcul exact, source unique", () => {
  assert.equal(EB_K, 54); const x = ebSolve(1, 1, 0); assert.ok(near(x, Math.sqrt(54) / (2 + Math.sqrt(54)), 1e-9));
  assert.ok(near(kcHI(1 - x, 1 - x, 2 * x), 54, 1e-6), "Q = K à l'équilibre calculé"); assert.ok(near(eqHI(1, 1, 0), 1.5721, 1e-4));
  const y = ebSolve(0.2, 0.1, 1.2); assert.ok(y < 0, "Q > K : la réaction recule"); assert.ok(near(kcHI(0.2 - y, 0.1 - y, 1.2 + 2 * y), 54, 1e-6));
  assert.ok(near(reverseK(54), 0.018519, 1e-6));
  const src = readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8");
  assert.ok(!/const EB_K =|function ebSolve\(/.test(src), "le laboratoire lit K et le calcul dans le moteur");
});
test("Le Chatelier", () => {
  assert.equal(shiftDir("q", "hi", 72), "back"); assert.equal(shiftDir("q", "hi", 16), "fwd"); assert.equal(shiftDir("q", "hi", 54), "none");
  assert.equal(shiftDir("addReactant", "hi"), "fwd"); assert.equal(shiftDir("addProduct", "hi"), "back"); assert.equal(shiftDir("heat", "nh3"), "back"); assert.equal(shiftDir("cool", "nh3"), "fwd");
  assert.equal(shiftDir("pressureUp", "nh3"), "fwd"); assert.equal(shiftDir("pressureUp", "hi"), "none"); assert.equal(shiftDir("catalyst", "nh3"), "none");
  assert.throws(() => shiftDir("magie", "hi")); assert.equal(shiftWhy("pressureUp", "hi"), "lcPnone"); assert.equal(shiftWhy("pressureUp", "nh3"), "lcP");
});
test("campagne 13 : 10 missions, réponses acceptées, erreurs reconnues", () => {
  const ms = MISSIONS.filter((m) => m.campaign === "c13"); assert.equal(ms.length, 10);
  for (const m of ms) assert.ok(checkMission(m, reactionExpected(m.goal)).ok, m.id);
  const c = (id, a) => checkReaction(missionById(id), a).why;
  assert.equal(c("c13.m01", 73.5), "noSquare"); assert.equal(c("c13.m01", 0.0185), "kInverted"); assert.equal(c("c13.m02", 60), "noSquare");
  assert.equal(c("c13.m03", "fwd"), "lcQ"); assert.equal(c("c13.m04", 2), "totalHI"); assert.equal(c("c13.m04", 0.786), "noDouble");
  assert.equal(c("c13.m05", "back"), "lcAdd"); assert.equal(c("c13.m06", "fwd"), "lcHeat"); assert.equal(c("c13.m07", "none"), "lcP"); assert.equal(c("c13.m08", "fwd"), "lcPnone");
  assert.equal(c("c13.m09", "fwd"), "lcCat"); assert.equal(c("c13.m10", 54), "sameK"); assert.equal(c("c13.m10", 5), "value");
  assert.ok(checkMission(missionById("c13.m01"), 54).ok); assert.ok(checkMission(missionById("c13.m04"), 1.57).ok); assert.ok(checkMission(missionById("c13.m10"), 0.0185).ok);
  for (const m of ms.filter((x) => x.goal.type === "shift")) assert.deepEqual(m.goal.options, ["fwd", "none", "back"]);
});
test("campagne 13 : trophées et niveau 18", () => {
  assert.ok(TROPHIES.some((t) => t.id === "chatelier") && TROPHIES.some((t) => t.id === "c13")); assert.equal(LEVELS[17], 2800);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[12].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("chatelier") && st.trophies.includes("c13"));
});
