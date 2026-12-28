import test from "node:test"; import assert from "node:assert/strict";
import { LEARN_DELAYS, learnDay, learnPathId, learnPathOf, learnReview, learnClean, learnSeed, learnPlan, learnReport, learnSeedMissions, learnMissionId, learnDayOfText } from "../engines/index.js";
const rng = (s) => () => (s = (s * 48271) % 2147483647) / 2147483647;
test("révisions : les délais s'allongent, et la preuve est le délai réel", () => {
  let d = 100, m; for (let i = 0; i < 7; i++) { m = learnReview(m, true, d); assert.equal(m.box, Math.min(6, i + 1)); assert.equal(m.due - d, LEARN_DELAYS[Math.min(5, i)]); d = m.due; } assert.equal(m.proof, 90); });
test("révisions : une bonne réponse en avance ne fait pas avancer ; une erreur revient le lendemain", () => {
  const a = learnReview(learnReview(undefined, true, 10), true, 11), b = learnReview(a, true, 12); assert.equal(b.box, a.box); assert.equal(b.due, a.due);
  assert.deepEqual(learnReview(b, false, 13), { box: 0, due: 14, last: 13, ok: false, proof: 0 }); });
test("révisions : bornes tenues pour 3000 suites de réponses, même si l'horloge recule", () => { const r = rng(5);
  for (let t = 0; t < 3000; t++) { let m; for (let i = 0; i < 12; i++) { m = learnReview(m, r() < 0.6, Math.floor(r() * 400)); assert.ok(m.box >= 0 && m.box <= 6 && m.proof >= 0); assert.deepEqual(learnClean({ "path:water.atom": m })["path:water.atom"], m); } } });
test("révisions : sauvegarde abîmée ignorée sans erreur", () => { for (const x of [null, 3, "x", [], { "path:water.atom": 5 }, { "<b>": { box: 1, due: 1, last: 1 } }, { "path:water.atom": { box: 99, due: 1, last: 1 } }]) assert.deepEqual(learnClean(x), {}); });
test("révisions : les anciennes réponses sont reprises, à revoir aujourd'hui, sans écraser ni prétendre", () => {
  const s0 = { "path:water.atom": { box: 3, due: 40, last: 33, ok: true, proof: 7 } }, s = learnSeed(s0, { water: { atom: 2, ice: 0 }, salt: { ions: 1 } }, 35);
  assert.deepEqual(s["path:water.atom"], s0["path:water.atom"]); assert.deepEqual(s["path:water.ice"], { box: 1, due: 35, last: 35, ok: true, proof: 0 }); assert.equal(s["path:salt.ions"].ok, false); assert.equal(Object.keys(s0).length, 1);
  assert.equal(learnReport(s, Object.keys(s), 35).lasting, 1); });
test("révisions : une séance ne répète rien, passe d'abord ce qui est dû, et ignore les questions retirées", () => { const r = rng(9);
  for (let t = 0; t < 500; t++) { const s = {}; for (let i = 0; i < 1 + Math.floor(r() * 20); i++) s[`path:a.s${i}`] = { box: Math.floor(r() * 7), due: Math.floor(r() * 60), last: 0, ok: true, proof: 0 };
    const known = Object.keys(s).filter(() => r() < 0.8), P = learnPlan(s, known, 30, 6, r), due = known.filter((i) => s[i].due <= 30).length;
    assert.equal(new Set(P.map((x) => x.id)).size, P.length); assert.ok(P.every((x) => known.includes(x.id))); assert.equal(P.filter((x) => x.why === "due").length, Math.min(6, due)); assert.equal(P.length, Math.min(6, known.length)); } });
test("révisions : identifiants réversibles ; le jour change à minuit local", () => {
  assert.deepEqual(learnPathOf(learnPathId("water", "ice")), { pid: "water", k: "ice" }); assert.equal(learnPathOf("autre"), null);
  assert.equal(learnDay(new Date(2026, 11, 29, 0, 1)) - learnDay(new Date(2026, 11, 28, 23, 59)), 1); });
test("révisions : les missions réussies reviennent, avec leur vraie date ; une mission aidée reste fragile", () => {
  const d = learnDayOfText("2026-12-20"), s = learnSeedMissions({}, { a1: { hints: 0, tries: 1, at: "2026-12-20" }, a2: { hints: 1, tries: 1, at: "2026-12-20" }, a3: { hints: 0, tries: 3, at: "" }, a4: { hints: 0, tries: 1, at: "2099-01-01" } }, d + 5);
  assert.equal(s["mission:a1"].due, d + 1); assert.equal(s["mission:a1"].ok, true); assert.equal(s["mission:a2"].ok, false); assert.equal(s["mission:a3"].last, d + 5); assert.equal(s["mission:a4"].last, d + 5);
  assert.deepEqual(learnClean(s), s); assert.equal(learnDay(new Date(2026, 11, 20, 12)), d); assert.deepEqual(learnSeedMissions(s, { a1: { hints: 5 } }, d + 9), s); });
test("révisions : chaque mission du jeu a un identifiant que la mémoire accepte", async () => { let MISSIONS = []; try { ({ MISSIONS } = await import("../engines/game.js")); } catch (e) { return; }   // versions sans le jeu
  for (const m of MISSIONS) { const s = { [learnMissionId(m.id)]: learnReview(undefined, true, 5) }; assert.deepEqual(learnClean(s), s); } });
