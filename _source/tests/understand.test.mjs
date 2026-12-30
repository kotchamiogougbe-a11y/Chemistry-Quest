// Cartes « Comprendre et utiliser » (understand.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNDERSTAND as U, UNDERSTAND_UI } from "../contenus/understand.js";
const all = Object.entries(U), AR = /[؀-ۿ]/, FR = /[àâçéèêëîïôùûœ]/i;
// nombres d'un texte, quelle que soit l'écriture (« 160 000 », « 160,000 », 160000) ; le signe « − » n'est pas lu
const nums = (s, en) => { let x = s.replace(/(\d)[ \u00a0\u202f](?=\d{3}(\D|$))/g, "$1"); if (en) x = x.replace(/(\d),(?=\d{3}(\D|$))/g, "$1"); return [...x.replace(/(\d),(\d)/g, "$1.$2").matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0])); };
const same = (a) => [...a].sort((x, y) => x - y).join();
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, a + " ≠ " + b);

test("les 33 laboratoires de l'onglet Chimie ont leur carte", () => assert.deepEqual(Object.keys(U).sort(), ["mv", "lw", "vs", "po", "fm", "cb", "iso", "eq", "el", "sr", "th", "kin", "eqb", "ester", "redox", "sep", "chr", "sol", "tit", "cond", "aa", "pr3", "enz", "met", "na", "lp", "gl", "ma", "cy", "geo", "mat", "apl", "det"].sort()));
test("la réponse calculée est un seul des quatre choix, et la correction l'écrit", () => { for (const [k, x] of all) { const g = x.ask.solve(); assert.equal(x.ask.choices.filter((c) => c === g).length, 1, k + " : " + g); assert.equal(new Set(x.ask.choices).size, 4, k); assert.ok(nums(x.ask.steps[0]).includes(Math.abs(g)), k + " : la correction n'écrit pas " + g); } });
test("la bonne réponse n'est pas toujours à la même place", () => { const n = [0, 0, 0, 0]; for (const [, x] of all) n[x.ask.choices.indexOf(x.ask.solve())]++; assert.ok(Math.max(...n) <= all.length / 2, n.join()); assert.ok(n.filter(Boolean).length >= 3, n.join()); });
test("trois langues complètes, sans mélange, avec les mêmes nombres", () => { for (const [k, x] of all) for (const t of [x.why, x.sense, x.rule, x.ask.text, x.ask.steps, ...x.life, x.trap]) { assert.equal(t.length, 3, k); assert.ok(t.every((s) => s.trim())); assert.ok(AR.test(t[2]), k); assert.ok(!AR.test(t[0] + t[1]), k); assert.ok(!FR.test(t[1]), k + " : " + t[1]); assert.equal(same(nums(t[1], true)), same(nums(t[0])), k + " en : " + t[1]); assert.equal(same(nums(t[2])), same(nums(t[0])), k + " ar : " + t[2]); } for (const t of Object.values(UNDERSTAND_UI)) assert.equal(t.length, 3); });
test("une formule commune aux trois langues ne contient aucun mot", () => { for (const [k, x] of all) if (typeof x.formula === "string") assert.doesNotMatch(x.formula.replace(/log/g, ""), /[a-zà-ÿ]{3,}/i, k); else assert.equal(x.formula.length, 3); });
test("trois exemples de la vie courante par carte", () => { for (const [k, x] of all) assert.equal(x.life.length, 3, k); });

/* Les mêmes résultats, retrouvés par un autre chemin que « solve ». */
test("estérification : à l'équilibre trouvé, K vaut bien 4", () => { const x = U.ester.ask.solve(); near((x * x) / (0.6 - x) ** 2, 4, 1e-9); });
test("titrage : autant de moles d'acide que de base", () => near(U.tit.ask.solve() * 20, 0.1 * 12));
test("pH : la concentration en H₃O⁺ est bien divisée par 100", () => near(10 ** -U.sol.ask.solve() * 100, 10 ** -2));
test("bilan de masse de l'eau par les masses molaires", () => { const n = 4 / (2 * 1.008); near(n / 2 * 2 * 15.999, 32, 0.3); near(n * (2 * 1.008 + 15.999), U.eq.ask.solve(), 0.3); });
test("redox et électrons : charges conservées", () => { assert.equal(4 * 3, 2 * U.el.ask.solve()); near(0.3 * 2, U.redox.ask.solve()); });
test("BF₃ : trois vecteurs à 120° dans un plan se compensent", () => { const a = (U.vs.ask.solve() * Math.PI) / 180; near(1 + Math.cos(a) + Math.cos(2 * a), 0); near(Math.sin(a) + Math.sin(2 * a), 0); });
test("ébullition à 3000 m : la règle simple suit Clausius-Clapeyron à 1 °C près", () => { const p = (1 - 0.0065 * 3000 / 288.15) ** 5.2559, T = 1 / (1 / 373.15 - (8.314 * Math.log(p)) / 40660) - 273.15; near(T, U.cond.ask.solve(), 1); });
test("stéréo-isomères : le compte direct donne 2³", () => { const s = new Set(); for (const a of "RS") for (const b of "RS") for (const c of "RS") s.add(a + b + c); assert.equal(s.size, U.iso.ask.solve()); });
test("dipeptide : la somme des atomes donne la même masse", () => { const M = (c, h, n, o) => 12.011 * c + 1.008 * h + 14.007 * n + 15.999 * o; near(M(2, 5, 1, 2) + M(3, 7, 1, 2) - M(0, 2, 0, 1), U.aa.ask.solve(), 0.3); });
test("ADN : un double brin construit base par base donne le même compte", () => { const one = [..."A".repeat(25) + "T".repeat(35) + "G".repeat(13) + "C".repeat(27)], P = { A: "T", T: "A", G: "C", C: "G" }, all2 = [...one, ...one.map((b) => P[b])], n = (b) => all2.filter((x) => x === b).length; assert.deepEqual([all2.length, n("A"), n("G")], [200, 60, U.na.ask.solve()]); });
test("amidon : couper la chaîne maillon par maillon", () => { let pieces = [500], cuts = 0; while (pieces.some((x) => x > 1)) { const x = pieces.pop(); if (x === 1) { pieces.unshift(1); continue; } cuts++; pieces.unshift(1); pieces.push(x - 1); } assert.equal(cuts, U.gl.ask.solve()); });
test("CO₂ : la masse suit les masses molaires", () => near((3 * 44.009) / 12.011, U.cy.ask.solve(), 0.02));
test("caféine : la loi exponentielle donne le même reste", () => near(80 * Math.exp((-Math.LN2 / 5) * 15), U.ma.ask.solve(), 1e-9));
test("pépite : le volume trouvé redonne la masse", () => near(U.det.ask.solve() * 8, 40));
test("sel : dissous et dépôt redonnent la masse versée", () => near(U.mat.ask.solve() + 36, 50));
import { isolate } from "../contenus/understand.js";
const L = "\u2066", R = "\u2069";
test("arabe : calculs et formules isolés, parenthèses de la phrase laissées à la phrase", () => {
  for (const [a, b] of [["الماء (H₂O) عند 100 °C.", `الماء (${L}H₂O${R}) عند ${L}100 °C${R}.`], ["رابطة H–H (436 kJ/mol) ثم", `رابطة ${L}H–H${R} (${L}436 kJ/mol${R}) ثم`], ["إذن x = 2 × (0.6 − x) ومنه", `إذن ${L}x = 2 × (0.6 − x)${R} ومنه`], ["100 − (−60) = 100 + 60 = 160 °C.", `${L}100 − (−60) = 100 + 60 = 160 °C${R}.`], ["نقيس [A] = 0.4 mol/L و [B]", `نقيس ${L}[A] = 0.4 mol/L${R} و ${L}[B]${R}`], ["في H₂ + Cl₂ → 2 HCl نكسر", `في ${L}H₂ + Cl₂ → 2 HCl${R} نكسر`]]) assert.equal(isolate(a), b);
  for (const [k, x] of all) for (const t of [x.why, x.sense, x.rule, x.ask.text, x.ask.steps, ...x.life, x.trap]) for (const m of isolate(t[2]).matchAll(/\u2066([^\u2069]*)\u2069/g)) { assert.equal((m[1].match(/\(/g) || []).length, (m[1].match(/\)/g) || []).length, k + " : " + m[1]); }
});
