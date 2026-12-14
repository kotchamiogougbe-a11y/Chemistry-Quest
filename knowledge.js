/* KOTCHAMI KNOWLEDGE ENGINE 001 — fiches de savoir indépendantes, versionnées et vérifiables automatiquement.
   Calcul pur, sans dépendance : réutilisable par les autres produits KOTCHAMI (Physics Quest, Mathématiques Quest…).
   Une fiche = une notion ; un paquet = un domaine (un seul fichier, pour rester simple à publier).
   Le contenu universel (levels) est séparé des programmes nationaux (curricula). */

export const KE_SCHEMA = "kotchami.knowledge/1";
export const KE_LEVELS = ["decouverte", "college", "lycee", "universite", "enseignant", "exploration"];
export const KE_LANGS = ["fr", "en", "ar"];
// statuts de validation, du moins au plus avancé ; « a-actualiser » peut toucher une fiche de n'importe quel niveau
export const KE_STATUS = ["brouillon", "verif-auto", "relecture", "relu-sci", "relu-peda", "valide-specialiste", "a-actualiser"];
const REVIEWED = new Set(["relu-sci", "relu-peda", "valide-specialiste"]);
const ID_RE = /^[a-z]+(\.[a-z0-9]+(-[a-z0-9]+)*)+$/, VER_RE = /^\d+\.\d+\.\d+$/, DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ATELIER_RE = /^(explore|mol|labo:[a-z0-9]+|chem:[a-z0-9]+)$/;

// texte de métadonnée : une chaîne (nom propre, titre) ou un objet par langue { fr, en, ar } ; loc() choisit la langue, avec repli
const isTxt = (v) => (typeof v === "string" && v.trim().length > 0) || (v && typeof v === "object" && typeof v.fr === "string" && v.fr.trim().length > 0);
export const loc = (v, lang) => (typeof v === "string" ? v : v ? v[lang] || v.fr || "" : "");
// contrôle d'une fiche : renvoie la liste des problèmes (vide si la fiche est valide). ids = ensemble des identifiants connus.
export function validateFiche(f, ids = new Set()) {
  const e = [], str = (v) => typeof v === "string" && v.trim().length > 0;
  if (!f || typeof f !== "object") return ["fiche absente"];
  if (!ID_RE.test(f.id || "")) e.push("identifiant invalide");
  if (f.schema !== 1) e.push("version de schéma inconnue");
  if (!f.terms || !str(f.terms.fr)) e.push("terme français manquant");
  for (const l of Object.keys(f.terms || {})) if (!KE_LANGS.includes(l)) e.push("langue inconnue : " + l);
  const lv = f.levels || {};
  for (const k of Object.keys(lv)) if (!KE_LEVELS.includes(k)) e.push("niveau inconnu : " + k);
  let any = false;
  for (const k of KE_LEVELS) { const t = lv[k]; if (t == null) continue;
    for (const [l, v] of Object.entries(t)) { if (!KE_LANGS.includes(l)) e.push(`niveau ${k} : langue inconnue ${l}`); else if (v != null && !str(v)) e.push(`niveau ${k} (${l}) : texte vide`); else if (v) any = true; } }
  if (!any) e.push("aucun niveau rédigé");
  for (const r of ["prerequisites", "related"]) for (const x of f[r] || []) { if (x === f.id) e.push(r + " : renvoi vers elle-même"); else if (!ids.has(x)) e.push(r + " : fiche inconnue " + x); }
  for (const a of f.ateliers || []) if (!ATELIER_RE.test(a)) e.push("atelier invalide : " + a);
  if (!Array.isArray(f.sources) || !f.sources.length || !f.sources.every((s) => s && isTxt(s.ref))) e.push("source manquante");
  if (!KE_STATUS.includes(f.status)) e.push("statut inconnu : " + f.status);
  if (!VER_RE.test(f.version || "")) e.push("version invalide");
  if (!Array.isArray(f.history) || !f.history.length) e.push("historique vide");
  else for (const h of f.history) if (!DATE_RE.test(h.date || "") || !str(h.by) || !VER_RE.test(h.version || "") || !isTxt(h.scope) || !isTxt(h.change)) e.push("historique incomplet (date, auteur, version, modification, portée)");
  // un statut de relecture exige une relecture enregistrée : qui, quand, quelle version, quelle portée
  const rv = Array.isArray(f.reviews) ? f.reviews : [];
  for (const r of rv) if (!DATE_RE.test(r.date || "") || !str(r.by) || !VER_RE.test(r.version || "") || !isTxt(r.scope) || !KE_STATUS.includes(r.status)) e.push("relecture incomplète (relecteur, date, version, portée, statut)");
  if (REVIEWED.has(f.status) && !rv.some((r) => r.status === f.status && r.version === f.version)) e.push(`statut « ${f.status} » sans relecture enregistrée pour la version ${f.version}`);
  if (f.curricula && typeof f.curricula !== "object") e.push("programmes nationaux : format invalide");
  return e;
}

// contrôle d'un paquet : chaque fiche, identifiants uniques, prérequis sans cycle
export function validatePack(p) {
  const out = [];
  if (!p || p.schema !== KE_SCHEMA) return [{ id: "(paquet)", msg: "schéma inconnu" }];
  const fs = p.fiches || [], ids = new Set();
  for (const f of fs) { if (ids.has(f.id)) out.push({ id: f.id, msg: "identifiant en double" }); ids.add(f.id); }
  for (const f of fs) for (const m of validateFiche(f, ids)) out.push({ id: f.id, msg: m });
  const pre = new Map(fs.map((f) => [f.id, f.prerequisites || []])), state = new Map();
  const visit = (id, path) => { if (state.get(id) === 2) return; if (state.get(id) === 1) { out.push({ id, msg: "cycle de prérequis : " + [...path, id].join(" → ") }); return; }
    state.set(id, 1); for (const q of pre.get(id) || []) if (pre.has(q)) visit(q, [...path, id]); state.set(id, 2); };
  for (const f of fs) visit(f.id, []);
  return out;
}

// niveaux rédigés dans une langue
export const availableLevels = (f, lang) => KE_LEVELS.filter((k) => f.levels && f.levels[k] && f.levels[k][lang]);

// texte d'une fiche, avec repli honnête : niveau le plus proche dans la langue demandée, sinon une autre langue ; le repli est signalé
export function ficheText(f, lang, level) {
  const want = Math.max(0, KE_LEVELS.indexOf(level));
  for (const l of [lang, ...KE_LANGS.filter((x) => x !== lang)]) {
    const av = availableLevels(f, l); if (!av.length) continue;
    const best = av.reduce((a, b) => (Math.abs(KE_LEVELS.indexOf(b) - want) < Math.abs(KE_LEVELS.indexOf(a) - want) ? b : a));
    return { text: f.levels[best][l], lang: l, level: best, langFallback: l !== lang, levelFallback: best !== KE_LEVELS[want] };
  }
  return null;
}

export const ficheTerm = (f, lang) => (f.terms && (f.terms[lang] || f.terms.fr)) || f.id;

// entrées pour le moteur de recherche (search.js) : terme et synonymes dans chaque langue
export const ficheSearchEntries = (pack) => (pack.fiches || []).map((f) => ({ type: "notion", id: f.id, label: { ...f.terms }, kw: { ...(f.synonyms || {}) } }));
