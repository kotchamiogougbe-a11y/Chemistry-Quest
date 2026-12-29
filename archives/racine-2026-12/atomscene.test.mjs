// Géométrie de la scène atomique (engines/atomScene.js) : invariants physiques et de dessin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { shellRadii, thomsonLayout, orbitsFor, electronLayout, nucleusPacking } from "../engines/atomScene.js";

// sous-couches remplies selon Klechkowski (suffisant pour ces tests : pas d'exception de remplissage)
const ORDER = [[1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2],[4,1],[5,0],[4,2],[5,1],[6,0],[4,3],[5,2],[6,1],[7,0],[5,3],[6,2],[7,1]];
const subsFor = (e) => { const out = []; for (const [n, l] of ORDER) { if (e <= 0) break; const c = Math.min(2 * (2 * l + 1), e); out.push({ n, l, count: c }); e -= c; }
  return out.sort((a, b) => a.n - b.n || a.l - b.l); };
const col = (l) => ["#s", "#p", "#d", "#f"][l];
const MODELS = ["edu", "bohr", "sommerfeld", "rutherford", "thomson", "quantum", "orbital"];

test("rayons des couches : croissants, entre 64 et 212 (110 pour une seule couche)", () => {
  assert.deepEqual(shellRadii(subsFor(2)), { 1: 110 });
  for (const e of [10, 26, 54, 118]) { const r = Object.values(shellRadii(subsFor(e)));
    assert.equal(r[0], 64); assert.equal(r[r.length - 1], 212); for (let i = 1; i < r.length; i++) assert.ok(r[i] > r[i - 1]); }
});

test("chaque électron est dessiné une fois et une seule, quel que soit le modèle (sauf orbitale seule)", () => {
  for (const e of [1, 2, 6, 10, 18, 26, 47, 92, 118]) {
    const subs = subsFor(e), shellR = shellRadii(subs), th = thomsonLayout(e, e);
    for (const m of MODELS) {
      const orbits = orbitsFor(m, subs, shellR, e, col);
      const els = electronLayout(m, { orbits, thomson: th, subs, shellR, subColor: col });
      assert.equal(els.length, m === "orbital" ? 0 : Math.min(e, 169), `${m} Z=${e}`);
      if (["edu", "bohr", "sommerfeld", "rutherford"].includes(m)) assert.equal(orbits.reduce((t, o) => t + o.count, 0), e, m);
    }
  }
});

test("Bohr : une orbite par couche, avec le nombre réel d'électrons de la couche", () => {
  const subs = subsFor(26), o = orbitsFor("bohr", subs, shellRadii(subs), 26, col);
  assert.deepEqual(o.map((x) => x.count), [2, 8, 14, 2]);
});

test("Sommerfeld : ellipse b/a = (l+1)/n ; orbite circulaire pour l = n − 1", () => {
  const subs = subsFor(18), o = orbitsFor("sommerfeld", subs, shellRadii(subs), 18, col);
  for (const x of o) { assert.ok(Math.abs(x.b / x.a - (x.l + 1) / x.n) < 1e-12); if (x.l === x.n - 1) assert.equal(x.c, 0); }
});

test("vue pédagogique : anneaux hors du noyau (≥ 64) et dans le cadre (≤ 212), couleur par sous-couche", () => {
  for (const e of [1, 26, 118]) { const subs = subsFor(e), o = orbitsFor("edu", subs, shellRadii(subs), e, col);
    o.forEach((x, i) => { assert.ok(x.a >= 64 && x.a <= 212 + 1e-9); assert.equal(x.color, col(subs[i].l)); }); }
});

test("noyau : Z protons, A nucléons, tous dans la sphère unité", () => {
  for (const [Z, N] of [[1, 0], [2, 2], [6, 6], [26, 30], [92, 146], [118, 176]]) {
    const { pts, dotR, sphereR } = nucleusPacking(Z, N, 440);
    assert.equal(pts.length, Z + N); assert.equal(pts.filter((p) => p.p).length, Z);
    for (const p of pts) assert.ok(Math.hypot(p.x, p.y, p.z) <= 1 + 1e-9);
    assert.ok(dotR >= 2.2 && dotR <= 9 && sphereR > 0);
  }
});

test("Thomson : électrons à l'intérieur de la sphère positive", () => {
  for (const e of [1, 8, 50, 118]) { const t = thomsonLayout(e, e);
    for (const p of t.pts) assert.ok(Math.hypot(p.x, p.y) < t.Rp); }
});

test("modèle quantique : le nuage tient dans le cadre (rayon tiré maximal ≤ 235)", async () => {
  const { quantumFit } = await import("../engines/atomScene.js");
  for (const e of [1, 10, 26, 54, 118]) { const ORD = [[1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2],[4,1],[5,0],[4,2],[5,1],[6,0],[4,3],[5,2],[6,1],[7,0],[5,3],[6,2],[7,1]];
    let left = e; const subs = []; for (const [n, l] of ORD) { if (left <= 0) break; const c = Math.min(2 * (2 * l + 1), left); subs.push({ n, l, count: c }); left -= c; }
    subs.sort((a, b) => a.n - b.n || a.l - b.l); const sh = shellRadii(subs), k = quantumFit(sh);
    const els = electronLayout("quantum", { orbits: [], thomson: null, subs, shellR: sh, subColor: () => "#fff" });
    for (const m of els) assert.ok(m.R * 1.45 <= 235 + 1e-9, `Z=${e}`); assert.ok(k > 0 && k <= 1); }
});
