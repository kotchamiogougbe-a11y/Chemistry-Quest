// Séparer un mélange (engines/separation.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as S from "../engines/separation.js";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + " ≠ " + b);
const play = (id, seq) => seq.reduce((st, [n, op]) => { const t = S.sepStep(st, n, op); assert.ok(t.r.ok, id + " : " + op + " refusé (" + t.r.why + ")"); return t.st; }, S.sepStart(id));

test("solubilité identique à celle de la paillasse du sel", () => {
  assert.equal(S.SEP_NACL_SOL, JSON.parse(fs.readFileSync(new URL("../knowledge/matiere-sel.json", import.meta.url))).lab.sol);
});
test("la matière se conserve : masse de départ + eau versée = masse présente + eau évaporée, corps par corps", () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const m of S.SEP_MISSIONS) for (let k = 0; k < 200; k++) {
    let st = S.sepStart(m.id);
    for (let i = 0; i < 9; i++) { const p = st.pots[Math.floor(rnd() * st.pots.length)]; if (!p) break; st = S.sepStep(st, p.n, S.SEP_OPS[Math.floor(rnd() * S.SEP_OPS.length)]).st; }
    for (const sub of Object.keys(S.SEP_SUB)) { const there = st.pots.reduce((a, p) => a + (p.c[sub] || 0), 0), start = m.mix[sub] || 0;
      near(there + (sub === "water" ? st.lost : 0), start + (sub === "water" ? st.added : 0)); }
    assert.equal(new Set(st.pots.map((p) => p.n)).size, st.pots.length);
    for (const p of st.pots) assert.ok(S.sepMass(p.c) > 0);
  }
});
test("chaque mission est réalisable ; nombre minimal d'opérations", () => {
  assert.deepEqual(Object.fromEntries(S.SEP_IDS.map((id) => [id, S.sepMin(id)])), { salt: 3, oil: 1, sea: 1, iron: 5, mud: 2, all: 4 });
});
test("solution attendue de chaque mission", () => {
  assert.ok(S.sepDone(play("salt", [[1, "water"], [1, "filter"], [2, "evap"]])));
  assert.ok(S.sepDone(play("oil", [[1, "settle"]])));
  assert.ok(S.sepDone(play("sea", [[1, "distill"]])));
  assert.ok(S.sepDone(play("iron", [[1, "magnet"], [2, "water"], [2, "water"], [2, "filter"], [3, "evap"]])));
  assert.ok(S.sepDone(play("mud", [[1, "filter"], [2, "distill"]])));
  assert.ok(S.sepDone(play("all", [[1, "magnet"], [2, "settle"], [3, "filter"], [4, "distill"]])));
});
test("trop peu d'eau : le sel non dissous reste avec le sable", () => {
  const st = play("iron", [[1, "magnet"], [2, "water"]]), r = S.sepApply("filter", st.pots[1].c);
  assert.deepEqual(r.notes, ["saltstuck"]); near(r.out[0].c.salt, 25 - 50 * 0.3589); assert.equal(S.sepWhere(r, "salt"), "both"); assert.equal(S.sepWhere(r, "sand"), "residue");
});
test("l'argile traverse le papier filtre, le sable non", () => {
  const r = S.sepApply("filter", S.sepMission("mud").mix); assert.equal(S.sepWhere(r, "clay"), "filtrate"); assert.equal(S.sepWhere(r, "sand"), "residue"); assert.ok(r.notes.includes("claypass"));
  assert.equal(S.sepApply("filter", r.out[1].c).why, "clayonly");
});
test("évaporer l'eau de mer rend le sel mais perd l'eau : mission à recommencer", () => {
  const st = play("sea", [[1, "evap"]]); assert.equal(S.sepDone(st), false); assert.equal(S.sepStuck(st), true); assert.equal(S.sepGoals(st).find((g) => g.k === "salt").ok, true);
});
test("opérations inutiles : refusées avec la raison, rien ne change", () => {
  const w = (op, c) => S.sepApply(op, c).why;
  assert.equal(w("magnet", { sand: 1, salt: 1 }), "noiron"); assert.equal(w("filter", { sand: 1, salt: 1 }), "noliquid"); assert.equal(w("filter", { water: 10, salt: 1 }), "saltonly");
  assert.equal(w("filter", { water: 10, oil: 1 }), "oilfilter"); assert.equal(w("settle", { water: 10, sand: 1 }), "nolayers"); assert.equal(w("evap", { sand: 1 }), "nowater");
  assert.equal(w("distill", { water: 10, oil: 5 }), "oilheat"); assert.equal(w("distill", { water: 10 }), "pure"); assert.equal(w("water", { water: 5 }), "pure"); assert.equal(w("magnet", { iron: 5 }), "pure");
  const st = S.sepStart("salt"), t = S.sepStep(st, 1, "magnet"); assert.equal(t.st, st);
});
test("la question de prédiction de chaque mission a une réponse", () => {
  const seq = { salt: [[1, "water"]], iron: [[1, "magnet"], [2, "water"], [2, "water"]], all: [[1, "magnet"], [2, "settle"], [3, "filter"]] };
  const want = { salt: "filtrate", oil: "top", sea: "flask", iron: "filtrate", mud: "filtrate", all: "flask" };
  for (const m of S.SEP_MISSIONS) { const st = play(m.id, seq[m.id] || []), r = st.pots.map((p) => S.sepApply(m.ask.op, p.c)).find((x) => x.ok && S.sepWhere(x, m.ask.sub)); assert.equal(S.sepWhere(r, m.ask.sub), want[m.id], m.id); }
});
test("sauvegarde abîmée : rien d'inventé", () => { assert.deepEqual(S.sepLoad(null), []); assert.deepEqual(S.sepLoad({ done: ["oil", "x", "oil", 3, "salt"] }), ["salt", "oil"]); assert.deepEqual(S.sepLoad({ done: "oil" }), []); });
