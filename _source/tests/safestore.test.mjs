// Sauvegardes prudentes : une sauvegarde illisible n'est jamais traitée comme vide ni écrasée sans copie exacte.
import test from "node:test";
import assert from "node:assert/strict";
import { quarantine, listQuarantine, readGuarded, QUAR_PREFIX, QUAR_MAX } from "../engines/safestore.js";
import { GAME_KEY, GAME_VERSION, gameOpen, gameReadStore, gameLoad, completeMission, gameEmpty } from "../engines/game.js";

// faux localStorage ; « full » simule un stockage plein (setItem lève une erreur)
function store(init = {}, full = false) {
  const m = new Map(Object.entries(init));
  return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (full) throw new Error("QuotaExceededError"); m.set(k, String(v)); }, removeItem: (k) => m.delete(k), dump: () => Object.fromEntries(m) };
}
const T0 = new Date("2026-12-29T15:00:00.000Z");
const play = (s) => s.setItem(GAME_KEY, JSON.stringify(completeMission(gameEmpty(), "c1.m01", { hints: 0 }).state));   // ce que fait l'application après la lecture

test("quarantaine : copie exacte, vérifiée, sans doublon, clé acceptée par l'import « Mon laboratoire »", () => {
  const s = store();
  const k = quarantine(s, GAME_KEY, '{"v":2,"x":1}', T0);
  assert.equal(k, QUAR_PREFIX + "game:2026-12-29T15-00-00-000Z");
  assert.equal(s.getItem(k), '{"v":2,"x":1}');
  assert.equal(quarantine(s, GAME_KEY, '{"v":2,"x":1}', new Date("2026-12-30T00:00:00Z")), k, "même donnée : pas de seconde copie");
  assert.match(k, /^cq:[A-Za-z0-9:_.-]{1,60}$/, "format de clé repris par l'import");
  const k2 = quarantine(s, GAME_KEY, '{"v":3}', T0); assert.notEqual(k2, k, "même instant, autre donnée : nouvelle clé");
  assert.deepEqual(listQuarantine(s).map((q) => q.of), ["game", "game"]);
});

test("quarantaine impossible (stockage plein, donnée trop grande, rien à garder) → null", () => {
  assert.equal(quarantine(store({}, true), GAME_KEY, "abc", T0), null);
  assert.equal(quarantine(store(), GAME_KEY, "x".repeat(QUAR_MAX + 1), T0), null);
  assert.equal(quarantine(store(), GAME_KEY, "", T0), null);
});

test("readGuarded : rien, valide, JSON abîmé, forme inattendue", () => {
  const s = store({ "cq:notes": "[1,2]", "cq:carnet": "{oops", "cq:quest": '{"pas":"done"}' });
  assert.deepEqual(readGuarded(s, "cq:vide", null, T0), { value: null, status: "none", kept: null, safe: true });
  assert.deepEqual(readGuarded(s, "cq:notes", Array.isArray, T0).value, [1, 2]);
  const c = readGuarded(s, "cq:carnet", (v) => !!(v && v.mols), T0);
  assert.equal(c.status, "corrupt"); assert.equal(c.safe, true); assert.equal(s.getItem(c.kept), "{oops");
  const q = readGuarded(s, "cq:quest", (v) => !!(v && v.done), T0);
  assert.equal(q.status, "invalid"); assert.equal(s.getItem(q.kept), '{"pas":"done"}');
  assert.equal(s.getItem("cq:carnet"), "{oops", "l'original n'est pas touché par la lecture");
});

test("gameOpen : chaque cas reçoit un statut, jamais d'exception", () => {
  const cas = [[null, "none"], ["", "none"], ["{", "corrupt"], ["[]", "corrupt"], ["42", "corrupt"], ['"texte"', "corrupt"], ["null", "corrupt"],
    ['{"done":{}}', "unknown"], ['{"v":0}', "unknown"], ['{"v":"1"}', "unknown"], ['{"v":1.5}', "unknown"], ['{"v":-3}', "unknown"],
    ['{"v":' + (GAME_VERSION + 1) + "}", "future"], ['{"v":99,"done":{"c1.m01":{}}}', "future"],
    ['{"v":1}', "ok"], ['{"v":1,"done":{"c1.m01":{}}}', "ok"],
    ['{"v":1,"done":{"c1.m01":5}}', "partial"], ['{"v":1,"done":[]}', "partial"], ['{"v":1,"atoms":["H","Xx"]}', "partial"], ['{"v":1,"mols":[7]}', "partial"]];
  for (const [t, want] of cas) assert.equal(gameOpen(t).status, want, String(t));
  assert.equal(gameOpen('{"v":5}').version, 5);
});

test("sauvegarde incomplète : les champs manquants prennent leur valeur par défaut, rien n'est écarté", () => {
  const r = gameOpen('{"v":1,"done":{"c1.m01":{}}}');
  assert.equal(r.status, "ok"); assert.deepEqual(r.state.done["c1.m01"], { hints: 0, tries: 0, at: "" }); assert.ok(r.state.xp > 0);
});

for (const [nom, texte] of [["future", '{"v":2,"done":{"c1.m01":{"hints":0}},"nouveau":"champ"}'], ["inconnue", '{"v":0,"done":{}}'], ["abîmée", '{"v":1,"done":{'], ["en partie illisible", '{"v":1,"done":{"c1.m01":{"hints":0},"c1.m02":"?"}}']]) {
  test(`version ${nom} : l'original est gardé tel quel avant que l'application écrive`, () => {
    const s = store({ [GAME_KEY]: texte });
    const r = gameReadStore(s, quarantine, T0);
    assert.notEqual(r.status, "ok"); assert.equal(r.safe, true); assert.equal(s.getItem(r.kept), texte);
    play(s);                                     // l'application enregistre ensuite sa propre progression
    assert.equal(s.getItem(r.kept), texte, "la copie survit à l'écriture");
    assert.equal(gameReadStore(s, quarantine, T0).status, "ok");
    gameReadStore(s, quarantine, T0); assert.equal(listQuarantine(s).length, 1, "pas de nouvelle copie à chaque lecture");
  });
}

test("copie impossible → safe = false : l'application ne doit pas écrire", () => {
  const s = store({ [GAME_KEY]: '{"v":9}' }, true);
  const r = gameReadStore(s, quarantine, T0);
  assert.equal(r.status, "future"); assert.equal(r.kept, null); assert.equal(r.safe, false);
});

test("missions inconnues de ce catalogue : gardées dans « keep », à la lecture comme après une réussite", () => {
  const raw = { v: 1, done: { "c1.m01": { hints: 0 }, "c99.m01": { hints: 2, futur: true } } };
  const st = gameLoad(raw);
  assert.deepEqual(st.keep, { done: { "c99.m01": { hints: 2, futur: true } } });
  assert.equal(gameOpen(JSON.stringify(raw)).status, "ok");
  const after = completeMission(st, "c1.m02", { hints: 0 }).state;
  assert.deepEqual(after.keep, st.keep, "une réussite ne fait pas disparaître ce qui est gardé");
  assert.deepEqual(gameLoad(JSON.parse(JSON.stringify(after))).keep, st.keep, "aller-retour par le texte enregistré");
  assert.equal(gameLoad(JSON.parse(JSON.stringify(after))).xp, after.xp, "les missions gardées ne rapportent pas d'XP ici");
});
