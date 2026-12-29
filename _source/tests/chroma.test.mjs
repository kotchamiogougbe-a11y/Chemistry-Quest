// Chromatographie (engines/chroma.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import * as C from "../engines/chroma.js";
test("Rf : rapport de deux distances, entre 0 et 1", () => { assert.equal(C.rf(30, 60), 0.5); assert.equal(C.rf(0, 60), 0); assert.equal(C.rf(60, 60), 1); assert.equal(C.rf(61, 60), null); assert.equal(C.rf(5, 0), null); });
test("valeurs publiées recopiées exactement", () => {
  assert.deepEqual(C.CHR_SOLV.a, { car: [0.93, 0.93], pheo: [0.55, 0.55], cha: [0.47, 0.47], chb: [0.42, 0.42], xan: [0.4, 0.4] });
  assert.deepEqual(C.CHR_SOLV.b, { car: [0.98, 0.98], cha: [0.59, 0.59], chb: [0.42, 0.42], xan: [0.15, 0.35] });
});
test("le Rf ne dépend pas de la durée : même rapport pour tout trajet du solvant", () => {
  for (const s of ["a", "b"]) for (const f of [5, 20, 47, 65]) for (const p of C.chrSpots(s, f)) { assert.ok(Math.abs(C.rf(p.lo, f) - C.CHR_SOLV[s][p.k][0]) < 1e-12); assert.ok(p.hi <= f); }
});
test("séparer chlorophylle b et xanthophylles : seul le changement de solvant réussit", () => {
  assert.equal(C.chrTry(null).ok, false);
  assert.deepEqual(Object.keys(C.CHR_TRY).map((k) => [k, C.chrTry(k).ok]), [["longer", false], ["more", false], ["solvent", true]]);
  assert.ok(C.chrTry("longer").gap > C.chrTry(null).gap); assert.ok(C.chrTry("more").gap < C.chrTry(null).gap);
});
test("plaque : chaque mauvais choix est signalé, le bon réglage est unique", () => {
  let ok = 0; for (const line of C.CHR_SETUP.line) for (const level of C.CHR_SETUP.level) for (const lid of C.CHR_SETUP.lid) if (!C.chrPlate({ line, level, lid }).length) ok++;
  assert.equal(ok, 1); assert.deepEqual(C.chrPlate({ line: "ink", level: "above", lid: "open" }), ["level", "line", "lid"]);
});
test("stylos : quatre mélanges différents, taches d'une même piste bien séparées", () => {
  assert.equal(new Set(C.CHR_PENS.map((p) => [...p].sort().join())).size, 4);
  for (let i = 0; i < 4; i++) { const s = C.chrInk(i, C.CHR_FRONT); for (const a of s) for (const b of s) if (a !== b) assert.ok(C.chrGap(a, b) > 0); }
});
test("feuille : la lecture au millimètre donne un Rf accepté et désigne le bon pigment", () => {
  for (const k of C.CHR_ASK) { const d = C.chrRead(k); for (const e of [-0.5, 0, 0.5]) { const v = Math.round((d + e) / C.CHR_FRONT * 100) / 100; assert.equal(C.chrCheckRf(k, v), "ok", k + v); assert.equal(C.chrNearest(v), k); } }
  assert.equal(C.chrCheckRf("cha", 60 / 28), "inverse"); assert.equal(C.chrCheckRf("cha", 28), "gt1"); assert.equal(C.chrCheckRf("cha", 0.9), "no"); assert.equal(C.chrCheckRf("cha", NaN), "none");
});
test("sauvegarde abîmée : rien d'inventé", () => { assert.deepEqual(C.chrLoad(null), []); assert.deepEqual(C.chrLoad({ done: ["leaf", "x", "plate"] }), ["plate", "leaf"]); });
