import test from "node:test"; import assert from "node:assert/strict";
import { photonHit, emissions, absorptions, collide, recombine, popRatio, stateKind, e1Allowed, meanRadiusPm, bohrRadiusPm, band, validState, stateName, degeneracy } from "../engines/hstates.js";
import { bohrEnergy } from "../engines/hydrogen.js";
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + " ≠ " + b);
const S = (n, l) => ({ ion: false, n, l });
test("énergies de l'hydrogène (masse réduite) : ionisation 13,598 eV, Lyman α 10,199 eV, Hα 656,47 nm (vide)", () => {
  near(-bohrEnergy(1), 13.5984, 1e-3); near(bohrEnergy(2) - bohrEnergy(1), 10.1988, 1e-3);
  const ha = emissions(S(3, 1)).find((x) => x.to.n === 2); near(ha.nm, 656.47, 0.02); assert.equal(ha.series, "Balmer"); });
test("règle Δl = ±1 : 2s ne peut pas émettre un seul photon (métastable), 2p peut", () => {
  assert.deepEqual(emissions(S(2, 0)), []); assert.equal(stateKind(S(2, 0)), "metastable"); assert.equal(emissions(S(2, 1)).length, 1);
  assert.deepEqual(emissions(S(1, 0)), []); assert.ok(!e1Allowed(S(3, 0), S(1, 0))); assert.ok(e1Allowed(S(3, 1), S(1, 0)));
  assert.deepEqual(emissions(S(3, 2)).map((x) => x.to.n + "" + x.to.l), ["21"]); });
test("absorption depuis 1s : uniquement vers des états p", () => { for (const a of absorptions(S(1, 0), 6)) assert.equal(a.to.l, 1); });
test("photon : absorption résonante, émission stimulée, photoionisation, transparence", () => {
  const d12 = bohrEnergy(2) - bohrEnergy(1);
  const a = photonHit(S(1, 0), d12); assert.equal(a.kind, "abs"); assert.deepEqual(a.to, S(2, 1));
  assert.equal(photonHit(S(1, 0), d12 + 0.1).kind, "pass");
  const st = photonHit(S(2, 1), d12); assert.equal(st.kind, "stim"); assert.deepEqual(st.to, S(1, 0));
  const pi = photonHit(S(1, 0), 15); assert.equal(pi.kind, "photoion"); near(pi.to.ek, 15 - 13.5984, 1e-3);
  assert.equal(photonHit(S(2, 0), d12).kind, "photoion", "2s : pas d'émission stimulée vers 1s (interdite), mais 10,2 eV dépassent les 3,4 eV nécessaires pour ioniser depuis n = 2"); assert.ok(st.alsoIon);
  const p2 = photonHit(S(2, 0), bohrEnergy(3) - bohrEnergy(2)); assert.equal(p2.kind, "abs"); assert.deepEqual(p2.to, S(3, 1)); });
test("collision électronique : peut peupler 2s ; conservation de l'énergie", () => {
  const c = collide(S(1, 0), 12, S(2, 0)); assert.ok(c.ok); near(c.left + c.dE, 12, 1e-12); assert.deepEqual(c.to, S(2, 0));
  assert.equal(collide(S(1, 0), 9, S(2, 0)).ok, false); const ion = collide(S(1, 0), 20, { ion: true }); assert.ok(ion.ok); near(ion.left, 20 - 13.5984, 1e-3); });
test("recombinaison : le photon emporte l'énergie cinétique plus l'énergie de liaison", () => { const r = recombine(1, 1); near(r.E, 14.5984, 1e-3); assert.equal(band(r.nm), "uv"); });
test("équilibre thermique : 2 sur 1 quasi nul au Soleil, nul à 300 K", () => { const r = popRatio(2, 5800); assert.ok(r > 1e-9 && r < 1e-8); assert.ok(popRatio(2, 300) < 1e-150); });
test("états de Rydberg : taille en n²", () => { near(bohrRadiusPm(100) / 1e6, 0.529, 0.001); near(meanRadiusPm(1, 0), 1.5 * 52.9177, 1e-3); assert.equal(stateKind(S(20, 0)), "rydberg"); });
test("utilitaires", () => { assert.ok(validState(S(3, 2))); assert.ok(!validState(S(2, 2))); assert.equal(stateName(S(4, 3)), "4f"); assert.equal(degeneracy(3), 18); assert.equal(band(656), "vis"); assert.equal(band(1875), "ir"); });
