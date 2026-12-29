import test from "node:test"; import assert from "node:assert/strict";
import { PROFILES, profileOf, rewardsOn, gemsOn, gemsFrom, FORBIDDEN_METRICS, EXPLOITS, computeExploits } from "../engines/index.js";
test("profils : pédagogique par défaut ; immersif pas encore sélectionnable", () => {
  assert.equal(profileOf(null), "pedago"); assert.equal(profileOf("quest"), "quest"); assert.equal(profileOf("immersive"), "pedago"); assert.equal(profileOf("n'importe"), "pedago");
  assert.deepEqual(PROFILES.map((p) => p.id), ["science", "pedago", "quest", "teacher", "immersive"]); });
test("récompenses : défaut du profil, mais le choix explicite l'emporte toujours", () => {
  assert.equal(rewardsOn("science", null), false); assert.equal(rewardsOn("teacher", null), false); assert.equal(rewardsOn("pedago", null), true);
  assert.equal(rewardsOn("science", "on"), true); assert.equal(rewardsOn("quest", "off"), false);
  assert.equal(gemsOn("quest", null), true); assert.equal(gemsOn("quest", "off"), false); assert.equal(gemsOn("pedago", null), false); });
test("gemmes : une par palier atteint, rien pour un exploit inconnu", () => {
  const list = computeExploits({ value: { visited: 31, mols: 1, deep: 0 }, total: { visited: 118 }, known: {} }).filter((e) => ["table", "mols", "journey"].includes(e.id));
  assert.equal(gemsFrom(list), 2 + 1 + 0); assert.equal(gemsFrom([{ level: 3, known: false }]), 0); assert.equal(gemsFrom(null), 0); });
test("éthique : aucun exploit ne mesure le temps, les clics ou les connexions", () => {
  for (const e of EXPLOITS) assert.ok(!FORBIDDEN_METRICS.some((f) => e.metric.toLowerCase().includes(f)), e.id + " : " + e.metric); });
