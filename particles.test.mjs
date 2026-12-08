// Fiches des particules (étape 2.3) : cohérence interne des constantes CODATA 2022 utilisées.
import { test } from "node:test";
import assert from "node:assert/strict";
import { MP_U, MN_U, ME_U, MP_MEV, MN_MEV, ME_MEV, U_MEV, MP_ME } from "../engines/constants.js";
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
test("masse en u × 931,494 MeV/u = énergie de masse (à 10⁻⁸ près)", () => {
  for (const [u, mev] of [[MP_U, MP_MEV], [MN_U, MN_MEV], [ME_U, ME_MEV]]) assert.ok(rel(u * U_MEV, mev) < 1e-8, `${u} ${mev}`);
});
test("rapport proton/électron cohérent avec MP_ME", () => { assert.ok(rel(MP_U / ME_U, MP_ME) < 1e-9); assert.ok(rel(MP_MEV / ME_MEV, MP_ME) < 1e-9); });
test("le neutron est plus lourd que le proton d'environ 1,293 MeV", () => { assert.ok(Math.abs(MN_MEV - MP_MEV - 1.29333) < 1e-4); });
