import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { interp, brine, sampleNew, sampleAddWater, sampleEvaporate, sampleBalance, balanceRead } from "../engines/sample.js";
import { validateMatter, matterPath, matterOccurrences, formulaMass } from "../engines/matter.js";
const SEL = JSON.parse(readFileSync(new URL("../knowledge/matiere-sel.json", import.meta.url), "utf8")), GR = JSON.parse(readFileSync(new URL("../knowledge/matiere-granite.json", import.meta.url), "utf8"));
const M = formulaMass("NaCl", (s) => ({ Na: 22.990, Cl: 35.45 }[s])), D = { M, sol: SEL.lab.sol, rho: SEL.lab.rho }, wd = SEL.lab.waterDensity;
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + " ≠ " + b);
test("graphe du grain de sel : valide, chemin jusqu'aux ions", () => { assert.deepEqual(validateMatter(SEL), []); assert.deepEqual(matterPath(SEL, "i.na"), ["o.salt", "m.halite", "u.rocksalt", "i.na"]); });
test("données du laboratoire : cohérentes avec la source", () => {
  assert.equal(SEL.lab.T, 20); near(SEL.lab.sol / (100 + SEL.lab.sol) * 100, 26.41, 0.01);   // 35,89 g / 100 g d'eau ⇔ 26,41 % en masse (CRC, 20 °C)
  for (let i = 1; i < SEL.lab.rho.length; i++) assert.ok(SEL.lab.rho[i][0] > SEL.lab.rho[i - 1][0] && SEL.lab.rho[i][1] > SEL.lab.rho[i - 1][1]);
  assert.equal(SEL.lab.rho.at(-1)[0], 22); });
test("transversale entre objets : le sodium est dans le sel et dans le granite", () => {
  assert.deepEqual(matterOccurrences(SEL, "Na"), ["m.halite"]); for (const m of ["m.albite", "m.plag", "m.tourmaline"]) assert.ok(matterOccurrences(GR, "Na").includes(m), m);
  assert.ok(matterOccurrences(GR, "Cl").includes("m.apatite"), "le chlore de l'apatite (F, Cl, OH)"); });
test("interpolation : jamais hors de la table", () => { const t = [[0, 1], [10, 2]]; assert.equal(interp(t, 5), 1.5); assert.equal(interp(t, 11), null); assert.equal(interp(t, -1), null); assert.equal(interp(t, 10), 2); });
test("10 g de sel dans 100 mL d'eau à 20 °C", () => {
  const r = brine(10, 100 * wd, D); assert.equal(r.excess, 0); assert.equal(r.saturated, false);
  near(r.w, 0.09106, 1e-5); near(r.b, 1.7142, 1e-3); near(r.rho, 1.06408, 1e-4); near(r.V, 103.21, 0.02); near(r.c, 1.658, 0.002); near(r.cm, 96.89, 0.05);
  assert.ok(r.V < 100 * wd + 10 / 2.165, "les volumes ne s'ajoutent pas"); });
test("au-delà de la solubilité : saturation, excès, concentration molaire refusée", () => {
  const r = brine(50, 100 * wd, D); near(r.dissolved, 35.89 * 0.9982, 1e-3); near(r.excess, 50 - 35.89 * 0.9982, 1e-3); assert.ok(r.saturated); near(r.w, 0.2641, 1e-4);
  assert.equal(r.c, null); assert.equal(r.why, "rho"); assert.ok(r.b > 6); });
test("sans eau : rien n'est dissous", () => { const r = brine(5, 0, D); assert.equal(r.dissolved, 0); assert.equal(r.excess, 5); assert.equal(r.why, "nowater"); });
test("échantillon : opérations immuables, historique, bilan de matière", () => {
  const s0 = sampleNew("s1", "NaCl", 20, "o.salt"), s1 = sampleAddWater(s0, 99.82), s2 = sampleEvaporate(s1, 0.5), s3 = sampleEvaporate(s2, 1);
  assert.equal(s0.water, 0); assert.equal(s1.history.length, 2); assert.equal(s3.history.map((h) => h.op).join(","), "take,water,evap,evap");
  near(s2.water, 49.91, 1e-9); near(brine(s2.salt, s2.water, D).excess, 20 - 35.89 * 49.91 / 100, 1e-6);   // recristallisation dès la saturation
  assert.equal(s3.water, 0); near(s3.evaporated, 99.82, 1e-9); for (const s of [s0, s1, s2, s3]) near(sampleBalance(s).gap, 0, 1e-9);
  assert.equal(sampleBalance(s3).saltIn, 20); });
test("balance : tare et résolution", () => { near(balanceRead(48.37 + 12.346, 48.37, 0.01), 12.35, 1e-9); near(balanceRead(48.37, 48.37, 0.01), 0, 1e-12); near(balanceRead(48.37, 0, 0.01), 48.37, 1e-9); });
