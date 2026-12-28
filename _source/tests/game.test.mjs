// GAME ENGINE 001 : chaque mission a une solution de référence acceptée ; les erreurs typiques sont refusées avec la bonne raison ;
// progression, trophées, inventaire et sauvegarde.
import test from "node:test"; import assert from "node:assert/strict";
import { MISSIONS, checkMission, missionById, gameEmpty, completeMission, gameLoad, levelOf, unlocked, xpFor, parseFormula, HINT_BONUS } from "../engines/game.js";
import { MOLLIB, molMake, molClone, molAddH } from "../engines/molecule.js";
// structure à atomes explicites (comme dans le jeu, mode « atomes libres »)
const explicit = (id) => { const m = molClone(MOLLIB[id].m); molAddH(m); m.free = true; return m; };
const mk = (atoms, bonds) => { const m = molMake(atoms, bonds); m.free = true; return m; };
test("campagne 1 : 10 missions, chacune a une solution de référence acceptée (atomes explicites)", () => {
  assert.equal(MISSIONS.filter((m) => m.campaign === "c1").length, 10);
  for (const ms of MISSIONS.filter((m) => m.kind === "molecule" && m.goal.type !== "family")) {
    const sol = ms.goal.type === "isomer" ? explicit("dme") : explicit(ms.goal.target);
    const r = checkMission(ms, sol); assert.ok(r.ok, ms.id + " : " + JSON.stringify(r)); } });
test("erreurs typiques : raison exacte", () => {
  const water = missionById("c1.m02");
  assert.equal(checkMission(water, { atoms: [], bonds: [], free: true }).why, "empty");
  assert.equal(checkMission(water, mk([["O", 0, 0], ["H", 1, 0], ["H", -1, 0]], [])).why, "species");
  assert.equal(checkMission(water, mk([["O", 0, 0], ["H", 1, 0]], [[0, 1]])).why, "incomplete");
  const r = checkMission(water, mk([["O", 0, 0], ["H", 1, 0], ["H", -1, 0], ["H", 0, 1]], [[0, 1], [0, 2], [0, 3]])); assert.equal(r.why, "valence"); assert.equal(r.el, "O"); assert.equal(r.n, 3);
  assert.equal(checkMission(water, mk([["C", 0, 0]], [])).why, "element");
  const co = checkMission(missionById("c1.m03"), mk([["C", 0, 0], ["O", 1, 0]], [[0, 1, 2]]));   // C=O : liaisons libres sur C
  assert.equal(co.why, "incomplete");
  const h2o2 = checkMission(water, explicit("h2o2")); assert.equal(h2o2.why, "formula"); assert.deepEqual(h2o2.extra, { O: 1 }); });
test("réparer : le départ (carbone à 5 H) est refusé pour la valence ; après suppression d'une liaison, il reste un H isolé", () => {
  const ms = missionById("c1.m07"), s = molClone(ms.start); assert.equal(checkMission(ms, s).why, "valence");
  s.bonds.pop(); assert.equal(checkMission(ms, s).why, "species");
  s.atoms.pop(); assert.ok(checkMission(ms, s).ok); });
test("isomère : l'éthanol est refusé (« même molécule »), le méthoxyméthane accepté", () => {
  const ms = missionById("c1.m08"); assert.equal(checkMission(ms, explicit("ethanol")).why, "same");
  const r = checkMission(ms, explicit("dme")); assert.ok(r.ok); assert.equal(r.id, "dme"); });
test("acide acétique : formule juste mais autre arrangement (méthanoate de méthyle) → « arrangement »", () => {
  const mf = mk([["H", 0, 0], ["C", 1, 0], ["O", 2, 0], ["O", 1, 1], ["C", 3, 0], ["H", 4, 0], ["H", 3, 1], ["H", 3, -1]], [[0, 1], [1, 2], [1, 3, 2], [2, 4], [4, 5], [4, 6], [4, 7]]);
  assert.equal(checkMission(missionById("c1.m10"), mf).why, "arrangement"); });
test("progression : XP à la première réussite seulement, bonus sans indice, trophées, inventaire, déblocage", () => {
  let st = gameEmpty(); assert.ok(unlocked(st, "c1.m01")); assert.ok(!unlocked(st, "c1.m02"));
  let r = completeMission(st, "c1.m01", { hints: 0, mol: "h2" }); assert.equal(r.gained.xp, 10 + HINT_BONUS); assert.deepEqual(r.gained.trophies, ["first"]); assert.deepEqual(r.state.atoms, ["H"]); assert.deepEqual(r.state.mols, ["h2"]);
  const again = completeMission(r.state, "c1.m01", { hints: 0 }); assert.equal(again.gained.xp, 0); assert.equal(again.first, false);
  st = r.state; assert.ok(unlocked(st, "c1.m02"));
  r = completeMission(st, "c1.m02", { hints: 2 }); assert.equal(r.gained.xp, 10);
  for (const ms of MISSIONS) st = completeMission(st, ms.id, { hints: 0 }).state;
  assert.ok(st.trophies.includes("c1") && st.trophies.includes("noHint") && st.trophies.includes("repair") && st.trophies.includes("isomer") && st.trophies.includes("bonds"));
  assert.ok(levelOf(st.xp).level >= 5); });
test("sauvegarde : une XP gonflée à la main est recalculée ; une version inconnue donne un état vide ; jamais d'exception", () => {
  const raw = { v: 1, done: { "c1.m01": { hints: 0, tries: 2, at: "2026-12-19" }, "x.bad": {} }, xp: 9999, atoms: ["H", "Zz"], mols: ["h2", "nope"], trophies: ["c1"] };
  const st = gameLoad(raw); assert.equal(st.xp, 15); assert.deepEqual(Object.keys(st.done), ["c1.m01"]); assert.deepEqual(st.atoms, ["H"]); assert.deepEqual(st.mols, ["h2"]); assert.deepEqual(st.trophies, ["first"]);
  assert.deepEqual(gameLoad({ v: 99 }), gameEmpty()); assert.deepEqual(gameLoad("x"), gameEmpty()); assert.deepEqual(gameLoad(null), gameEmpty()); });
test("formules écrites", () => { assert.deepEqual(parseFormula("C₂H₆O"), { C: 2, H: 6, O: 1 }); assert.deepEqual(parseFormula("H₂O"), { H: 2, O: 1 }); });

import { checkCrystal, crystalExpected, STRUCTS } from "../engines/game.js";
import { checkCubeAssign, visibleCount, coordination, cellFormula, structDensity, nearestDistance } from "../engines/crystal.js";
const cm = (id) => missionById(id);
test("cristaux : 10 missions, réponses calculées par le moteur (valeurs de référence)", () => {
  assert.equal(MISSIONS.filter((m) => m.campaign === "c2").length, 10);
  assert.deepEqual(crystalExpected(cm("c2.m02").goal), { Cl: 4, Na: 4 }); assert.equal(crystalExpected(cm("c2.m03").goal), 6);
  assert.ok(Math.abs(crystalExpected(cm("c2.m04").goal) - 2.164) < 0.002); assert.deepEqual(crystalExpected(cm("c2.m05").goal), { C: 8 });
  assert.equal(crystalExpected(cm("c2.m06").goal), 4); assert.equal(crystalExpected(cm("c2.m07").goal), 3); assert.equal(crystalExpected(cm("c2.m08").goal), "diamond");
  assert.deepEqual(crystalExpected(cm("c2.m09").goal), { Si: 3, O: 6 }); assert.equal(crystalExpected(cm("c2.m10").goal), 4);
  assert.ok(Math.abs(nearestDistance(STRUCTS.nacl, "Na", "Cl") - 282) < 0.01); });
test("sel : répartition des ions — les deux choix équivalents acceptés, les erreurs expliquées", () => {
  const ok1 = { corner: "Cl", face: "Cl", edge: "Na", center: "Na" }, ok2 = { corner: "Na", face: "Na", edge: "Cl", center: "Cl" };
  assert.ok(checkCubeAssign(ok1).ok); assert.ok(checkCubeAssign(ok2).ok);
  assert.equal(checkCubeAssign({ corner: "Cl", face: "Cl", edge: "Na" }).why, "empty");
  const r = checkCubeAssign({ corner: "Cl", face: "Na", edge: "Na", center: "Cl" }); assert.equal(r.why, "same");
  assert.equal(checkCubeAssign({ corner: "Cl", face: "Cl", edge: "Cl", center: "Na" }).why, "same"); });
test("comptage : « tout ce que je vois » reconnu (partage des sommets, arêtes et faces)", () => {
  assert.equal(visibleCount(STRUCTS.nacl, "Cl"), 14); assert.equal(visibleCount(STRUCTS.nacl, "Na"), 13);
  assert.equal(checkCrystal(cm("c2.m02"), { Na: 13, Cl: 14 }).why, "shared"); assert.equal(checkCrystal(cm("c2.m02"), { Na: 4, Cl: 3 }).why, "count");
  assert.ok(checkCrystal(cm("c2.m02"), { Na: 4, Cl: 4 }).ok);
  assert.equal(checkCrystal(cm("c2.m05"), { C: visibleCount(STRUCTS.diamond, "C") }).why, "shared"); assert.ok(checkCrystal(cm("c2.m09"), { Si: 3, O: 6 }).ok); });
test("masse volumique : tolérance 1 %, oubli de Z et erreur d'unités reconnus", () => {
  const ms = cm("c2.m04"); assert.ok(checkCrystal(ms, 2.16).ok); assert.ok(checkCrystal(ms, 2.18).ok); assert.equal(checkCrystal(ms, 2.25).why, "value");
  assert.equal(checkCrystal(ms, 2.164 / 4).why, "forgotZ"); assert.equal(checkCrystal(ms, 2.164e-6).why, "units"); assert.equal(checkCrystal(ms, NaN).why, "empty"); });
test("coordinence et comparaison", () => {
  assert.equal(checkCrystal(cm("c2.m03"), 8).why, "coord"); assert.ok(checkCrystal(cm("c2.m03"), 6).ok);
  assert.equal(checkCrystal(cm("c2.m08"), "graphite").why, "denser"); assert.ok(checkCrystal(cm("c2.m08"), "diamond").ok); });
test("progression cristaux : campagne 2 ouverte d'emblée, inventaire des cristaux, trophées", () => {
  let st = gameEmpty(); assert.ok(unlocked(st, "c2.m01")); assert.ok(!unlocked(st, "c2.m02"));
  const r = completeMission(st, "c2.m01", { hints: 0 }); assert.deepEqual(r.state.crys, ["nacl"]); assert.ok(r.gained.trophies.includes("ionic"));
  st = r.state; for (const m of MISSIONS.filter((x) => x.campaign === "c2")) st = completeMission(st, m.id, { hints: 1 }).state;
  assert.ok(st.trophies.includes("c2") && st.trophies.includes("density")); assert.deepEqual([...st.crys].sort(), ["diamond", "graphite", "nacl", "quartz"]);
  assert.deepEqual(gameLoad(JSON.parse(JSON.stringify(st))).crys.sort(), ["diamond", "graphite", "nacl", "quartz"]); });
import { packingFraction, FE_ALPHA, CU, MG } from "../engines/crystal.js";
test("métaux : valeurs de référence calculées (contenu, coordinence, compacité, masse volumique)", () => {
  assert.equal(MISSIONS.filter((m) => m.campaign === "c3").length, 8);
  assert.deepEqual(crystalExpected(cm("c3.m01").goal), { Fe: 2 }); assert.equal(crystalExpected(cm("c3.m02").goal), 8);
  assert.deepEqual(crystalExpected(cm("c3.m03").goal), { Cu: 4 }); assert.equal(crystalExpected(cm("c3.m04").goal), 12); assert.equal(crystalExpected(cm("c3.m07").goal), 12);
  assert.ok(Math.abs(packingFraction(CU) - Math.PI / (3 * Math.SQRT2)) < 1e-9); assert.ok(Math.abs(packingFraction(FE_ALPHA) - Math.PI * Math.sqrt(3) / 8) < 1e-9);
  assert.ok(Math.abs(structDensity(FE_ALPHA) - 7.874) < 0.002);   // mesurée : 7,874 g/cm³ à 20 °C
  assert.ok(Math.abs(structDensity(CU) - 8.94) < 0.01);           // mesurée : 8,94 g/cm³ à 293 K
  assert.ok(Math.abs(structDensity(MG) - 1.74) < 0.005); assert.equal(crystalExpected(cm("c3.m06").goal), "cu"); });
test("métaux : compacité saisie en fraction ou en pourcentage ; comparaison de compacité", () => {
  const ms = cm("c3.m05"); assert.ok(checkCrystal(ms, 0.74).ok); assert.ok(checkCrystal(ms, 74).ok); assert.equal(checkCrystal(ms, 0.68).why, "packing");
  assert.equal(checkCrystal(cm("c3.m06"), "fe").why, "compact"); assert.ok(checkCrystal(cm("c3.m06"), "cu").ok);
  assert.equal(checkCrystal(cm("c3.m01"), { Fe: 9 }).why, "shared"); assert.equal(checkCrystal(cm("c3.m03"), { Cu: 14 }).why, "shared"); });
test("cristaux ioniques (campagne 4) : réponses calculées à partir des structures publiées", async () => {
  const { CSCL, ZNS, CAF2, structDensity: rho, nearestDistance: dn, cellFormula: cf } = await import("../engines/crystal.js");
  const { crystalExpected: ex, checkCrystal: ck, CAMPAIGNS, TROPHIES, LEVELS } = await import("../engines/game.js");
  const c = (id) => missionById(id);
  assert.equal(MISSIONS.filter((m) => m.campaign === "c4").length, 9);
  assert.deepEqual(cf(CSCL), { Cl: 1, Cs: 1 }); assert.deepEqual(cf(ZNS), { Zn: 4, S: 4 }); assert.deepEqual(cf(CAF2), { Ca: 4, F: 8 });
  assert.equal(ex(c("c4.m02").goal), 8); assert.equal(ex(c("c4.m04").goal), 4); assert.equal(ex(c("c4.m06").goal), 8); assert.equal(ex(c("c4.m07").goal), 4);
  assert.equal(ex(c("c4.m08").goal), "cscl");
  // distances : a√3/2 pour CsCl, a√3/4 pour ZnS et CaF₂
  assert.ok(Math.abs(dn(CSCL, "Cs", "Cl") - 412.3 * Math.sqrt(3) / 2) < 0.01); assert.ok(Math.abs(dn(ZNS, "Zn", "S") - 540.93 * Math.sqrt(3) / 4) < 0.01); assert.ok(Math.abs(dn(CAF2, "Ca", "F") - 546.32 * Math.sqrt(3) / 4) < 0.01);
  // masses volumiques calculées, comparées aux valeurs mesurées publiées (CsCl 3,988 ; fluorine 3,175–3,184 ; sphalérite synthétique calculée 4,09)
  assert.ok(Math.abs(rho(CSCL) - 3.988) < 0.005); assert.ok(rho(CAF2) > 3.175 && rho(CAF2) < 3.184); assert.ok(Math.abs(rho(ZNS) - 4.09) < 0.01);
  // erreurs reconnues
  assert.equal(ck(c("c4.m01"), { Cs: 1, Cl: 8 }).why, "shared"); assert.equal(ck(c("c4.m05"), { Ca: 14, F: 8 }).why, "shared");
  assert.equal(ck(c("c4.m05"), { Ca: 4, F: 4 }).why, "count"); assert.ok(ck(c("c4.m05"), { Ca: 4, F: 8 }).ok);
  assert.equal(ck(c("c4.m08"), "nacl").why, "morecoord"); assert.ok(ck(c("c4.m08"), "cscl").ok);
  assert.ok(ck(c("c4.m09"), 3.18).ok); assert.equal(ck(c("c4.m09"), 0.795).why, "forgotZ"); assert.equal(ck(c("c4.m09"), 3180).why, "units");
  // trophées et niveau 9
  assert.ok(TROPHIES.some((t) => t.id === "fluorite") && TROPHIES.some((t) => t.id === "c4")); assert.ok(LEVELS.length >= 9 && LEVELS[8] === 600);
  const done = Object.fromEntries(CAMPAIGNS[3].missions.map((m) => [m.id, { hints: 0, tries: 1, at: "" }]));
  const st = gameLoad({ v: 1, done, atoms: ["Cs", "Zn", "F", "Xx"], crys: ["caf2", "bogus"] });
  assert.ok(st.trophies.includes("fluorite") && st.trophies.includes("c4")); assert.deepEqual(st.atoms, ["Cs", "Zn", "F"]); assert.deepEqual(st.crys, ["caf2"]);
  assert.ok(unlocked(gameEmpty(), "c4.m01"));
});
