/* Diagrammes de phases : les courbes passent par les points mesurés, et l'état prévu correspond aux faits connus. */
import test from "node:test";
import assert from "node:assert/strict";
import { phaseModel, ATM } from "../engines/phase.js";
import { PHASE } from "../data/phase.js";
import { ELDATA, SUBLIM } from "../data/elements.js";

const K = (c) => c + 273.15;
const model = (z) => { const d = PHASE[z], [, , b] = ELDATA[z - 1]; return phaseModel({ ...d, Tb: b == null || SUBLIM[z] ? null : K(b), Ts: SUBLIM[z] && b != null ? K(b) : null }); };
const rel = (a, b) => Math.abs(a - b) / b;

test("chaque corps simple : point triple sous le point critique, et fusion normale cohérente avec le point triple (±1 K)", () => {
  for (const [z, d] of Object.entries(PHASE)) {
    if (d.Pc != null) { assert.ok(d.Tc > d.Tt && d.Pc > d.Pt, "Z=" + z); }
    const m = ELDATA[z - 1][1]; if (m != null && !SUBLIM[z]) assert.ok(Math.abs(K(m) - d.Tt) < 1.2, `Z=${z} : fusion ${K(m)} K, point triple ${d.Tt} K`);
  }
});
test("la courbe de vaporisation passe exactement par le point triple, l'ébullition normale et le point critique", () => {
  for (const z of [7, 8, 18, 53, 54, 80]) { const M = model(+z), d = PHASE[z];
    assert.ok(rel(M.pv(d.Tt), d.Pt) < 1e-9); assert.ok(rel(M.pv(K(ELDATA[z - 1][2])), ATM) < 1e-9); assert.ok(rel(M.pv(d.Tc), d.Pc) < 1e-9); }
});
test("sous 1 atm : azote liquide à −196 °C, gaz à −190 °C ; solide à −215 °C", () => {
  const M = model(7); assert.equal(M.state(K(-196), ATM), "l"); assert.equal(M.state(K(-190), ATM), "g"); assert.equal(M.state(K(-215), ATM), "s");
});
test("iode sous 1 atm : il fond (point triple à 12 kPa, sous 1 atm) ; sous 10 kPa, il passe du solide au gaz sans fondre", () => {
  const M = model(53); assert.equal(M.state(K(120), ATM), "l"); assert.equal(M.state(K(100), ATM), "s");
  assert.equal(M.state(K(100), 10000), "s"); for (let c = 100; c <= 200; c += 2) assert.notEqual(M.state(K(c), 10000), "l", c + " °C");
});
test("arsenic sous 1 atm : solide sous 614 °C, gaz au-dessus, jamais liquide (point triple à 3,6 MPa)", () => {
  const M = model(33); assert.equal(M.state(K(500), ATM), "s"); assert.equal(M.state(K(700), ATM), "g");
  for (let c = 300; c <= 1500; c += 20) assert.notEqual(M.state(K(c), ATM), "l", c + " °C");
  assert.ok(Math.abs(M.ps(K(614)) - ATM) / ATM < 1e-9); assert.equal(M.state(K(830), 5e6), "l"); assert.equal(M.state(1700, 5e6), "g");
});
test("au-delà du point critique : fluide supercritique (argon à 200 K et 6 MPa)", () => {
  assert.equal(model(18).state(200, 6e6), "sc"); assert.equal(model(18).state(200, 1e6), "g");
});
test("mercure liquide à 25 °C sous 1 atm, gaz à 400 °C", () => {
  const M = model(80); assert.equal(M.state(K(25), ATM), "l"); assert.equal(M.state(K(400), ATM), "g");
});
