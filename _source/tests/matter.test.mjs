import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { validateMatter, matterIndex, matterDown, matterUp, matterSiblings, matterMinerals, matterElements, matterOccurrences, matterQuantify, matterGrains, grainShares, matterPath, formulaCounts, formulaMass, formulaIsFixed, formulaElements } from "../engines/matter.js";
const G = JSON.parse(readFileSync(new URL("../knowledge/matiere-granite.json", import.meta.url), "utf8")), ix = matterIndex(G);
const MASS = { H: 1.008, B: 10.81, O: 15.999, F: 18.998, Na: 22.990, Al: 26.982, Si: 28.085, P: 30.974, K: 39.098, Ca: 40.078, Fe: 55.845, Zr: 91.224 }, mass = (s) => MASS[s];
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + " ≠ " + b);
test("graphe du granite : valide, sourcé, trilingue", () => { assert.deepEqual(validateMatter(G), []); assert.equal(G.root, "r.granite"); });
test("le contrôle détecte un graphe fautif", () => {
  const b = structuredClone(G); b.nodes[1].name.ar = ""; b.nodes[2].sources = ["inconnue"]; b.edges.push({ from: "r.granite", rel: "contains", to: "m.absent" }); b.edges[0].vol = 80;
  const e = validateMatter(b).join("\n"); for (const w of ["nom manquant", "source inconnue", "nœud absent", "> 100 %"]) assert.ok(e.includes(w), w); });
test("formules : comptage, parenthèses, composition variable", () => {
  assert.deepEqual(formulaCounts("Ca5(PO4)3F"), { Ca: 5, P: 3, O: 12, F: 1 }); assert.deepEqual(formulaCounts("KAl3Si3O10(OH)2"), { K: 1, Al: 3, Si: 3, O: 12, H: 2 });
  assert.deepEqual(formulaCounts("NaFe3Al6(BO3)3Si6O18(OH)4"), { Na: 1, Fe: 3, Al: 6, B: 3, O: 31, Si: 6, H: 4 });
  assert.equal(formulaCounts("K(Mg,Fe)3AlSi3O10(OH)2"), null); assert.equal(formulaIsFixed("(Na,Ca)(Si,Al)4O8"), false); assert.deepEqual(formulaElements("(Na,Ca)(Si,Al)4O8"), ["Na", "Ca", "Si", "Al", "O"]);
  assert.equal(formulaCounts("Si(O2"), null); });
test("masses molaires de référence", () => { near(formulaMass("SiO2", mass), 60.08, 0.01); near(formulaMass("KAlSi3O8", mass), 278.33, 0.02); near(formulaMass("NaAlSi3O8", mass), 262.22, 0.02); near(formulaMass("CaAl2Si2O8", mass), 278.21, 0.02); near(formulaMass("ZrSiO4", mass), 183.31, 0.02); near(formulaMass("Fe3O4", mass), 231.53, 0.02);
  assert.equal(formulaMass("K(Mg,Fe)3AlSi3O10(OH)2", mass), null); assert.equal(formulaMass("UO2", mass), null); });
test("navigation descendante, ascendante, latérale", () => {
  assert.deepEqual(matterDown(ix, "r.granite", "contains").map((e) => e.to), ["m.quartz", "m.kfs", "m.plag", "f.mica", "m.zircon", "m.apatite", "m.magnetite", "m.tourmaline"]);
  assert.deepEqual(matterDown(ix, "m.plag", "member").map((e) => e.to), ["m.albite", "m.anorthite"]); assert.deepEqual(matterUp(ix, "m.kfs").sort(), ["f.feldspar", "r.granite"]);
  assert.ok(matterSiblings(ix, "m.quartz", "r.granite").includes("f.mica") && !matterSiblings(ix, "m.quartz", "r.granite").includes("m.quartz"));
  assert.deepEqual(matterMinerals(ix, "f.mica").sort(), ["m.biotite", "m.muscovite"]); });
test("chemins : la famille est rétablie dans le fil d'Ariane", () => {
  assert.deepEqual(matterPath(G, "m.kfs"), ["r.granite", "f.feldspar", "m.kfs"]); assert.deepEqual(matterPath(G, "m.biotite"), ["r.granite", "f.mica", "m.biotite"]);
  assert.deepEqual(matterPath(G, "m.albite"), ["r.granite", "m.plag", "m.albite"]); assert.deepEqual(matterPath(G, "m.quartz"), ["r.granite", "m.quartz"]); assert.equal(matterPath(G, "x"), null); });
test("navigation transversale : un élément, plusieurs minéraux", () => {
  const si = matterOccurrences(G, "Si"); for (const m of ["m.quartz", "m.kfs", "m.muscovite", "m.zircon", "m.tourmaline"]) assert.ok(si.includes(m), m); assert.ok(!si.includes("m.magnetite") && !si.includes("m.apatite"));
  assert.deepEqual(matterOccurrences(G, "P"), ["m.apatite"]); assert.deepEqual(matterOccurrences(G, "Zr"), ["m.zircon"]);
  assert.deepEqual(matterElements(ix, "f.mica").sort(), ["Al", "Fe", "H", "K", "Mg", "O", "Si"]); });
test("analyse quantitative : calculée seulement quand c'est légitime", () => {
  const q = matterQuantify(G, "r.granite", 100, mass), r = Object.fromEntries(q.rows.map((x) => [x.id, x]));
  near(r["m.quartz"].mass[0], 82.15, 0.01); near(r["m.quartz"].n[0], 1.367, 0.001); near(r["m.quartz"].elements.find((e) => e.sym === "Si").mass[0], 38.40, 0.02);
  near(r["m.kfs"].mass[0], 66.3, 0.01); near(r["m.kfs"].mass[1], 68.38, 0.01); near(r["m.kfs"].n[0], 0.2382, 0.0005);
  assert.equal(r["m.plag"].n, null); assert.equal(r["m.plag"].why, "variable"); assert.ok(r["m.plag"].mass); assert.equal(r["f.mica"].why, "variable");
  assert.equal(q.listedPct, 98); assert.equal(q.restPct, 2);
  const el = r["m.quartz"].elements.reduce((a, e) => a + e.mass[0], 0); near(el, r["m.quartz"].mass[0], 1e-6);   // conservation : la somme des éléments redonne la masse
  const q2 = matterQuantify(G, "r.granite", 200, mass); near(q2.rows[0].mass[0], 2 * r["m.quartz"].mass[0], 1e-9); });
test("échantillon illustré : reproductible, sans trou, proportions approchées", () => {
  const parts = [{ id: "a", share: 31 }, { id: "b", share: 26 }, { id: "c", share: 31 }, { id: "d", share: 10 }], c = matterGrains(320, 220, 10, 7, 7, parts);
  assert.equal(c.length, 70); near(c.reduce((s, x) => s + x.area, 0), 320 * 220, 1e-6); assert.deepEqual(matterGrains(320, 220, 10, 7, 7, parts).map((x) => x.kind), c.map((x) => x.kind));
  const sh = grainShares(c); for (const p of parts) near(sh[p.id], p.share / 98, 0.02); });
