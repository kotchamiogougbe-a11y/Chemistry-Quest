/* Règles de Slater : valeurs classiques des manuels, recalculées à la main (Slater 1930). */
import test from "node:test";
import assert from "node:assert/strict";
import { slaterZeff, slaterZeffOuter, outerSubshell } from "../engines/slater.js";

const cfg = (s) => s.split(" ").map((t) => { const m = /^(\d)([spdf])(\d+)$/.exec(t); return { n: +m[1], l: "spdf".indexOf(m[2]), count: +m[3] }; });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} au lieu de ${b}`);

test("sodium, électron 3s : Z* = 11 − (8 × 0,85 + 2 × 1) = 2,20", () => near(slaterZeffOuter(11, cfg("1s2 2s2 2p6 3s1")), 2.2));
test("oxygène, électron 2p : Z* = 8 − (5 × 0,35 + 2 × 0,85) = 4,55", () => near(slaterZeffOuter(8, cfg("1s2 2s2 2p4")), 4.55));
test("chlore, électron 3p : Z* = 17 − (6 × 0,35 + 8 × 0,85 + 2) = 6,10", () => near(slaterZeffOuter(17, cfg("1s2 2s2 2p6 3s2 3p5")), 6.1));
test("hélium, électron 1s : Z* = 2 − 0,30 = 1,70", () => near(slaterZeffOuter(2, cfg("1s2")), 1.7));
test("zinc, électron 4s : Z* = 30 − (0,35 + 18 × 0,85 + 10) = 4,35", () => near(slaterZeffOuter(30, cfg("1s2 2s2 2p6 3s2 3p6 3d10 4s2")), 4.35));
test("fer, électron 3d : Z* = 26 − (5 × 0,35 + 18) = 6,25", () => near(slaterZeff(26, cfg("1s2 2s2 2p6 3s2 3p6 3d6 4s2"), 3, 2), 6.25));
test("potassium, électron 4s : Z* = 19 − (8 × 0,85 + 10) = 2,20", () => near(slaterZeffOuter(19, cfg("1s2 2s2 2p6 3s2 3p6 4s1")), 2.2));
test("l'électron externe d'un métal de transition est 4s, pas 3d", () => assert.deepEqual(outerSubshell(cfg("1s2 2s2 2p6 3s2 3p6 3d6 4s2")), { n: 4, l: 0, count: 2 }));
test("le long de la période 2, Z* de l'électron externe augmente de 0,65 à chaque élément (Li → Ne)", () => {
  const p2 = ["1s2 2s1", "1s2 2s2", "1s2 2s2 2p1", "1s2 2s2 2p2", "1s2 2s2 2p3", "1s2 2s2 2p4", "1s2 2s2 2p5", "1s2 2s2 2p6"].map((c, i) => slaterZeffOuter(3 + i, cfg(c)));
  for (let k = 1; k < p2.length; k++) near(p2[k] - p2[k - 1], 0.65);
});
