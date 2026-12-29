import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { validateFiche, validatePack, ficheText, availableLevels, ficheSearchEntries, buildIndex, search, KE_LEVELS } from "../engines/index.js";
const pack = JSON.parse(readFileSync(new URL("../knowledge/chimie-fondamentaux.json", import.meta.url)));
// liste validée le 14 décembre 2026 (Consolidation 003, premier lot de 60 notions)
const VALIDATED = ["matter", "pure-substance", "mixture", "chemical-species", "chemical-element", "atom", "molecule", "ion", "cation", "anion", "isotope", "nuclide", "nucleus", "proton", "neutron", "electron", "nucleon", "quark", "elementary-particle", "subatomic-particle", "atomic-number", "mass-number", "electron-configuration", "valence", "electronegativity", "chemical-bond", "covalent-bond", "ionic-bond", "metallic-bond", "hydrogen-bond", "polarity", "mole", "avogadro-constant", "molar-mass", "amount-of-substance", "solution", "solvent", "solute", "dissolution", "concentration", "solubility", "saturation", "ph", "acid", "base", "chemical-reaction", "reactant", "product", "catalyst", "chemical-equilibrium", "oxidation", "reduction", "hydrocarbon", "functional-group", "isomerism", "carbohydrate", "protide", "protein", "lipid", "polymer"].map((x) => "chem." + x);
test("le paquet contient exactement les 60 notions validées", () => {
  assert.equal(pack.fiches.length, 60); assert.deepEqual(new Set(pack.fiches.map((f) => f.id)), new Set(VALIDATED)); });
test("contrôle automatique : aucune erreur, aucun cycle de prérequis", () => { assert.deepEqual(validatePack(pack), []); });
test("chaque fiche : les six niveaux rédigés dans les trois langues", () => {
  for (const f of pack.fiches) for (const l of ["fr", "en", "ar"]) assert.deepEqual(availableLevels(f, l), ["decouverte", "college", "lycee", "universite", "enseignant", "exploration"], f.id + " " + l); });
test("niveau enseignant : trois lignes (erreur fréquente, question, activité) dans chaque langue (historique 0.3.0)", () => {
  const head = { fr: ["Erreur fréquente : ", "Question : ", "En classe : "], en: ["Common mistake: ", "Question: ", "In class: "], ar: ["خطأ شائع: ", "سؤال: ", "في القسم: "] };
  for (const f of pack.fiches) { for (const l of ["fr", "en", "ar"]) { const lines = f.levels.enseignant[l].split("\n"); assert.equal(lines.length, 3, f.id + " " + l); lines.forEach((x, i) => assert.ok(x.startsWith(head[l][i]), f.id + " " + l + " : " + x.slice(0, 30))); }
    assert.ok(f.history.some((h) => h.version === "0.3.0"), f.id); } });
test("niveau université : texte distinct du lycée, plus développé, noté dans l'historique (0.4.0)", () => {
  for (const f of pack.fiches) { for (const l of ["fr", "en", "ar"]) { const u = f.levels.universite[l]; assert.ok(u && u !== f.levels.lycee[l] && u.length > 120, f.id + " " + l); }
    assert.ok(f.history.some((h) => h.version === "0.4.0" && /Université/.test(h.scope.fr)), f.id); } });
test("niveau exploration avancée : texte distinct, noté dans l'historique (version 0.5.0)", () => {
  for (const f of pack.fiches) { for (const l of ["fr", "en", "ar"]) { const x = f.levels.exploration[l]; assert.ok(x && x !== f.levels.universite[l] && x !== f.levels.enseignant[l] && x.length > 120, f.id + " " + l); }
    assert.match(f.version, /^0\.5\.\d+$/); assert.equal(f.version, f.history[f.history.length - 1].version, f.id + " : version et historique"); assert.ok(f.history.some((h) => h.version === "0.5.0" && /Exploration/.test(h.scope.fr)), f.id); }
  assert.equal(pack.version, "0.5.0"); });
test("le niveau collège est différent des niveaux voisins et noté dans l'historique (version 0.2.0)", () => {
  for (const f of pack.fiches) { for (const l of ["fr", "en", "ar"]) { const c = f.levels.college[l]; assert.ok(c !== f.levels.decouverte[l] && c !== f.levels.lycee[l], f.id + " " + l); }
    assert.ok(f.history.some((h) => h.version === "0.2.0" && /Collège/.test(h.scope.fr)), f.id); } });
test("un statut de relecture sans relecture enregistrée est refusé", () => {
  const f = structuredClone(pack.fiches[0]); f.status = "relu-sci"; assert.ok(validateFiche(f, new Set(VALIDATED)).some((m) => /sans relecture/.test(m)));
  f.reviews = [{ by: "K. Ogougbe", date: "2026-12-20", version: f.version, scope: "niveau lycée, fr", status: "relu-sci" }]; assert.deepEqual(validateFiche(f, new Set(VALIDATED)), []); });
test("erreurs détectées : lien vers une fiche inconnue, niveau inconnu, cycle", () => {
  const f = structuredClone(pack.fiches[0]); f.related = ["chem.nimporte-quoi"]; f.levels.maternelle = { fr: "x" };
  const e = validateFiche(f, new Set(VALIDATED)); assert.ok(e.some((m) => /fiche inconnue/.test(m)) && e.some((m) => /niveau inconnu/.test(m)));
  const p = structuredClone(pack); p.fiches.find((x) => x.id === "chem.matter").prerequisites = ["chem.atom"]; assert.ok(validatePack(p).some((x) => /cycle/.test(x.msg))); });
test("repli honnête : niveau le plus proche, puis autre langue, toujours signalé", () => {
  const f = pack.fiches.find((x) => x.id === "chem.mole");
  assert.deepEqual([ficheText(f, "fr", "lycee").level, ficheText(f, "fr", "lycee").levelFallback], ["lycee", false]);
  const u = ficheText(f, "fr", "universite"); assert.equal(u.level, "universite"); assert.equal(u.levelFallback, false);
  const h = structuredClone(f); h.levels.universite = null; const hu = ficheText(h, "fr", "universite"); assert.equal(hu.level, "lycee"); assert.equal(hu.levelFallback, true);
  const c = ficheText(f, "fr", "college"); assert.equal(c.level, "college"); assert.equal(c.levelFallback, false);
  const e = ficheText(f, "fr", "exploration"); assert.equal(e.level, "exploration"); assert.equal(e.levelFallback, false);
  const k = structuredClone(f); k.levels.exploration = null; const ke = ficheText(k, "fr", "exploration"); assert.equal(ke.level, "enseignant"); assert.equal(ke.levelFallback, true);
  const g = structuredClone(f); g.levels.lycee.ar = null; g.levels.decouverte.ar = null; g.levels.college.ar = null; g.levels.enseignant.ar = null; g.levels.universite.ar = null; g.levels.exploration.ar = null; const a = ficheText(g, "ar", "lycee"); assert.equal(a.langFallback, true); assert.equal(a.lang, "fr");
  assert.equal(KE_LEVELS.length, 6); });
test("recherche : termes et synonymes dans les trois langues", () => {
  const ix = buildIndex(ficheSearchEntries(pack));
  assert.equal(search(ix, "quantité de matière", "fr")[0].e.id, "chem.amount-of-substance");
  assert.equal(search(ix, "nombre d'Avogadro", "fr")[0].e.id, "chem.avogadro-constant");
  assert.equal(search(ix, "pH", "fr")[0].e.id, "chem.ph");
  assert.equal(search(ix, "isomer", "en")[0].e.id, "chem.isomerism");
  assert.equal(search(ix, "بروتين", "ar")[0].e.id, "chem.protein"); });
