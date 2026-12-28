// MOLECULAR ENGINE 002 : l'extraction du 19 décembre 2026 ne change rien (empreintes figées des 141 molécules de la bibliothèque),
// et quelques vérifications scientifiques de base.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { MOLLIB, molFormula, molKey, molKey2, molMass, molValidate, molMake, molOver, molFind, MOL_CHALLENGES, chOk, molClone, molAddH } from "../engines/molecule.js";
const snap = JSON.parse(fs.readFileSync(new URL("./fixtures/molecule-snapshot.json", import.meta.url)));
test("empreintes, formules et masses identiques à l'instantané pour toute la bibliothèque", () => {
  assert.deepEqual(Object.keys(MOLLIB).sort(), Object.keys(snap).sort());
  for (const [id, e] of Object.entries(MOLLIB)) { const s = snap[id]; assert.equal(molFormula(e.m), s.f, id); assert.equal(molKey(e.m), s.k, id); assert.equal(molKey2(e.m), s.k2, id); assert.equal(+molMass(e.m).toFixed(3), s.M, id); } });
test("formules de référence", () => {
  const f = (id) => molFormula(MOLLIB[id].m);
  assert.equal(f("h2o"), "H₂O"); assert.equal(f("co2"), "CO₂"); assert.equal(f("ch4"), "CH₄"); assert.equal(f("ethanol"), "C₂H₆O"); assert.equal(f("acetic"), "C₂H₄O₂"); assert.equal(f("benzene"), "C₆H₆"); });
test("éthanol et méthoxyméthane : même formule, empreintes différentes", () => {
  const eth = MOLLIB.ethanol.m, dme = molMake([["C", 0, 0], ["O", 1, 0], ["C", 2, 0]], [[0, 1], [1, 2]]);
  assert.equal(molFormula(dme), "C₂H₆O"); assert.notEqual(molKey2(dme), molKey2(eth)); });
test("valence dépassée détectée (carbone à 5 liaisons)", () => {
  const bad = molMake([["C", 0, 0], ["H", 1, 0], ["H", -1, 0], ["H", 0, 1], ["H", 0, -1], ["H", 1, 1]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]]); bad.free = true;
  assert.ok(molOver(bad, 0)); });
test("les solutions de référence des défis existants sont acceptées", () => {
  for (const c of MOL_CHALLENGES.filter((x) => x.target)) assert.ok(chOk(c, molClone(MOLLIB[c.target].m)), c.id); });
