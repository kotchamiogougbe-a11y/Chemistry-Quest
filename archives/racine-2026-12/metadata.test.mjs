/* Fiche de métadonnées par valeur : chaque valeur affichée doit avoir une origine, une source et une confiance cohérentes. */
import test from "node:test";
import assert from "node:assert/strict";
import { PROPERTY_META, ORIGINS, CONFIDENCES, valueMeta, HISTORY, rawValue } from "../data/metadata.js";

const PROPS = Object.keys(PROPERTY_META);
test("chaque propriété a unité, définition et méthode dans les 3 langues, et une source datée", () => {
  for (const p of PROPS) { const M = PROPERTY_META[p];
    assert.ok(typeof M.unit === "string", p);
    for (const k of ["def", "method"]) for (const l of ["fr", "en", "ar"]) assert.ok(M[k][l] && M[k][l].length > 10, `${p}.${k}.${l}`);
    if (M.cond) for (const l of ["fr", "en", "ar"]) assert.ok(M.cond[l], `${p}.cond.${l}`);
    assert.ok((typeof M.source.name === "string" || (M.source.name.fr && M.source.name.en && M.source.name.ar)) && /^\d{4}-\d{2}-\d{2}$/.test(M.source.accessed), p + " source"); }
});
test("chaque valeur des 118 éléments a une origine et une confiance valides ; une valeur absente est « inconnue »", () => {
  for (const p of PROPS) for (let z = 1; z <= 118; z++) { const m = valueMeta(z, p);
    assert.ok(ORIGINS.includes(m.origin), `${p} Z=${z}`);
    if (m.value == null) { assert.equal(m.origin, "unknown"); assert.equal(m.confidence, null); }
    else assert.ok(CONFIDENCES.includes(m.confidence), `${p} Z=${z}`); }
});
test("aucune incertitude inventée : seule l'affinité électronique en a, recopiée de la source, et jamais sans valeur", () => {
  for (const p of PROPS) for (let z = 1; z <= 118; z++) { const m = valueMeta(z, p);
    if (p !== "ea") assert.equal(m.uncertainty, null, `${p} Z=${z}`);
    else if (m.uncertainty != null) { assert.ok(m.value != null, "Z=" + z); assert.ok(m.uncertainty > 0 && m.uncertainty < Math.abs(m.value) + 0.21, "Z=" + z); } }
  assert.equal(valueMeta(9, "ea").uncertainty, 0.0000024);   // F : 3,401 189 8(24) eV
});
test("affinité électronique : anions instables sans valeur ; contestées en confiance faible ; mesures à réviser en confiance moyenne", () => {
  for (const z of [2, 4, 7, 10, 12, 18, 25, 30, 36, 48, 54, 80, 86]) { const m = valueMeta(z, "ea"); assert.equal(m.value, null); assert.ok(m.unbound, "Z=" + z); }
  assert.equal(valueMeta(60, "ea").origin, "contested"); assert.equal(valueMeta(60, "ea").confidence, "low");
  assert.equal(valueMeta(26, "ea").revision, true); assert.equal(valueMeta(26, "ea").confidence, "medium");
  assert.equal(valueMeta(17, "ea").confidence, "high"); assert.equal(valueMeta(81, "ea").value, 0.320053);
});
test("estimations et prédictions : confiance faible", () => {
  assert.equal(valueMeta(110, "dens").origin, "predicted"); assert.equal(valueMeta(110, "dens").confidence, "low");
  assert.equal(valueMeta(88, "dens").origin, "estimated"); assert.equal(valueMeta(88, "dens").confidence, "low");
  assert.equal(valueMeta(8, "en").origin, "calculated"); assert.equal(valueMeta(26, "ie").confidence, "high");
});
test("historique : chaque entrée aboutit bien à la valeur actuelle, avec une raison connue", () => {
  for (const h of HISTORY) {
    assert.deepEqual(rawValue(h.z, h.prop), h.to, `Z=${h.z} ${h.prop}`);
    assert.ok(["gaz", "sublim", "ra", "fr", "year", "added"].includes(h.why), `raison Z=${h.z} ${h.prop} : ${h.why}`); }
});
test("masses sans valeur standard : nombre de masse entier, définition adaptée", () => {
  const m = valueMeta(43, "mass"); assert.ok(Number.isInteger(m.value)); assert.match(m.def.fr, /isotope de référence/);
});
