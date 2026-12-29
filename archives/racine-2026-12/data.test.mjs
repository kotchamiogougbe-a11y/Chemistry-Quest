/* Cohérence des données des éléments (data/elements.js).
   L'empreinte ci-dessous change dès qu'une valeur change : toute modification doit alors être documentée
   dans SOURCES-DONNEES.md (« Journal des modifications »), puis l'empreinte mise à jour ici. */
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { ELDATA, IE1, RVDW, ESTIM, SUBLIM, dataStatus } from "../data/elements.js";
import { EA, EA_U, EA_S, EA_DAG, RCOV, RCOV_S, IEN } from "../data/extended.js";
const FINGERPRINT_EXT = "2cee2b69169ce84b";   // données étendues vérifiées le 8 décembre 2026

const FINGERPRINT = "8972c2b4236ba0b5";   // données vérifiées en version 0.99.26 (décembre 2026)

test("118 éléments dans chaque tableau", () => {
  assert.equal(ELDATA.length, 118); assert.equal(IE1.length, 118); assert.equal(RVDW.length, 118);
});
test("types : masse > 0, températures et densité numériques ou null, année entière ou null", () => {
  ELDATA.forEach((r, i) => {
    assert.ok(r[0] > 0, "masse Z=" + (i + 1));
    for (const k of [1, 2, 3, 4]) assert.ok(r[k] === null || Number.isFinite(r[k]), `col ${k} Z=${i + 1}`);
    assert.ok(r[6] === null || Number.isInteger(r[6]), "année Z=" + (i + 1));
  });
});
test("ordre physique : fusion < ébullition quand les deux sont connues", () => {
  ELDATA.forEach((r, i) => { if (r[1] != null && r[2] != null && !SUBLIM[i + 1]) assert.ok(r[1] < r[2], "Z=" + (i + 1)); });
});
test("chaque valeur marquée « estimé » ou « prédit » existe bien", () => {
  for (const [z, f] of Object.entries(ESTIM)) { const r = ELDATA[z - 1]; if (f.includes("m")) assert.ok(r[1] != null, "fusion Z=" + z); if (f.includes("d")) assert.ok(r[3] != null, "densité Z=" + z); }
});
test("aucune masse volumique d'un élément Z ≥ 104 n'est présentée comme mesurée", () => {
  for (let z = 104; z <= 118; z++) if (ELDATA[z - 1][3] != null) assert.notEqual(dataStatus(z, "dens"), "m", "Z=" + z);
});
test("statuts : électronégativité et rayon de van der Waals = « modèle »", () => {
  assert.equal(dataStatus(8, "en"), "o"); assert.equal(dataStatus(8, "rad"), "o"); assert.equal(dataStatus(26, "dens"), "m");
});
test("empreinte des données : toute modification doit être documentée", () => {
  const fp = createHash("sha256").update(JSON.stringify({ ELDATA, IE1, RVDW, ESTIM, SUBLIM })).digest("hex").slice(0, 16);
  assert.equal(fp, FINGERPRINT, "les données ont changé : documenter la modification dans SOURCES-DONNEES.md puis mettre à jour l'empreinte (" + fp + ")");
});

test("données étendues : 118 entrées, statut cohérent avec la présence d'une valeur", () => {
  for (const A of [EA, EA_U, EA_S, EA_DAG, RCOV, RCOV_S, IEN]) assert.equal(A.length, 118);
  EA.forEach((v, i) => { const s = EA_S[i]; if (v == null) assert.ok(s === "u" || s === null, "AE Z=" + (i + 1)); else { assert.ok(["m", "c", "e", "p"].includes(s), "AE Z=" + (i + 1)); assert.ok(v > 0); } });
  RCOV.forEach((v, i) => assert.equal(v == null, RCOV_S[i] == null, "rayon Z=" + (i + 1)));
});
test("énergies d'ionisation successives : toujours croissantes (loi physique), la première égale à celle des fiches", () => {
  IEN.forEach((row, i) => { const v = row.filter((x) => x != null); for (let k = 1; k < v.length; k++) assert.ok(v[k] > v[k - 1], "Z=" + (i + 1));
    if (row[0] != null && IE1[i] != null) assert.ok(Math.abs(row[0] - IE1[i]) / IE1[i] < 0.005, "IE1 Z=" + (i + 1)); });
});
test("rayon covalent : décroît le long de la période 2 (Li → F ; le néon, estimé, fait exception), croît dans le groupe 1 (Li → Cs)", () => {
  for (let z = 3; z < 9; z++) assert.ok(RCOV[z] < RCOV[z - 1], "Z=" + (z + 1));
  const g1 = [3, 11, 19, 37, 55].map((z) => RCOV[z - 1]); for (let k = 1; k < g1.length; k++) assert.ok(g1[k] > g1[k - 1]);
});
test("empreinte des données étendues : toute modification doit être documentée", () => {
  const fp = createHash("sha256").update(JSON.stringify({ EA, EA_U, EA_S, EA_DAG, RCOV, RCOV_S, IEN })).digest("hex").slice(0, 16);
  assert.equal(fp, FINGERPRINT_EXT, "données étendues modifiées : documenter puis mettre à jour l'empreinte (" + fp + ")");
});
