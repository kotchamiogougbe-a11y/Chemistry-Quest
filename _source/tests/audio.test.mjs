// AUDIO ENGINE 001 : niveaux indépendants, profils, sauvegarde sûre, déduplication, couches, narration.
import test from "node:test"; import assert from "node:assert/strict";
import { busGain, normPrefs, applyProfile, decide, audioState, PROFILES, MAX_SFX } from "../engines/audio.js";
const base = () => applyProfile(normPrefs({}), "immersion");
test("niveaux indépendants et coupure par bus", () => {
  const p = { ...base(), mix: { master: 0.5, music: 0.8, amb: 0.4, sfx: 1, voice: 1, sonif: 0.2 } };
  assert.equal(busGain(p, "music"), 0.4); assert.equal(busGain(p, "sfx"), 0.5); assert.equal(busGain(p, "sonif"), 0.1);
  assert.equal(busGain({ ...p, music: false }, "music"), 0); assert.equal(busGain({ ...p, music: false }, "sfx"), 0.5); });
test("narration : musique et ambiance atténuées, voix et effets intacts", () => {
  const p = base(); assert.ok(Math.abs(busGain(p, "music", true) - busGain(p, "music") * 0.25) < 1e-12); assert.equal(busGain(p, "voice", true), busGain(p, "voice")); });
test("profils : silence coupe tout ; classe coupe la musique et garde la voix", () => {
  const s = applyProfile(base(), "silence"); for (const b of ["master", "music", "amb", "sfx", "voice", "sonif"]) assert.equal(busGain(s, b), 0);
  const c = applyProfile(base(), "classroom"); assert.equal(busGain(c, "music"), 0); assert.ok(busGain(c, "voice") > 0); assert.equal(Object.keys(PROFILES).length, 6); });
test("sauvegarde sûre : valeurs bornées, profil inconnu, anciennes clés reprises", () => {
  const p = normPrefs({ music: 1, mix: { master: 7, music: -2, sfx: "x" }, profile: "zz" }); assert.equal(p.mix.master, 1); assert.equal(p.mix.music, 0); assert.equal(p.mix.sfx, 0); assert.equal(p.profile, "custom");
  const old = normPrefs({ music: true, sfx: true, mv: 0.3, sv: 0.9 }); assert.equal(old.mix.music, 0.3); assert.equal(old.mix.sfx, 0.9);
  assert.deepEqual(Object.keys(normPrefs(null).mix).sort(), ["amb", "master", "music", "sfx", "sonif", "voice"]); });
test("événements rapides : un effet par intervalle, pas de double lecture", () => {
  const st = audioState(), p = base(); let played = 0;
  for (let t = 0; t < 1000; t += 20) if (decide(st, "build.add", t, p).sfx) played++;
  assert.equal(played, 9);   // intervalle de 120 ms : t = 0, 120 (140), … → 9 effets sur 1 s au lieu de 50
  assert.equal(decide(st, "success", 2000, p).sfx, "milestone"); assert.equal(decide(st, "success", 2100, p).skip, "dedup"); });
test("couches : la réussite ajoute l'orchestration ; l'erreur retire le rythme ; profil calme sans rythme ; adaptation désactivable", () => {
  const st = audioState(), p = base(); decide(st, "mission.start", 0, p); assert.deepEqual(st.layers, { atmosphere: 1, harmony: 1, rhythm: 0, orchestration: 0 });   // construction : texture discrète
  decide(st, "success", 1000, p); assert.equal(st.layers.orchestration, 1); decide(st, "mission.exit", 2000, p); assert.equal(st.layers.rhythm, 1);
  const calm = applyProfile(base(), "concentration"), st2 = audioState(); st2.layers.rhythm = 1; decide(st2, "mission.start", 0, calm); assert.equal(st2.layers.rhythm, 0);
  const fixed = { ...base(), adapt: false }, st3 = audioState(); decide(st3, "mission.start", 0, fixed); assert.equal(st3.layers.rhythm, 1); assert.equal(st3.layers.orchestration, 1); });
test("effets coupés ou plafond atteint : aucune lecture, mais la décision reste valide", () => {
  const st = audioState(); assert.equal(decide(st, "build.bond", 0, { ...base(), sfx: false }).sfx, null);
  const st2 = audioState(); st2.active = MAX_SFX; assert.equal(decide(st2, "build.bond", 0, base()).sfx, null); assert.equal(decide(audioState(), "nope", 0, base()).skip, "unknown"); });
