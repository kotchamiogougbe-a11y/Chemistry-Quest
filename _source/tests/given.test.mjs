// Ligne « Données » des missions (engines/given.js) : aucune mission sans données, valeurs identiques à celles des moteurs, jamais la réponse
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { MISSIONS, STRUCTS } from "../engines/game.js"; import { givenFor, GIVEN_Z } from "../engines/given.js"; import { RX_SP } from "../engines/reaction.js"; import { cellFormula } from "../engines/crystal.js";
const src = fs.readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8"), written = {};
for (const l of src.split("\n")) { const m = l.match(/^\s*"(c\d+\.m\d+)": (\[.*)$/); if (!m) continue; for (let e = m[2].length; e > 0; e--) { if (m[2][e - 1] !== "]") continue; try { (written[m[1]] = written[m[1]] || []).push(JSON.parse(m[2].slice(0, e))); break; } catch (x) {} } }
// types dont l'écran affiche déjà un tableau de données calculé (équation, masses molaires, potentiels) ou une ligne propre (masse volumique)
const TABLE = ["molar", "moles", "mass", "limiting", "role", "predict", "emf", "density"];
test("les 167 missions ont leurs données : rédigées, calculées à l'écran, ou lues dans les moteurs", () => {
  assert.equal(MISSIONS.length, 167);
  for (const m of MISSIONS) { const w = written[m.id]; assert.equal(w && w.length, 3, m.id + " : trois langues"); const n = w.filter((x) => x[4]).length; assert.ok(n === 0 || n === 3, m.id + " : données dans une langue seulement");
    assert.ok(n === 3 || TABLE.includes(m.goal.type) || givenFor(m), m.id + " : sans données"); } });
test("compter ou trouver les voisins : la ligne ne donne ni le contenu de la maille ni le nombre de voisins", () => {
  for (const m of MISSIONS.filter((x) => ["count", "coord", "assign"].includes(x.goal.type))) for (const c of givenFor(m).v) assert.deepEqual(Object.keys(c).sort(), ["a", "c", "hex", "id"], m.id); });
test("mailles : dimensions et contenu lus dans la structure publiée ; seules les mailles hexagonales donnent c", () => {
  for (const m of MISSIONS) { const g = givenFor(m); if (!g || g.k !== "cell") continue; for (const c of g.v) { const s = STRUCTS[c.id]; assert.equal(c.a, s.cell.a); assert.equal(c.c, s.cell.hex ? s.cell.c : null); if (c.z) assert.equal(c.z, Object.values(cellFormula(s)).reduce((a, b) => a + b, 0), c.id); } } });
test("missions d'électrons : numéro atomique conforme à la table périodique de l'application", () => {
  const els = [...src.slice(src.indexOf("const ELEMENTS")).matchAll(/\["([A-Z][a-z]?)", ?"/g)].map((x) => x[1]).slice(0, 40); for (const [el, Z] of Object.values(GIVEN_Z)) assert.equal(els[Z - 1], el); });
test("équations : chaque espèce a un nom dans les trois langues", () => {
  const block = src.slice(src.indexOf("const GVN_TXT"), src.indexOf("function GameGiven")).split(/\n  (?:fr|en|ar): /).slice(1); assert.equal(block.length, 3);
  for (const m of MISSIONS.filter((x) => x.goal.type === "balance" && givenFor(x))) for (const k of givenFor(m).v) { assert.ok(RX_SP[k]); for (const b of block) assert.ok(new RegExp("\\b" + k + ': "').test(b), k); } });
