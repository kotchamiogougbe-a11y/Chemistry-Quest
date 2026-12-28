import test from "node:test"; import assert from "node:assert/strict";
import { learnDetour, learnMissionId } from "../engines/index.js";
import { MOLLIB, molClone, molAddH, molMake, molNorm } from "../engines/molecule.js"; import { molMerge } from "../engines/molgraph.js";
import { defiState, defiWrite, defiRead, defiClues, defiSame, defiCheck, defiCode, defiParse, DEFI_KEYS, DEFI_ATOMS } from "../engines/defi.js";
import { MISSIONS, CAMPAIGNS } from "../engines/game.js";
const lib = Object.values(MOLLIB), small = lib.filter((e) => (molNorm(e.m) || e.m).atoms.length <= DEFI_ATOMS), free = (m) => { const n = molClone(m); molAddH(n); n.free = true; return n; };
test("défi : toute molécule de la bibliothèque assez petite survit au passage par un lien", () => { let n = 0; for (const e of small) { const t = defiWrite(e.m); if (t === null) continue; n++; assert.match(t, /^[A-Za-z0-9_.-]+$/); const r = defiRead(t); assert.ok(r, e.id); assert.ok(defiSame(r, e.m), e.id); assert.deepEqual(defiClues(r), defiClues(e.m), e.id); } assert.ok(n > 80, n); });
test("défi : l'auteur réussit son défi, avec hydrogènes automatiques ou placés un à un", () => { for (const e of small) { if (defiWrite(e.m) === null) continue; const keys = Object.keys(defiClues(e.m)); assert.ok(defiCheck(e.m, keys, e.m).done, e.id); if (e.m.atoms.length < 14) assert.ok(defiCheck(e.m, keys, free(e.m)).done, e.id + " libre"); } });
test("défi : une autre molécule qui vérifie les indices est acceptée ; un indice de plus la sépare", () => {
  const eth = MOLLIB.ethanol.m, dme = lib.find((e) => e.id !== "ethanol" && defiClues(e.m).f === defiClues(eth).f); assert.ok(dme); assert.ok(defiCheck(eth, ["f"], dme.m).done); assert.ok(!defiSame(eth, dme.m));
  const r = defiCheck(eth, ["f", "g"], dme.m); assert.deepEqual(r.ok, [true, false]); assert.equal(r.done, false); });
test("défi : valeurs connues", () => { const c = defiClues(MOLLIB.benzene.m); assert.equal(c.f, "C₆H₆"); assert.equal(c.r, 1); assert.equal(c.b, "3,0"); assert.equal(c.w, "78.1"); assert.equal(c.n, "benzene"); assert.equal(defiClues(MOLLIB.h2o.m).f, "H₂O"); assert.equal(defiClues(MOLLIB.h2o.m).r, undefined); });
test("défi : dessin vide, en cours, impossible ou multiple : jamais réussi", () => {
  const w = MOLLIB.h2o.m; assert.equal(defiCheck(w, ["f"], { atoms: [], bonds: [] }).state, "empty"); assert.equal(defiCheck(w, ["f"], { atoms: [{ el: "O", x: 0, y: 0 }], bonds: [], free: true }).state, "open");
  assert.equal(defiState(molMake([["O", 0, 0], ["C", 1, 0], ["C", 2, 0], ["C", 3, 0]], [[0, 1, 2], [0, 2, 1], [0, 3, 1]])), "over"); const two = molMerge({ atoms: [], bonds: [] }, w, 2).m; assert.equal(defiState(two), "many"); assert.equal(defiWrite(two), null); });
test("défi : un lien abîmé ou piégé n'est pas un défi", () => {
  for (const t of ["", "x", "C0_0", "C0_0__", "____f", "C0_0____z", "<img src=x>____f", "C0_0.C9_0__0-1-4__f", "C0_0.C9_0__0-5-1__f", "C0_0.C9_0__0-1-1.1-0-1__f", "C0_0.C90_0____f", "Zz0_0____f", "C0_0____f__f", "O0_0.C9_0.C9_9.C0_9__0-1-2.0-2-1.0-3-1__f", "C0_0.".repeat(60) + "C0_0____f", null, 5]) assert.equal(defiParse(t), null, String(t));
  assert.equal(defiParse(defiCode(MOLLIB.ch4.m, ["f"])).target.atoms.length, 1); const c = defiCode(MOLLIB.ethanol.m, ["f", "g"]), p = defiParse(c); assert.deepEqual(p.keys, ["f", "g"]); assert.ok(defiSame(p.target, MOLLIB.ethanol.m)); assert.equal(defiParse(defiCode(MOLLIB.ethanol.m, DEFI_KEYS)).keys.length, 3); });

const NEEDS = { c3: ["c2"], c5: ["c1"], c11: ["c10", "c5"] }, M = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [learnMissionId(k), v])), good = { box: 2, due: 90, last: 50, ok: true, proof: 3 }, bad = { box: 0, due: 90, last: 50, ok: false, proof: 0 };
const det = (id, done, store) => learnDetour(id, MISSIONS, NEEDS, Object.fromEntries(done.map((d) => [d, {}])), M(store), 60);
test("détour : la mission d'avant la plus fragile, puis l'appui, puis rien", () => {
  assert.deepEqual(det("c5.m04", ["c5.m01", "c5.m02", "c5.m03"], { "c5.m01": bad, "c5.m02": good, "c5.m03": { ...good, due: 55 } }), { id: "c5.m01", why: "again" });
  assert.deepEqual(det("c5.m03", ["c5.m01", "c5.m02", "c1.m01", "c1.m02"], { "c5.m01": good, "c5.m02": good, "c1.m01": good, "c1.m02": bad }), { id: "c1.m02", why: "again" });
  assert.deepEqual(det("c5.m01", ["c1.m01"], { "c1.m01": good }), { id: "c1.m02", why: "first" }); assert.equal(det("c1.m01", [], {}), null); assert.equal(det("rien", [], {}), null);
  const all = CAMPAIGNS[1].missions.map((m) => m.id); assert.equal(det("c3.m01", all, Object.fromEntries(all.map((i) => [i, good]))), null); });
test("détour : jamais la mission elle-même ni une mission qui vient après", () => { const ids = MISSIONS.map((m) => m.id); let s = 7; const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let t = 0; t < 2000; t++) { const id = ids[Math.floor(r() * ids.length)], done = ids.filter(() => r() < 0.5), D = det(id, done, Object.fromEntries(done.map((d) => [d, r() < 0.5 ? good : bad]))); if (!D) continue; assert.notEqual(D.id, id); const a = MISSIONS.find((m) => m.id === id), b = MISSIONS.find((m) => m.id === D.id); if (a.campaign === b.campaign) assert.ok(ids.indexOf(D.id) < ids.indexOf(id)); else assert.ok((NEEDS[a.campaign] || []).includes(b.campaign)); } });
