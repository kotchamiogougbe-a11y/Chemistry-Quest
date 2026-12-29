/* KOTCHAMI SEARCH ENGINE 001 — moteur de recherche local, pur, sans dépendance, réutilisable par les autres produits.
   Il ne connaît pas Chemistry Quest : on lui donne des entrées { id, type, label:{fr,en,ar}, kw:{fr:[],en:[],ar:[]},
   sym?, hill?, z?, data? } et il les classe pour une requête. Tout fonctionne hors connexion ; rien n'est envoyé.
   Règles scientifiques : les symboles et formules sont sensibles à la casse (Co = cobalt, CO = monoxyde de carbone) ;
   la correction des fautes ne s'applique qu'aux mots, jamais aux formules. */

const SUB = "₀₁₂₃₄₅₆₇₈₉", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
// chiffres en indice ou en exposant → chiffres ordinaires ; ⁺ ⁻ → + -
export function plainDigits(s) {
  return String(s).replace(/[₀-₉]/g, (c) => String(SUB.indexOf(c))).replace(/[⁰-⁹¹²³]/g, (c) => String(SUP.indexOf(c)))
    .replace(/⁺/g, "+").replace(/[⁻−]/g, "-");
}
// texte pour comparer des mots : minuscules, sans accents (ni signes diacritiques arabes), espaces simplifiés
export function normText(s) {
  return plainDigits(s).toLowerCase().normalize("NFD").replace(/[̀-ًͯ-ٰٟ]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/[’'`´]/g, "'").replace(/[^\p{L}\p{N}+\-' ]+/gu, " ").replace(/\s+/g, " ").trim();
}

/* Formule chimique écrite par l'utilisateur : « H2O », « Fe3+ », « SO4 2- », « SO₄²⁻ », « Ca(OH)2 », « CH3COO- ».
   Sensible à la casse. Sans espace avant la charge, l'écriture est ambiguë (« Fe3+ » = Fe³⁺, mais « NH4+ » = NH₄⁺) :
   parseFormulaAll renvoie les lectures possibles, la plus probable d'abord. */
function parseBody(s, known) {
  if (!/^[A-Z][A-Za-z0-9()[\]]*$/.test(s)) return null;
  const counts = {}, stack = [counts]; let i = 0;
  const add = (o, el, n) => { o[el] = (o[el] || 0) + n; };
  while (i < s.length) {
    const c = s[i];
    if (c === "(" || c === "[") { stack.push({}); i++; continue; }
    if (c === ")" || c === "]") { if (stack.length < 2) return null; const g = stack.pop(); i++; let d = ""; while (/\d/.test(s[i] || "")) d += s[i++];
      const k = d ? +d : 1; for (const el in g) add(stack[stack.length - 1], el, g[el] * k); continue; }
    const t = s.slice(i).match(/^([A-Z][a-z]?)(\d*)/); if (!t) return null;
    if (known && !known.has(t[1])) return null;
    const n = t[2] ? +t[2] : 1; if (!n) return null;
    add(stack[stack.length - 1], t[1], n); i += t[0].length;
  }
  return stack.length === 1 && Object.keys(counts).length ? counts : null;
}
const mk = (counts, charge, body) => ({ counts, charge, hill: hillOf(counts, charge), pretty: prettyFormula(counts, charge, body) });
export function parseFormulaAll(raw, known) {
  const s = plainDigits(String(raw)).trim().replace(/\s+/g, " ");
  if (!s || !/^[A-Z(\[]/.test(s)) return [];
  let m = s.match(/^(\S+?)(?:\s+|\^)(\d*)([+-])$/);
  if (m) { const b = parseBody(m[1], known); return b ? [mk(b, (m[3] === "+" ? 1 : -1) * (m[2] ? +m[2] : 1), m[1])] : []; }
  m = s.match(/^(\S+?)(\d*)([+-])$/);
  if (m) { const sg = m[3] === "+" ? 1 : -1, d = m[2], out = [];
    const a = parseBody(m[1] + d, known), b = d ? parseBody(m[1] + d.slice(0, -1), known) : null;
    const A = a && mk(a, sg, m[1] + d), B = b && mk(b, sg * +d.slice(-1), m[1] + d.slice(0, -1));
    const mono = b && Object.keys(b).length === 1 && Object.values(b)[0] === 1;   // « Fe3+ » : un seul atome, le chiffre est la charge
    if (B && (mono || d.length >= 2)) out.push(B, A); else out.push(A, B);
    return out.filter(Boolean); }
  if (/\s/.test(s)) return [];
  const b = parseBody(s, known); return b ? [mk(b, 0, s)] : [];
}
export const parseFormula = (raw, known) => parseFormulaAll(raw, known)[0] || null;
// ordre de Hill (C, H, puis alphabétique ; alphabétique s'il n'y a pas de carbone) + charge, en chiffres ordinaires
export function hillOf(counts, charge = 0) {
  const keys = Object.keys(counts).filter((k) => counts[k]);
  const order = counts.C ? ["C", ...(counts.H ? ["H"] : []), ...keys.filter((k) => k !== "C" && k !== "H").sort()] : keys.sort();
  const q = charge ? "^" + (Math.abs(charge) > 1 ? Math.abs(charge) : "") + (charge > 0 ? "+" : "-") : "";   // « ^ » : Fe^3+ ≠ Fe3^+
  return order.map((k) => k + (counts[k] > 1 ? counts[k] : "")).join("") + q;
}
export function prettyFormula(counts, charge = 0, body) {
  const h = (body || hillOf(counts, 0)).replace(/\d/g, (d) => SUB[+d]);
  const q = charge ? (Math.abs(charge) > 1 ? String(Math.abs(charge)).replace(/\d/g, (d) => SUP[+d]) : "") + (charge > 0 ? "⁺" : "⁻") : "";
  return h + q;
}
// formule affichée (« SO₄²⁻ », « C₆H₁₂O₆ ») → forme de Hill en chiffres ordinaires, pour comparer
export const hillFromPretty = (f) => { const p = parseFormula(f); return p ? p.hill : null; };

// distance d'édition (avec inversion de deux lettres voisines), arrêtée au-delà de max
export function editDistance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) { let best = max + 1;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      best = Math.min(best, d[i][j]); }
    if (best > max) return max + 1; }
  return d[a.length][b.length];
}
// arabe : l'article et les préfixes usuels (ال، و، ب، ل، ف، ك) ne comptent pas — « حديد » trouve « الحديد »
const arStem = (w) => (/[؀-ۿ]/.test(w) ? w.replace(/^(و|ف|ب|ل|ك)?(ال|لل)?/, "") || w : w);
const stemWords = (t) => (/[\u0600-\u06FF]/.test(t) ? t.split(" ").map(arStem).join(" ") : t);
const fuzzyMax = (w) => (w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0);

// index : pré-calcule les textes normalisés de chaque entrée (dans toutes les langues)
export function buildIndex(entries, langs = ["fr", "en", "ar"]) {
  return entries.map((e) => {
    const names = {}, kws = {};
    for (const l of langs) {
      names[l] = e.label && e.label[l] ? stemWords(normText(e.label[l])) : "";
      kws[l] = ((e.kw && e.kw[l]) || []).map((k) => stemWords(normText(k))).filter(Boolean);
    }
    const words = new Set(); for (const l of langs) for (const t of [names[l], ...kws[l]]) for (const w of t.split(" ")) if (w.length >= 3) words.add(w);
    return { e, names, kws, words: [...words] };
  });
}

/* Recherche : renvoie [{ e, score, why, lang }] du plus pertinent au moins pertinent.
   why : "z" (numéro atomique), "sym" (symbole exact), "formula", "name", "prefix", "kw", "contains", "fuzzy". */
export function search(index, query, lang = "fr", opts = {}) {
  const limit = opts.limit || 30, raw = String(query || "").trim(); if (!raw) return [];
  const q = stemWords(normText(raw)), qWords = q.split(" ").filter(Boolean), out = new Map();
  const put = (it, score, why, l) => { const k = it.e.type + ":" + it.e.id, o = out.get(k); if (!o || o.score < score) out.set(k, { e: it.e, score, why, lang: l }); };
  const fs = parseFormulaAll(raw, opts.symbols), f = fs[0] || null, fHill = new Set(fs.map((x) => x.hill));
  const zq = /^\d{1,3}$/.test(raw) ? +raw : null;
  for (const it of index) {
    const e = it.e;
    if (zq != null && e.z === zq) put(it, 100, "z", lang);
    if (e.sym && e.sym === raw) put(it, 100, "sym", lang);                 // casse respectée : « Co » ≠ « CO »
    if (f && e.hill && fHill.has(e.hill)) put(it, 96, "formula", lang);
    else if (f && e.hill && f.charge === 0 && e.hill.replace(/\^\d*[+-]$/, "") === f.hill) put(it, 70, "formula", lang);
    if (e.sym && !/[A-Z].*[A-Z]/.test(raw) && raw.length <= 3 && e.sym.toLowerCase() === raw.toLowerCase() && e.sym !== raw && !f) put(it, 62, "sym", lang);
    for (const l of Object.keys(it.names)) {
      const own = l === lang ? 0 : 4, n = it.names[l];
      if (!n) continue;
      if (n === q) put(it, 92 - own, "name", l);
      else if (n.startsWith(q)) put(it, 82 - own, "prefix", l);
      else if (q.length >= 3 && n.split(" ").some((w) => w.startsWith(q))) put(it, 76 - own, "prefix", l);
      else if (q.length >= 5 && n.includes(q)) put(it, 58 - own, "contains", l);
      for (const k of it.kws[l]) {
        if (k === q) put(it, 74 - own, "kw", l);
        else if (q.length >= 3 && k.startsWith(q)) put(it, 66 - own, "kw", l);
        else if (q.length >= 3 && k.split(" ").some((w) => w.startsWith(q))) put(it, 56 - own, "kw", l);
      }
      // plusieurs mots : tous doivent être présents (dans le nom ou les mots-clés)
      if (qWords.length > 1) { const hay = n + " " + it.kws[l].join(" ");
        const hit = qWords.filter((w) => w.length >= 3 && hay.split(" ").some((h) => h.startsWith(w))).length;
        if (hit === qWords.length) put(it, 64 - own, "contains", l); else if (hit && hit * 2 >= qWords.length) put(it, 30 + (20 * hit) / qWords.length - own, "contains", l); }
    }
    // fautes de frappe : jamais sur une formule
    if (!f && !out.has(e.type + ":" + e.id)) {
      // chaque mot de la requête doit être proche d'un mot de l'entrée (distance ≤ 1, ou 2 pour les mots longs)
      let worst = 0; for (const w of qWords) { const mx = fuzzyMax(w); if (!mx) { worst = 99; break; } let best = 99;
        for (const v of it.words) { const d2 = editDistance(w, v, mx), d = editDistance(w, v.slice(0, w.length + 1), mx);   // mot entier, sinon début de mot (moins bien classé)
          if (d2 <= mx) best = Math.min(best, d2); else if (d <= mx) best = Math.min(best, d + 0.5); }
        worst = Math.max(worst, best); }
      if (worst <= 2.5) put(it, 40 - worst * 6, "fuzzy", lang);
    }
  }
  const prio = opts.typeOrder || {};
  return [...out.values()].sort((a, b) => b.score - a.score || (prio[a.e.type] ?? 9) - (prio[b.e.type] ?? 9)).slice(0, limit);
}

/* Mentions : quels noms connus (éléments, pays…) apparaissent en mots entiers dans une requête comme « Uranium au Niger » ?
   items = [{ id, names: [..] }]. Renvoie [{ id, at, len }] dans l'ordre de la requête ; une mention incluse dans une plus longue
   est ignorée (« Guinée-Bissau » ne donne pas aussi « Guinée »). Une lettre de différence est tolérée dans les mots de 6 lettres ou plus (variantes d'orthographe : « الألومنيوم » / « الألمنيوم », fautes de frappe). En arabe, l'article et les préfixes usuels (ال، و، ب، ل، ف) sont ignorés. */
const toks = (s) => normText(s).replace(/[-']/g, " ").split(" ").filter(Boolean).map(arStem);
export function findMentions(query, items) {
  const q = toks(query), found = [];
  if (!q.length) return [];
  for (const it of items) {
    let best = null;
    for (const nm of it.names || []) { const t = toks(nm); if (!t.length || t.length > q.length) continue;
      for (let i = 0; i + t.length <= q.length; i++) if (t.every((w, k) => q[i + k] === w || (w.length >= 6 && editDistance(q[i + k], w, 1) <= 1))) { if (!best || t.length > best.len) best = { id: it.id, at: i, len: t.length }; break; } }
    if (best) found.push(best);
  }
  const keep = found.filter((a) => !found.some((b) => b !== a && b.len > a.len && b.at <= a.at && a.at + a.len <= b.at + b.len));
  return keep.sort((a, b) => a.at - b.at || b.len - a.len);
}
