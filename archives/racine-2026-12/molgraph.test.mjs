// MOLECULAR ENGINE 001 — espace multi-espèces (engines/molgraph.js), d'après les tests d'acceptation du cahier Consolidation 003 (§22).
import { test } from "node:test";
import assert from "node:assert/strict";
import { molComponents, molSub, molRemove, molMerge, molDuplicate, molInventory, molBox, MOL_MAX_ATOMS } from "../engines/molgraph.js";

const methane = { atoms: [{ el: "C", x: 0, y: 0 }], bonds: [] };                       // hydrogènes implicites
const water = { atoms: [{ el: "O", x: 0, y: 0 }], bonds: [] };
const ethanol = { atoms: [{ el: "C", x: 0, y: 0 }, { el: "C", x: 1, y: 0 }, { el: "O", x: 2, y: 0 }], bonds: [{ a: 0, b: 1, o: 1 }, { a: 1, b: 2, o: 1 }] };
const key = (s) => s.atoms.map((a) => a.el).sort().join("") + ":" + s.bonds.length;

test("ajouter plusieurs méthanes sans remplacer les précédents", () => {
  let w = { atoms: [], bonds: [] };
  w = molMerge(w, methane, 1).m; w = molMerge(w, methane, 1).m; w = molMerge(w, methane, 3).m;
  assert.equal(w.atoms.length, 5); assert.equal(molComponents(w).length, 5);
  const inv = molInventory(w, key); assert.equal(inv.length, 1); assert.equal(inv[0].comps.length, 5);
});

test("eau, éthanol et méthane ensemble : espèces distinctes, rien n'est relié", () => {
  let w = molMerge({ atoms: [], bonds: [] }, water, 2).m; w = molMerge(w, ethanol, 1).m; w = molMerge(w, methane, 1).m;
  assert.equal(w.bonds.length, 2);                     // seulement les liaisons internes de l'éthanol
  assert.deepEqual(molInventory(w, key).map((g) => g.comps.length), [2, 1, 1]);
  const B = molBox(w); assert.ok(B.w > 0);              // les copies ne sont pas empilées au même endroit
  const pos = new Set(w.atoms.map((a) => a.x.toFixed(2) + "," + a.y.toFixed(2))); assert.equal(pos.size, w.atoms.length);
});

test("dupliquer une espèce et l'extraire : structure identique, indices renumérotés", () => {
  let w = molMerge({ atoms: [], bonds: [] }, ethanol, 1).m;
  w = molDuplicate(w, molComponents(w)[0]).m;
  const cs = molComponents(w); assert.equal(cs.length, 2);
  const s = molSub(w, cs[1]); assert.deepEqual(s.atoms.map((a) => a.el), ["C", "C", "O"]); assert.deepEqual(s.bonds.map((b) => [b.a, b.b]), [[0, 1], [1, 2]]);
});

test("retirer une espèce laisse les autres intactes", () => {
  let w = molMerge(molMerge({ atoms: [], bonds: [] }, ethanol, 1).m, water, 1).m;
  w = molRemove(w, molComponents(w)[0]);
  assert.equal(w.atoms.length, 1); assert.equal(w.atoms[0].el, "O"); assert.equal(w.bonds.length, 0);
});

test("relier deux espèces en fait une seule (construction continue), et la séparer en refait deux", () => {
  let w = molMerge(molMerge({ atoms: [], bonds: [] }, methane, 1).m, methane, 1).m;
  w.bonds.push({ a: 0, b: 1, o: 1 }); assert.equal(molComponents(w).length, 1);   // éthane
  w.bonds = []; assert.equal(molComponents(w).length, 2);
});

test("limite de l'appareil : n'ajoute que ce qui tient et le dit", () => {
  const r = molMerge({ atoms: [], bonds: [] }, ethanol, 10, { max: 20 });
  assert.equal(r.m.atoms.length, 18); assert.equal(r.refused, 4); assert.ok(MOL_MAX_ATOMS >= 200);
});

test("le mode « atomes libres » et les autres propriétés des atomes sont conservés", () => {
  const w = molMerge({ atoms: [], bonds: [], free: true }, { atoms: [{ el: "N", x: 0, y: 0, q: 1 }], bonds: [] }, 2).m;
  assert.equal(w.free, true); assert.equal(w.atoms[1].q, 1); assert.equal(molSub(w, [1]).free, true);
});
