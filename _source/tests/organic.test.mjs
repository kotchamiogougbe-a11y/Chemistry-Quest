// Campagne 8 « Chimie organique » : une molécule de la bonne famille est acceptée, quelle qu'elle soit ; les familles voisines sont refusées avec la bonne raison.
import test from "node:test"; import assert from "node:assert/strict";
import { MOLLIB, molClone, molAddH, molMake } from "../engines/molecule.js";
import { MISSIONS, missionById, checkMission, CAMPAIGNS, TROPHIES, LEVELS, gameLoad } from "../engines/game.js";
const ex = (id) => { const m = molClone(MOLLIB[id].m); molAddH(m); m.free = true; return m; };
// 2-méthylpropan-2-ol (absent de la bibliothèque) : C central lié à 3 CH₃ et à OH
const tBuOH = () => { const m = molMake([["C", 0, 0], ["C", 40, 0], ["C", -40, 0], ["C", 0, 40], ["O", 0, -40]], [[0, 1], [0, 2], [0, 3], [0, 4]]); m.free = true; molAddH(m); return m; };
const c = (id, m) => checkMission(missionById(id), m);
test("campagne 8 : 10 missions de famille, une solution de bibliothèque acceptée pour chacune", () => {
  assert.equal(MISSIONS.filter((m) => m.campaign === "c8").length, 10);
  const sol = { "c8.m01": "ethanol", "c8.m02": "ethanal", "c8.m03": "propanone", "c8.m04": "acetic", "c8.m05": "etoac", "c8.m06": "methylamine", "c8.m07": "propan2ol", "c8.m09": "propene", "c8.m10": "glycine" };
  for (const [id, mol] of Object.entries(sol)) { const r = c(id, ex(mol)); assert.ok(r.ok, id + " " + JSON.stringify(r)); assert.equal(r.id, mol); }
  const r = c("c8.m08", tBuOH()); assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.id, null);   // molécule hors bibliothèque : acceptée sur sa famille
});
test("campagne 8 : n'importe quelle molécule de la famille convient (sauf contrainte de carbones)", () => {
  assert.ok(c("c8.m03", ex("propanone")).ok); assert.ok(c("c8.m05", ex("etoac")).ok); assert.ok(c("c8.m07", ex("butan2ol")).ok); assert.ok(c("c8.m10", ex("alanine")).ok);
});
test("campagne 8 : erreurs reconnues", () => {
  assert.deepEqual(c("c8.m01", ex("methanol")), { ok: false, why: "carbons", n: 1, want: 2 });
  assert.equal(c("c8.m01", ex("dme")).why, "notFam"); assert.equal(c("c8.m02", ex("ethanol")).why, "notFam"); assert.equal(c("c8.m02", ex("methanal")).why, "carbons");
  assert.equal(c("c8.m04", ex("etoac")).why, "notFam"); assert.equal(c("c8.m07", ex("ethanol")).why, "alcClass"); assert.equal(c("c8.m08", ex("propan2ol")).why, "alcClass");
  assert.equal(c("c8.m09", ex("ethene")).why, "carbons"); assert.equal(c("c8.m10", ex("acetic")).why, "groups"); assert.equal(c("c8.m10", ex("methylamine")).why, "groups");
  // les règles générales restent appliquées avant la famille
  assert.equal(c("c8.m06", ex("ethanol")).why, "element"); const inc = molMake([["C", 0, 0], ["O", 40, 0]], [[0, 1]]); inc.free = true; assert.equal(c("c8.m01", inc).why, "incomplete");
});
test("campagne 8 : trophées et niveau 13", () => {
  assert.ok(TROPHIES.some((t) => t.id === "alcohols") && TROPHIES.some((t) => t.id === "c8")); assert.equal(LEVELS[12], 1550);
  const st = gameLoad({ v: 1, done: Object.fromEntries(CAMPAIGNS[7].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }])) }); assert.ok(st.trophies.includes("alcohols") && st.trophies.includes("c8"));
});
