// Textes par langue chargés à la demande (étape de construction, appelée par build.mjs après split.mjs).
// Principe : dans les fichiers générés (_gen/core.jsx, _gen/labs.jsx), chaque objet de la forme
//   { fr: …, en: …, ar: … }
// garde son texte français tel quel, et ses textes anglais et arabes sont déplacés dans des « paquets de langue »
// (i18n-en.js, i18n-ar.js, labs-en.js, labs-ar.js). À leur place, un accesseur relit le paquet :
//   { fr: "…", get en() { return __cqT("core", "en", 12); }, get ar() { … } }
// Un utilisateur francophone ne télécharge donc plus l'anglais ni l'arabe au démarrage.
// Seules les valeurs « autonomes » sont déplacées (texte, nombres, tableaux, objets, fonctions qui n'utilisent
// que leurs propres paramètres) ; une valeur qui dépend d'autre chose reste en place, sans risque.
// La source reste chemistry-quest.jsx : rien à changer dans la façon de travailler.
import fs from "fs";
import * as acorn from "acorn";
import jsx from "acorn-jsx";
import * as walk from "acorn-walk";

export const LANGS = ["en", "ar"];
const Parser = acorn.Parser.extend(jsx());
const OK_GLOBALS = new Set(["Math", "Number", "String", "Array", "Object", "JSON", "Intl", "isNaN", "isFinite", "parseInt", "parseFloat", "undefined", "Infinity", "NaN", "Date"]);
const base = { ...walk.base };
let sawJsx = false;
for (const t of ["JSXElement", "JSXFragment", "JSXText", "JSXExpressionContainer", "JSXOpeningElement", "JSXAttribute", "JSXIdentifier", "JSXMemberExpression", "JSXNamespacedName", "JSXEmptyExpression", "JSXSpreadAttribute", "JSXSpreadChild", "JSXClosingElement"])
  base[t] = () => { sawJsx = true; };
const keyName = (p) => p.key && (p.key.type === "Identifier" ? p.key.name : p.key.value);

// la valeur peut-elle vivre seule dans un autre fichier ?
function standalone(node) {
  sawJsx = false;
  const refs = new Set(), bound = new Set();
  const bind = (p) => { if (!p) return; if (p.type === "Identifier") bound.add(p.name); else if (p.type === "ObjectPattern") p.properties.forEach((q) => bind(q.value || q.argument)); else if (p.type === "ArrayPattern") p.elements.forEach(bind); else if (p.type === "AssignmentPattern") bind(p.left); else if (p.type === "RestElement") bind(p.argument); };
  let bad = false;
  walk.full(node, (x) => {
    if (x.type === "Identifier") refs.add(x.name);
    if (x.type === "ThisExpression") bad = true;
    if (x.type === "ArrowFunctionExpression" || x.type === "FunctionExpression") { x.params.forEach(bind); if (x.id) bound.add(x.id.name); }
    if (x.type === "VariableDeclarator") bind(x.id);
    if (x.type === "CatchClause") bind(x.param);
  }, base);
  if (bad || sawJsx) return false;
  for (const r of refs) if (!bound.has(r) && !OK_GLOBALS.has(r)) return false;
  return true;
}

// transforme un fichier généré ; renvoie { en: [textes source…], ar: […] } et réécrit le fichier
export function extract(file, bundle) {
  const src = fs.readFileSync(file, "utf8");
  const ast = Parser.parse(src, { ecmaVersion: "latest", sourceType: "module" });
  const cuts = [];
  const full = { ...walk.base };
  walk.full(ast, (n) => {
    if (n.type !== "ObjectExpression") return;
    const ks = n.properties.map(keyName);
    if (!ks.includes("fr") || !LANGS.some((l) => ks.includes(l))) return;
    for (const p of n.properties) {
      const k = keyName(p);
      if (!LANGS.includes(k) || p.type !== "Property" || p.computed || p.shorthand || p.kind !== "init" || p.method) continue;
      if (!standalone(p.value)) continue;
      cuts.push({ start: p.start, end: p.end, vs: p.value.start, ve: p.value.end, k });
    }
  }, (() => { const b = { ...walk.base }; for (const t of Object.keys(base)) if (t.startsWith("JSX")) b[t] = (nd, st, c) => {
      if (nd.type === "JSXElement" || nd.type === "JSXFragment") { if (nd.openingElement) c(nd.openingElement, st); for (const ch of nd.children) c(ch, st); }
      else if (nd.type === "JSXOpeningElement") { for (const a of nd.attributes) c(a, st); }
      else if (nd.type === "JSXAttribute") { if (nd.value) c(nd.value, st); }
      else if (nd.type === "JSXExpressionContainer" || nd.type === "JSXSpreadChild") c(nd.expression, st);
      else if (nd.type === "JSXSpreadAttribute") c(nd.argument, st); }; return b; })());
  // garder seulement les découpes les plus extérieures (un objet { fr, en, ar } peut en contenir d'autres)
  cuts.sort((a, b) => a.start - b.start);
  const outer = []; let lastEnd = -1;
  for (const c of cuts) if (c.start >= lastEnd) { outer.push(c); lastEnd = c.end; }
  const packs = Object.fromEntries(LANGS.map((l) => [l, []]));
  let out = "", pos = 0;
  for (const c of outer) {
    const i = packs[c.k].length;
    packs[c.k].push(src.slice(c.vs, c.ve));
    out += src.slice(pos, c.start) + `get ${c.k}() { return __cqT(${JSON.stringify(bundle)}, ${JSON.stringify(c.k)}, ${i}); }`;
    pos = c.end;
  }
  out += src.slice(pos);
  // l'accesseur commun (lu sur window : le cœur et les laboratoires partagent les mêmes paquets)
  out = out.replace(/^(\/\/[^\n]*\n)?/, (m) => m + "const __cqT = (b, l, i) => { const p = window.__cqI18N && window.__cqI18N[b + \"-\" + l]; if (p) return p[i]; (window.__cqMiss = window.__cqMiss || []).push(b + \"-\" + l + \"-\" + i); return undefined; };\n");
  fs.writeFileSync(file, out);
  return packs;
}

// texte JavaScript d'un paquet de langue
export function packSource(bundle, lang, values) {
  return `(window.__cqI18N = window.__cqI18N || {})[${JSON.stringify(bundle + "-" + lang)}] = [\n${values.join(",\n")}\n];\n`;
}
