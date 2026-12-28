/* Révisions espacées (KOTCHAMI : apprendre durablement) — calcul pur, sans affichage ni réseau.
   Même méthode que Mathematics Quest (packages/learn). Une compétence = un identifiant ; un jour = un nombre.
   Rien ne compte le temps passé, les clics ou les connexions : seule une réponse donnée fait avancer. Aucun point, aucune série de jours. */

// délais en jours avant le prochain rappel : convention de départ, à ajuster avec des mesures en classe
export const LEARN_DELAYS = [1, 3, 7, 16, 35, 90];
export const LEARN_KEY = "cq:learn";   // préfixe « cq: » : la sauvegarde de l'application l'emporte avec le reste

// numéro du jour local : change à minuit chez l'élève
export const learnDay = (d) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
// question d'un parcours -> identifiant de compétence, et retour
export const learnPathId = (pid, k) => "path:" + pid + "." + k;
export const learnPathOf = (id) => { const m = /^path:([^.]+)\.(.+)$/.exec(id); return m ? { pid: m[1], k: m[2] } : null; };

/* Une mémoire : box = rappels réussis à la bonne date (0 à 6) ; due = jour du prochain rappel ; last = jour de la dernière réponse ;
   ok = première réponse juste ; proof = plus long délai (jours) après lequel la réponse est encore venue, remis à 0 par une erreur. */
export function learnReview(m, ok, day) {
  if (!m) return { box: ok ? 1 : 0, due: day + LEARN_DELAYS[0], last: day, ok, proof: 0 };
  if (!ok) return { box: Math.max(0, m.box - 2), due: day + 1, last: day, ok, proof: 0 };
  const proof = Math.max(m.proof, day - m.last, 0);
  if (day < m.due) return { ...m, last: day, ok, proof };   // en avance : ne prouve pas qu'on s'en souvient
  const box = Math.min(LEARN_DELAYS.length, m.box + 1);
  return { box, due: day + LEARN_DELAYS[box - 1], last: day, ok, proof };
}
// sauvegarde abîmée : ce qui est illisible est ignoré, sans erreur
export function learnClean(raw) {
  const out = {}; if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const n = (v, b) => (Number.isInteger(v) && v >= 0 && v <= b ? v : null);
  for (const [k, m] of Object.entries(raw).slice(0, 2000)) {
    if (!/^[a-z]+(?:[:.][a-z0-9-]+)+$/i.test(k) || !m || typeof m !== "object") continue;
    const box = n(m.box, 6), due = n(m.due, 1e6), last = n(m.last, 1e6), proof = n(m.proof, 1e5);
    if (box === null || due === null || last === null) continue;
    out[k] = { box, due, last, ok: m.ok === true, proof: proof === null ? 0 : proof };
  }
  return out;
}
/* Réponses données avant l'arrivée des révisions (sans date) : à revoir dès aujourd'hui, sans prétendre qu'elles sont sues.
   paths : { pid: { cléÉtape: réponse } }, réponse 0 = juste (voir PathRun). L'état d'entrée n'est pas modifié. */
export function learnSeed(store, paths, day) {
  const out = { ...store };
  for (const [pid, ans] of Object.entries(paths || {})) for (const [k, v] of Object.entries(ans || {})) {
    const id = learnPathId(pid, k); if (!out[id]) out[id] = { box: v === 0 ? 1 : 0, due: day, last: day, ok: v === 0, proof: 0 };
  }
  return out;
}
export const learnMissionId = (id) => "mission:" + id;
// date écrite par le jeu (AAAA-MM-JJ) -> numéro de jour ; null si elle est illisible
export const learnDayOfText = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : null; };
/* Missions du jeu déjà réussies avant les révisions : on garde leur vraie date. Réussie sans indice et du premier coup = juste. */
export function learnSeedMissions(store, done, day) {
  const out = { ...store };
  for (const [id, d] of Object.entries(done || {})) {
    const k = learnMissionId(id); if (out[k]) continue; const t = learnDayOfText(d && d.at), last = t === null || t < 0 || t > day ? day : t, ok = !(d && d.hints) && ((d && d.tries) | 0) <= 1;
    out[k] = { box: ok ? 1 : 0, due: last + 1, last, ok, proof: 0 };
  }
  return out;
}
/* Séance mélangée : d'abord ce qui est dû (le plus fragile en tête), puis, s'il reste de la place, ce qui l'est bientôt.
   known : seules les questions déjà rencontrées sont proposées ; une révision n'est pas une première leçon. */
export function learnPlan(store, known, day, n, rnd) {
  const has = new Set(known), ids = Object.keys(store).filter((i) => has.has(i));
  const by = (f) => (a, b) => store[a].box - store[b].box || store[a][f] - store[b][f];
  const due = ids.filter((i) => store[i].due <= day).sort(by("due")), early = ids.filter((i) => store[i].due > day).sort(by("last"));
  const out = [...due.map((id) => ({ id, why: "due" })), ...early.map((id) => ({ id, why: "early" }))].slice(0, n);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
// bilan honnête : « lasting » seulement après une réponse juste venue au bout de sept jours ou plus
export function learnReport(store, known, day) {
  const has = new Set(known), ids = Object.keys(store).filter((i) => has.has(i)), ok = ids.filter((i) => store[i].ok);
  return { lasting: ok.filter((i) => store[i].proof >= 7).length, growing: ok.filter((i) => store[i].proof < 7).length, fragile: ids.length - ok.length, due: ids.filter((i) => store[i].due <= day).length, total: ids.length };
}
/* Détour : quand une mission résiste, laquelle refaire d'abord ? Même idée que Mathematics Quest (basis).
   needs : { campagne: [campagnes sur lesquelles elle s'appuie, de la plus proche à la plus lointaine] } ; order : [{ id, campaign }] dans l'ordre du jeu ;
   done : missions réussies ; store : mémoire. On propose, dans l'ordre : la mission d'avant la plus fragile (ratée la dernière fois ou à revoir) dans la même campagne,
   puis dans les campagnes d'appui, puis la première mission encore jamais réussie d'une campagne d'appui. null : rien d'utile à proposer. */
export const DETOUR_TRIES = 3, DETOUR_REST = 7;   // conventions de départ : trois vérifications sans réussir ; sept jours de silence après un refus
export function learnDetour(id, order, needs, done, store, day) {
  const at = order.findIndex((m) => m.id === id); if (at < 0) return null; const camp = order[at].campaign, lists = [order.slice(0, at).filter((m) => m.campaign === camp).reverse(), ...(needs[camp] || []).map((c) => order.filter((m) => m.campaign === c).reverse())];
  const weak = (m) => { const s = store[learnMissionId(m.id)]; return !!done[m.id] && !!s && (!s.ok || s.due <= day); }, rank = (m) => { const s = store[learnMissionId(m.id)]; return (s.ok ? 10 : 0) + s.box; };
  for (const L of lists) { const w = L.filter(weak); if (w.length) return { id: w.reduce((a, b) => (rank(b) < rank(a) ? b : a)).id, why: "again" }; }
  for (const L of lists.slice(1)) { const n = L.filter((m) => !done[m.id]).pop(); if (n) return { id: n.id, why: "first" }; }
  return null;
}
