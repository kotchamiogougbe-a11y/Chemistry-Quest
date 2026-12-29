import test from "node:test"; import assert from "node:assert/strict";
import { QUEST, QUEST_STEPS, questEmpty, questApply, missionsDone, dailyStep, gemsFrom, FORBIDDEN_METRICS } from "../engines/index.js";
test("missions : cinq missions, étapes aux identifiants uniques", () => {
  assert.equal(QUEST.length, 5); assert.equal(new Set(QUEST_STEPS.map((s) => s.id)).size, QUEST_STEPS.length); });
test("une étape n'est remplie que par l'action correspondante", () => {
  let r = questApply(questEmpty(), { k: "bio", kind: "pep" }); assert.deepEqual(r.newly, ["vivant.pep"]);
  r = questApply(r.state, { k: "bio", kind: "pep" }); assert.deepEqual(r.newly, []);   // pas deux fois
  r = questApply(r.state, { k: "dz", lvl: "noyau" }); assert.deepEqual(r.newly, []);
  r = questApply(r.state, { k: "dz", lvl: "quarks" }); assert.deepEqual(r.newly, ["noyau.quarks"]); });
test("mission terminée quand toutes ses étapes le sont ; l'état d'entrée n'est pas modifié", () => {
  const s0 = questEmpty(); let s = s0, done = [];
  for (const kind of ["pep", "est", "gly", "pde"]) { const r = questApply(s, { k: "bio", kind }); s = r.state; done.push(...r.completed); }
  assert.deepEqual(done, ["vivant"]); assert.equal(missionsDone(s), 1); assert.deepEqual(s0.done, {}); assert.equal(gemsFrom([{ level: 2 }], missionsDone(s)), 3); });
test("trois fiches différentes du dictionnaire", () => {
  let s = questEmpty(); const ids = [];
  for (const f of ["chem.atom", "chem.atom", "chem.ion", "chem.mole"]) { const r = questApply(s, { k: "lex", fiche: f }); s = r.state; ids.push(...r.newly); }
  assert.deepEqual(ids, ["lexique.three"]); });
test("défi du jour : stable pour une date, jamais une étape faite, null quand tout est fait", () => {
  const s = questEmpty(); assert.equal(dailyStep("2026-12-15", s).id, dailyStep("2026-12-15", s).id);
  const d = dailyStep("2026-12-15", s), s2 = { done: { [d.id]: true }, lex: [] }; assert.notEqual(dailyStep("2026-12-15", s2).id, d.id);
  const all = { done: Object.fromEntries(QUEST_STEPS.map((x) => [x.id, true])), lex: [] }; assert.equal(dailyStep("2026-12-15", all), null); });
test("éthique : aucune étape ne mesure le temps, les clics ou les connexions", () => {
  for (const s of QUEST_STEPS) assert.ok(!FORBIDDEN_METRICS.some((f) => JSON.stringify(s).toLowerCase().includes(f)), s.id); });
test("les fiches lues s'accumulent dans l'état même sans étape cochée", () => {
  const r = questApply(questEmpty(), { k: "lex", fiche: "chem.ion" }); assert.deepEqual(r.newly, []); assert.deepEqual(r.state.lex, ["chem.ion"]); });
