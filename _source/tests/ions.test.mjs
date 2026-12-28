// Phase 3, étape 3 : ions à un seul électron (He⁺, Li²⁺) — calcul de Bohr avec masse du noyau, raies He II du NIST.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hydrogenLines, matchMeasured, seriesLimit, NUC_MASS_ME, bohrEnergy } from "../engines/hydrogen.js";
import { HE2_STRONG } from "../data/helines.js";
const he = matchMeasured(hydrogenLines([1, 2, 3, 4, 5, 6], 12, 2, NUC_MASS_ME[2]), HE2_STRONG);
test("masses des noyaux : α = 7294,299 541 71 mₑ (CODATA 2022) ; ⁷Li ≈ 12 786,4 mₑ", () => {
  assert.equal(NUC_MASS_ME[2], 7294.29954171); assert.ok(Math.abs(NUC_MASS_ME[3] - 12786.39) < 0.01);
});
test("les 38 raies He II du NIST sont toutes associées à une transition, chacune une seule fois", () => {
  const used = he.flatMap((l) => l.comps.map((c) => c[0])), all = [...HE2_STRONG.vac, ...HE2_STRONG.air].map((c) => c[0]);
  assert.equal(all.length, 38); assert.equal(used.length, 38); assert.equal(new Set(used).size, 38);
});
test("He⁺ : calcul et mesure s'accordent à mieux que 60 ppm ; 4 → 3 ≈ 468,57 nm (air)", () => {
  for (const l of he.filter((x) => x.meas)) assert.ok(Math.abs(l.rel) < 60e-6, `${l.up}→${l.low}`);
  assert.ok(Math.abs(he.find((l) => l.up === 4 && l.low === 3).meas - 468.568) < 0.002);
});
test("énergies en Z² : He⁺ ≈ 4 × H et Li²⁺ ≈ 9 × H, à la masse du noyau près", () => {
  const h = bohrEnergy(1, 1, NUC_MASS_ME[1]);
  assert.ok(Math.abs(bohrEnergy(1, 2, NUC_MASS_ME[2]) / h - 4) < 4 * 5e-4); assert.ok(Math.abs(bohrEnergy(1, 3, NUC_MASS_ME[3]) / h - 9) < 9 * 5e-4);
  assert.ok(Math.abs(seriesLimit(1, 2, NUC_MASS_ME[2]) - 22.785) < 0.001);
});
test("coïncidence He⁺ 6 → 4 et Hα : écart relatif ≈ 4 × 10⁻⁴, dû aux masses des noyaux", () => {
  const a = he.find((l) => l.up === 6 && l.low === 4).vac, b = hydrogenLines([2], 3)[0].vac;
  const expect = (1 + 1 / NUC_MASS_ME[2]) / (1 + 1 / NUC_MASS_ME[1]);
  assert.ok(Math.abs(a / b - expect) < 1e-12); assert.ok(Math.abs(1 - a / b - 4.07e-4) < 0.05e-4);
});
test("effet isotopique : Hα du deutérium est plus courte d'environ 0,18 nm que celle de l'hydrogène", async () => {
  const { transitionWavelength } = await import("../engines/hydrogen.js"); const { MP_U, MN_U, ME_U } = await import("../engines/constants.js");
  const dH = transitionWavelength(3, 2, 1, MP_U / ME_U) - transitionWavelength(3, 2, 1, (MP_U + MN_U) / ME_U);
  assert.ok(dH > 0.17 && dH < 0.19, String(dH));
});
