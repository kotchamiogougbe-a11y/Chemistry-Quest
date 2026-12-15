/* Missions du mode Quest et défi du jour (Consolidation 003, option D) : calcul pur.
   Chaque étape correspond à une action scientifique réelle signalée par l'application (événement « cq:q ») :
   jamais au temps passé, aux clics ou aux connexions. Pas de série de jours, pas de pénalité, pas de classement. */

export const QUEST = [
  { id: "noyau", steps: [{ id: "noyau.visit", k: "visit" }, { id: "noyau.quarks", k: "dz", lvl: "quarks" }, { id: "noyau.lex", k: "lex", fiche: "chem.quark" }] },
  { id: "vivant", steps: [{ id: "vivant.pep", k: "bio", kind: "pep" }, { id: "vivant.est", k: "bio", kind: "est" }, { id: "vivant.gly", k: "bio", kind: "gly" }, { id: "vivant.pde", k: "bio", kind: "pde" }] },
  { id: "monde", steps: [{ id: "monde.country", k: "geo", kind: "country" }, { id: "monde.combo", k: "geo", kind: "combo" }, { id: "monde.lex", k: "lex", fiche: "chem.chemical-element" }] },
  { id: "batisseur", steps: [{ id: "batisseur.ws3", k: "ws3" }, { id: "batisseur.dup", k: "dup" }, { id: "batisseur.valid", k: "valid" }] },
  { id: "lexique", steps: [{ id: "lexique.three", k: "lex", count: 3 }, { id: "lexique.lycee", k: "lexlv", v: "lycee" }, { id: "lexique.rel", k: "lexrel" }] },
];
export const QUEST_STEPS = QUEST.flatMap((m) => m.steps.map((s) => ({ ...s, mission: m.id })));
export const questEmpty = () => ({ done: {}, lex: [] });

// une étape est-elle remplie par cet événement (et l'état déjà enregistré) ?
export function stepMatches(s, ev, lexSeen) {
  if (!ev || ev.k !== s.k) return false;
  if (s.lvl && ev.lvl !== s.lvl) return false;
  if (s.kind && ev.kind !== s.kind) return false;
  if (s.v && ev.v !== s.v) return false;
  if (s.fiche && ev.fiche !== s.fiche) return false;
  if (s.count && lexSeen.length < s.count) return false;
  return true;
}
// applique un événement : nouvelles étapes faites et missions qui viennent d'être terminées ; l'état d'entrée n'est pas modifié
export function questApply(state, ev) {
  const st = { done: { ...((state && state.done) || {}) }, lex: [...((state && state.lex) || [])] };
  if (ev && ev.k === "lex" && ev.fiche && !st.lex.includes(ev.fiche)) st.lex.push(ev.fiche);
  const newly = QUEST_STEPS.filter((s) => !st.done[s.id] && stepMatches(s, ev, st.lex)).map((s) => s.id);
  for (const id of newly) st.done[id] = true;
  const completed = QUEST.filter((m) => m.steps.some((s) => newly.includes(s.id)) && m.steps.every((s) => st.done[s.id])).map((m) => m.id);
  return { state: st, newly, completed };
}
export const missionsDone = (state) => QUEST.filter((m) => m.steps.every((s) => state && state.done && state.done[s.id])).length;
// défi du jour : une étape pas encore faite, choisie à partir de la date (AAAA-MM-JJ) ; null quand tout est fait
export function dailyStep(dateStr, state) {
  const todo = QUEST_STEPS.filter((s) => !(state && state.done && state.done[s.id])); if (!todo.length) return null;
  let h = 0; for (const c of String(dateStr)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return todo[h % todo.length];
}
