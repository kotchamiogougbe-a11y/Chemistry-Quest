// Pluriel des compteurs (arabe, règles Unicode CLDR) et contrôle de tous les textes qui l'utilisent.
import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { RX_N, plN, arPlCat } from "../engines/plural.js";
const F = "{n:شاشة واحدة|شاشتان|# شاشات|# شاشة|# شاشة}";
test("catégories CLDR de l'arabe", () => {
  assert.deepEqual([0, 1, 2, 3, 10, 11, 99, 100, 101, 102, 103, 110, 111, 1.5].map(arPlCat), [4, 0, 1, 2, 2, 3, 3, 4, 4, 4, 2, 2, 3, 4]);
  assert.equal(F.replace(RX_N, plN(1)), "شاشة واحدة"); assert.equal(F.replace(RX_N, plN(2)), "شاشتان");
  assert.equal(F.replace(RX_N, plN(5)), "5 شاشات"); assert.equal(F.replace(RX_N, plN(15)), "15 شاشة"); assert.equal(F.replace(RX_N, plN(100)), "100 شاشة");
  assert.equal("{n} écrans".replace(RX_N, plN(3)), "3 écrans", "un {n} simple est remplacé tel quel"); assert.equal("Niveau {n}".replace(RX_N, plN(0)), "Niveau 0");
});
test("chaque forme arabe a ses 5 cas et ne s'emploie qu'avec la fonction de pluriel", () => {
  const src = readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8");
  const forms = [...src.matchAll(/\{n:([^}]*)\}/g)].map((m) => m[1]); assert.ok(forms.length >= 29, "formes trouvées : " + forms.length);
  for (const f of forms) { const p = f.split("|"); assert.equal(p.length, 5, f); assert.ok(p.slice(2).every((x) => x.includes("#")), "le nombre apparaît de 3 à l'infini : " + f); }
  assert.ok(!src.includes('.replace("{n}"'), "plus aucun remplacement direct de {n} dans l'interface");
  for (const f of readdirSync(new URL("../engines/", import.meta.url))) if (f.endsWith(".js")) assert.ok(!readFileSync(new URL("../engines/" + f, import.meta.url), "utf8").includes('.replace("{n}"'), f);
});
test("studio : le singulier arabe existe et le compteur dit « شاشة واحدة »", () => {
  const src = readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8"); assert.ok(src.includes('nStep1: "شاشة واحدة"'));
  assert.ok(/className="cq-gm-bar" role="progressbar" aria-label=/.test(src), "la barre de progression du jeu a un nom accessible");
});
import * as K from "../engines/constants.js";
test("constantes : valeurs CODATA 2022 (NIST SP 961)", () => {
  assert.equal(K.RY_EV, 13.60569312299); assert.equal(K.MP_ME, 1836.152673426); assert.equal(K.A0_PM, 52.9177210544); assert.equal(K.U_MEV, 931.49410372);
  assert.equal(K.MP_U, 1.0072764665789); assert.equal(K.MN_U, 1.00866491606); assert.equal(K.ME_U, 5.485799090441e-4);
  assert.equal(K.MP_MEV, 938.27208943); assert.equal(K.MN_MEV, 939.56542194); assert.equal(K.ME_MEV, 0.51099895069);
});
