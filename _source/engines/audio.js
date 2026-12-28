/* AUDIO ENGINE 001 — logique pure (GRAND MASTER 001 rév. 2, § 7 bis), indépendante de l'interface et des règles scientifiques.
   Le lecteur Web Audio de l'application (AU, dans chemistry-quest.jsx) exécute les décisions prises ici.
   - bus distincts : général, musique, ambiance, effets, voix, sonification ; niveaux indépendants, coupure par bus ;
   - profils : immersion, concentration, cinématique, classe, relaxation, silence ;
   - événements typés du jeu → effet sonore + état des couches musicales (atmosphère, harmonie, rythme, orchestration) ;
   - déduplication (intervalle minimal par événement), plafond d'effets simultanés, atténuation de la musique pendant la narration.
   Aucune validation scientifique ne dépend de l'audio ; un refus de lecture ne bloque rien.
   Toutes les sonorités sont synthétisées par l'application (aucun fichier audio, aucun échantillon tiers). */
export const BUSES = ["master", "music", "amb", "sfx", "voice", "sonif"];
export const LAYERS = ["atmosphere", "harmony", "rhythm", "orchestration"];
export const PROFILES = {
  immersion:     { music: true,  sfx: true,  mix: { master: 0.9, music: 0.6, amb: 0.5, sfx: 0.7, voice: 1, sonif: 0.6 }, adapt: true },
  concentration: { music: true,  sfx: true,  mix: { master: 0.7, music: 0.3, amb: 0.2, sfx: 0.4, voice: 1, sonif: 0.5 }, adapt: false, calm: true },
  cinematic:     { music: true,  sfx: true,  mix: { master: 1,   music: 0.8, amb: 0.6, sfx: 0.8, voice: 1, sonif: 0.6 }, adapt: true },
  classroom:     { music: false, sfx: true,  mix: { master: 0.7, music: 0,   amb: 0,   sfx: 0.4, voice: 1, sonif: 0.6 }, adapt: false },
  relaxation:    { music: true,  sfx: false, mix: { master: 0.6, music: 0.5, amb: 0.4, sfx: 0,   voice: 0.8, sonif: 0.3 }, adapt: false, calm: true },
  silence:       { music: false, sfx: false, mix: { master: 0,   music: 0,   amb: 0,   sfx: 0,   voice: 0, sonif: 0 }, adapt: false },
};
export const clamp01 = (v) => (typeof v === "number" && isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
// gain effectif d'un bus (0…1) : général × bus × non coupé × atténuation (musique et ambiance pendant la narration)
export function busGain(prefs, bus, narrating) {
  const mix = prefs.mix || {}, m = clamp01(mix.master ?? 1);
  if (prefs.profile === "silence") return 0;
  if (bus === "master") return m;
  if (bus === "music" && !prefs.music) return 0;
  if (bus === "sfx" && !prefs.sfx) return 0;
  const g = m * clamp01(mix[bus] ?? 0.6);
  return narrating && (bus === "music" || bus === "amb") ? g * 0.25 : g;
}
// préférences sûres (lecture d'une sauvegarde) : valeurs bornées, profil connu, jamais d'exception
export function normPrefs(raw) {
  const p = raw && typeof raw === "object" ? raw : {}, out = { music: !!p.music, sfx: !!p.sfx, profile: PROFILES[p.profile] ? p.profile : "custom", adapt: p.adapt !== false, mix: {} };
  const legacy = { music: p.mv, sfx: p.sv };   // anciennes clés mv et sv (volumes musique et effets) : reprises telles quelles
  for (const b of BUSES) out.mix[b] = clamp01(p.mix && p.mix[b] !== undefined ? p.mix[b] : legacy[b] !== undefined ? legacy[b] : b === "master" ? 1 : b === "voice" ? 1 : 0.6);
  return out;
}
export function applyProfile(prefs, name) { const P = PROFILES[name]; if (!P) return prefs; return { ...prefs, profile: name, music: P.music, sfx: P.sfx, adapt: P.adapt, mix: { ...P.mix } }; }
// mondes musicaux (directions artistiques du cahier, sonorités synthétisées) : contexte de l'application → ambiance
export const WORLDS = { game: "mol", crystal: "crystal", atlas: "wonder", explore: "wonder", lab: "focus", nuclear: "cosmos", life: "vivant" };
/* Événements du jeu → décision audio. state = { layers, lastAt: {événement: ms}, active: n } ; renvoie { sfx, layers, duck, skip }.
   Intervalles minimaux : un effet répété à chaque atome posé à toute vitesse ne doit pas saturer. */
export const EVENTS = {
  "mission.start": { sfx: "transition", gap: 400, layers: { atmosphere: 1, harmony: 1, rhythm: 0, orchestration: 0 } },
  "build.add":     { sfx: "step", gap: 120 },
  "build.bond":    { sfx: "bond", gap: 120 },
  "build.remove":  { sfx: "soft", gap: 160 },
  "check.error":   { sfx: "soft", gap: 300, layers: { rhythm: 0 } },
  "hint":          { sfx: "discover", gap: 400 },
  "success":       { sfx: "milestone", gap: 800, duck: 2400, layers: { orchestration: 1 } },
  "reward":        { sfx: "discover", gap: 600 },
  "mission.exit":  { sfx: null, gap: 0, layers: { atmosphere: 1, harmony: 1, rhythm: 1, orchestration: 1 } },
};
export const MAX_SFX = 6;   // plafond d'effets simultanés
export function decide(state, ev, now, prefs) {
  const E = EVENTS[ev]; if (!E) return { skip: "unknown" };
  const last = state.lastAt[ev]; if (last !== undefined && now - last < E.gap) return { skip: "dedup" };
  state.lastAt[ev] = now;
  const layers = prefs && prefs.adapt === false ? state.layers : { ...state.layers, ...(E.layers || {}) };
  const calm = prefs && PROFILES[prefs.profile] && PROFILES[prefs.profile].calm; if (calm) layers.rhythm = 0;
  state.layers = layers;
  const sfx = E.sfx && prefs && prefs.sfx && busGain(prefs, "sfx") > 0 && state.active < MAX_SFX ? E.sfx : null;
  return { sfx, layers, duck: E.duck || 0 };
}
// état initial : les quatre couches, comme la musique de l'application avant cette tranche (rien ne change hors du jeu)
export const audioState = () => ({ layers: { atmosphere: 1, harmony: 1, rhythm: 1, orchestration: 1 }, lastAt: {}, active: 0 });
