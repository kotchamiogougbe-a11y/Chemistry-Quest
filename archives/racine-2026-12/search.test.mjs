// KOTCHAMI SEARCH ENGINE 001 (engines/search.js) : tests d'acceptation du cahier UX 002, section 19.
import { test } from "node:test";
import assert from "node:assert/strict";
import { normText, parseFormula, parseFormulaAll, hillOf, editDistance, buildIndex, search } from "../engines/search.js";

const SYM = new Set(["H", "He", "C", "N", "O", "F", "Na", "S", "Cl", "Ca", "Fe", "Co", "Cu", "U"]);
const E = [
  { id: 27, type: "element", z: 27, sym: "Co", label: { fr: "Cobalt", en: "Cobalt", ar: "كوبالت" } },
  { id: 8, type: "element", z: 8, sym: "O", label: { fr: "Oxygène", en: "Oxygen", ar: "أكسجين" } },
  { id: 26, type: "element", z: 26, sym: "Fe", label: { fr: "Fer", en: "Iron", ar: "حديد" } },
  { id: 92, type: "element", z: 92, sym: "U", label: { fr: "Uranium", en: "Uranium", ar: "يورانيوم" } },
  { id: "co", type: "molecule", hill: "CO", label: { fr: "monoxyde de carbone", en: "carbon monoxide", ar: "أحادي أكسيد الكربون" } },
  { id: "h2o", type: "molecule", hill: "H2O", label: { fr: "eau", en: "water", ar: "ماء" } },
  { id: "glucose", type: "molecule", hill: "C6H12O6", label: { fr: "glucose (forme ouverte)", en: "glucose (open-chain form)" } },
  { id: "so4", type: "molecule", hill: "O4S^2-", label: { fr: "ion sulfate", en: "sulfate ion" } },
  { id: "nh4", type: "molecule", hill: "H4N^+", label: { fr: "ion ammonium", en: "ammonium ion" } },
  { id: "geo", type: "place", label: { fr: "Les éléments sur Terre", en: "Elements on Earth" }, kw: { fr: ["carte du monde", "production minière", "Niger"], en: ["world map", "mining"] } },
  { id: "tit", type: "place", label: { fr: "Titrage acide-base", en: "Acid–base titration" }, kw: { fr: ["dosage", "pH", "équivalence"], en: ["pH", "titration"] } },
];
const IX = buildIndex(E), S = (q, l = "fr") => search(IX, q, l, { symbols: SYM });
const top = (q, l) => { const r = S(q, l)[0]; return r && r.e.type + ":" + r.e.id; };

test("Co (cobalt) et CO (monoxyde de carbone) ne sont jamais confondus", () => {
  assert.equal(top("Co"), "element:27");
  assert.equal(top("CO"), "molecule:co");
  assert.ok(!S("CO").slice(0, 1).some((r) => r.e.id === 27));
});

test("formules : H2O, C6H12O6, SO4 2-, SO₄²⁻, SO42-, NH4+ retrouvent la bonne espèce", () => {
  assert.equal(top("H2O"), "molecule:h2o");
  assert.equal(top("H₂O"), "molecule:h2o");
  assert.equal(top("C6H12O6"), "molecule:glucose");
  for (const q of ["SO4 2-", "SO₄²⁻", "SO42-", "SO4^2-"]) assert.equal(top(q), "molecule:so4", q);
  assert.equal(top("NH4+"), "molecule:nh4");
});

test("ion monoatomique : « Fe3+ » se lit d'abord comme Fe³⁺", () => {
  const f = parseFormula("Fe3+", SYM); assert.deepEqual(f.counts, { Fe: 1 }); assert.equal(f.charge, 3); assert.equal(f.pretty, "Fe³⁺");
  assert.equal(parseFormula("Cl-", SYM).charge, -1);
});

test("une formule n'est jamais « corrigée » comme un mot ; un symbole inconnu n'est pas une formule", () => {
  assert.equal(parseFormula("Xy2", SYM), null);
  assert.equal(S("CO").some((r) => r.why === "fuzzy"), false);
  assert.equal(parseFormula("eau", SYM), null);
});

test("fautes de frappe et accents : « Tere » → Terre ; « oxygene » → Oxygène ; « Uranim » → Uranium", () => {
  assert.equal(top("Tere"), "place:geo");
  assert.equal(top("oxygene"), "element:8");
  assert.equal(top("Uranim"), "element:92");
  assert.equal(editDistance("tere", "terre"), 1); assert.equal(editDistance("abcd", "abdc"), 1);
});

test("multilingue : un nom anglais ou arabe trouve l'entité depuis l'interface française", () => {
  assert.equal(top("iron"), "element:26");
  assert.equal(top("حديد"), "element:26");
  assert.equal(top("water", "ar"), "molecule:h2o");
});

test("numéro atomique, mots-clés, plusieurs mots", () => {
  assert.equal(top("26"), "element:26");
  assert.equal(top("dosage"), "place:tit");
  assert.equal(top("production minière"), "place:geo");
  assert.equal(top("uranium niger") === "place:geo" || top("uranium niger") === "element:92", true);
});

test("normalisation et ordre de Hill", () => {
  assert.equal(normText("  Éléments  sur TERRE "), "elements sur terre");
  assert.equal(hillOf({ O: 4, S: 1 }, -2), "O4S^2-"); assert.equal(hillOf({ C: 2, H: 6, O: 1 }), "C2H6O");
  assert.deepEqual(parseFormulaAll("Ca(OH)2", SYM)[0].counts, { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(search(IX, "", "fr"), []);
});

test("pas de faux résultats : une requête sans rapport ne renvoie rien ; un mot au milieu d'un autre ne suffit pas", () => {
  assert.deepEqual(S("zzqxw"), []);
  const ix = buildIndex([{ id: "cb", type: "place", label: { fr: "Charges et cristaux" }, kw: { fr: ["stéréochimie"] } }, ...E]);
  assert.equal(search(ix, "Tere", "fr", { symbols: SYM })[0].e.id, "geo");
});
