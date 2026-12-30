// Découpe de chemistry-quest.jsx en deux fichiers générés (dossier _gen, à ne pas modifier à la main) :
//  - _gen/core.jsx : tout ce qu'il faut pour le premier affichage (chargé au démarrage, dans app.js) ;
//  - _gen/labs.jsx : les laboratoires (Labo et atelier des molécules), chargés à la demande dans labs.js.
// La source reste UN seul fichier : on continue de modifier chemistry-quest.jsx comme avant.
// Principe : on calcule quelles déclarations de premier niveau ne servent qu'aux laboratoires ;
// le cœur expose le reste sur window.__cqCore, que labs.js relit.
import fs from "fs";
import path from "path";
import * as acorn from "acorn";
import jsx from "acorn-jsx";
import * as walk from "acorn-walk";

const SHARED_MOD = /^\.\/(data|engines)\//;
export const BOUNDARY = ["LabPanel", "MoleculeLab", "WhatsNewList", "ClassQuiz", "StudioPanel", "CarnetPanel", "PassportPanel", "SearchPanel", "LexiconPanel", "GameSpace", "AtlasSpace"];   // composants chargés à la demande
export const LAB_EXPORTS = ["exIds"];   // fonctions des laboratoires que le cœur lit sur window.__cqLabs, une fois le module chargé (jamais par leur nom)

const Parser = acorn.Parser.extend(jsx());
const base = { ...walk.base };
for (const t of ["JSXElement", "JSXFragment"]) base[t] = (n, st, c) => { if (n.openingElement) c(n.openingElement, st); for (const ch of n.children) c(ch, st); };
base.JSXOpeningElement = (n, st, c) => { c(n.name, st); for (const a of n.attributes) c(a, st); };
base.JSXAttribute = (n, st, c) => { if (n.value) c(n.value, st); };
base.JSXSpreadAttribute = (n, st, c) => c(n.argument, st);
base.JSXExpressionContainer = (n, st, c) => c(n.expression, st);
base.JSXEmptyExpression = () => {}; base.JSXText = () => {}; base.JSXIdentifier = () => {}; base.JSXNamespacedName = () => {};
base.JSXMemberExpression = (n, st, c) => c(n.object, st);
base.JSXSpreadChild = (n, st, c) => c(n.expression, st);

export function split(srcFile, outDir) {
  const src = fs.readFileSync(srcFile, "utf8");
  const ast = Parser.parse(src, { ecmaVersion: "latest", sourceType: "module" });
  const S = ast.body.map((n) => {
    const names = [];
    const pat = (p) => { if (!p) return; if (p.type === "Identifier") names.push(p.name); else if (p.type === "ObjectPattern") p.properties.forEach((q) => pat(q.value || q.argument)); else if (p.type === "ArrayPattern") p.elements.forEach(pat); else if (p.type === "AssignmentPattern") pat(p.left); else if (p.type === "RestElement") pat(p.argument); };
    if (n.type === "FunctionDeclaration" || n.type === "ClassDeclaration") names.push(n.id.name);
    else if (n.type === "VariableDeclaration") n.declarations.forEach((d) => pat(d.id));
    // modules locaux de données et de calcul (./data, ./engines) : chargés une seule fois, dans le cœur, puis partagés
    else if (n.type === "ImportDeclaration" && SHARED_MOD.test(n.source.value)) n.specifiers.forEach((sp) => names.push(sp.local.name));
    const refs = new Set(), assigned = new Set();
    walk.full(n, (x) => {
      if (x.type === "Identifier" || x.type === "JSXIdentifier") refs.add(x.name);
      if (x.type === "AssignmentExpression" && x.left.type === "Identifier") assigned.add(x.left.name);
      if (x.type === "UpdateExpression" && x.argument.type === "Identifier") assigned.add(x.argument.name);
    }, base);
    return { n, names, refs, assigned, kind: n.type === "VariableDeclaration" ? n.kind : null };
  });
  const owner = new Map(); S.forEach((s, i) => s.names.forEach((nm) => owner.set(nm, i)));
  const deps = (i) => { const o = new Set(); for (const r of S[i].refs) { const j = owner.get(r); if (j !== undefined && j !== i) o.add(j); } return o; };
  const close = (roots, stop) => { const seen = new Set(), st = [...roots]; while (st.length) { const i = st.pop(); if (seen.has(i)) continue; seen.add(i); for (const j of deps(i)) if (!stop.has(j) && !seen.has(j)) st.push(j); } return seen; };
  const bIdx = new Set(BOUNDARY.map((b) => { const i = owner.get(b); if (i === undefined) throw new Error("composant introuvable : " + b); return i; }));
  const roots = S.map((_, i) => i).filter((i) => !S[i].names.length && S[i].n.type !== "ImportDeclaration");
  const core = close(roots, bIdx);
  // imports : ceux de ./data et ./engines restent dans le cœur (partagés) ; un autre import n'y est gardé que si le cœur
  // s'en sert (sinon il ne va qu'aux laboratoires, qui reprennent tous les imports d'origine) : premier chargement plus léger
  const usedInCore = new Set(); for (const i of core) for (const r of S[i].refs) usedInCore.add(r);
  const coreDrop = new Set();
  for (const i of S.keys()) { const n = S[i].n; if (n.type !== "ImportDeclaration") continue;
    if (SHARED_MOD.test(n.source.value) || !n.specifiers.length || n.specifiers.some((sp) => usedInCore.has(sp.local.name))) core.add(i); else coreDrop.add(i); }
  const labs = close([...bIdx], core); for (const i of core) labs.delete(i);
  // ce que les laboratoires prennent au cœur
  const need = new Set(); for (const i of labs) for (const r of S[i].refs) { const j = owner.get(r); if (j !== undefined && core.has(j)) need.add(r); }
  // sécurité : une variable du cœur réaffectée ne peut pas être partagée par copie
  for (const nm of need) { const j = owner.get(nm); if (S[j].kind === "let" || S[j].kind === "var") {
    const re = [...S.keys()].some((i) => S[i].assigned.has(nm)); if (re) throw new Error("variable réaffectée partagée entre cœur et laboratoires : " + nm); } }
  // déclarations utilisées nulle part : gardées dans le cœur (comportement d'avant)
  for (const i of S.keys()) if (!core.has(i) && !labs.has(i) && !coreDrop.has(i)) core.add(i);

  const cut = (set) => [...set].sort((a, b) => a - b);
  // cœur : le source moins les déclarations des laboratoires, puis les chargeurs à la demande
  let coreSrc = "", pos = 0;
  for (const i of cut(new Set([...labs, ...coreDrop]))) { coreSrc += src.slice(pos, S[i].n.start); pos = S[i].n.end; }
  coreSrc += src.slice(pos);
  for (const b of BOUNDARY) coreSrc = coreSrc.replace(new RegExp("<" + b + "\\b", "g"), "<Lazy" + b);
  coreSrc += `
/* ===== généré par split.mjs : chargement des laboratoires à la demande ===== */
let __cqLabsP = null;
const __cqScript = (src) => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.async = false; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
const __cqPack = (b, l) => !!(window.__cqI18N && window.__cqI18N[b + "-" + APP_VERSION + "-" + l]);
// langue anglaise ou arabe : son paquet de textes est chargé avant usage (le français est dans app.js)
export function ensureLang(l) {
  if (l !== "en" && l !== "ar") return Promise.resolve();
  const need = [];
  if (!__cqPack("core", l)) need.push("i18n-" + l + ".js?v=" + APP_VERSION);
  if ((window.__cqLabs || __cqLabsP) && !__cqPack("labs", l)) need.push("labs-" + l + ".js?v=" + APP_VERSION);
  return Promise.all(need.map(__cqScript)).then(() => { if (!__cqPack("core", l)) throw new Error("lang"); });
}
export const __cqInitialLang = () => (DEEP.lang || (STORED.lang === "fr" || STORED.lang === "en" || STORED.lang === "ar" ? STORED.lang : detectLang()));
export function loadLabs() {
  if (window.__cqLabs) return Promise.resolve(window.__cqLabs);
  if (!__cqLabsP) __cqLabsP = (() => {
    // les textes des laboratoires (langues déjà chargées) passent avant labs.js : ordre garanti (async = false)
    const L = ["en", "ar"].filter((l) => __cqPack("core", l) && !__cqPack("labs", l));
    const ps = L.map((l) => __cqScript("labs-" + l + ".js?v=" + APP_VERSION));
    ps.push(__cqScript("labs.js?v=" + APP_VERSION));
    return Promise.all(ps).then(() => { if (!window.__cqLabs) throw new Error("labs"); try { window.dispatchEvent(new Event("cq:labs")); } catch (e) {} return window.__cqLabs; });
  })().catch((e) => { __cqLabsP = null; throw e; });
  return __cqLabsP;
}
function lazyLab(name) {
  return function LazyLab(props) {
    const [M, setM] = useState(() => window.__cqLabs || null), [err, setErr] = useState(false);
    useEffect(() => { if (!M) loadLabs().then(setM).catch(() => setErr(true)); }, []);
    if (M && M[name]) { const K = M[name]; return <K {...props} />; }
    return <div className="cq-lazy" role="status" aria-live="polite">{err ? <button type="button" className="cq-anim-btn" onClick={() => { setErr(false); loadLabs().then(setM).catch(() => setErr(true)); }}>↻</button> : <span className="cq-lazy-dot" />}</div>;
  };
}
${BOUNDARY.map((b) => `const Lazy${b} = lazyLab("${b}");`).join("\n")}
export const __CORE = { ${[...need].sort().join(", ")} };
`;
  // laboratoires : imports d'origine (sauf react, relu sur le cœur), noms du cœur, déclarations
  const imports = S.filter((s) => s.n.type === "ImportDeclaration" && !SHARED_MOD.test(s.n.source.value)).map((s) => src.slice(s.n.start, s.n.end)).join("\n");
  let labsSrc = "// généré par split.mjs : ne pas modifier, modifier chemistry-quest.jsx\n" + imports.replace(/from\s+"\.\//g, 'from "../') + "\n";
  labsSrc += `import { ${[...need].sort().join(", ")} } from "cq-core";\n`;
  for (const i of cut(labs)) labsSrc += src.slice(S[i].n.start, S[i].n.end) + "\n";
  for (const x of LAB_EXPORTS) { const j = owner.get(x); if (j === undefined || !labs.has(j)) throw new Error("export des laboratoires absent ou resté dans le cœur : " + x); }
  labsSrc += `window.__cqLabs = { ${[...BOUNDARY, ...LAB_EXPORTS].join(", ")} };\n`;
  fs.mkdirSync(outDir, { recursive: true });
  coreSrc = coreSrc.replace(/from\s+"\.\//g, 'from "../');
  fs.writeFileSync(path.join(outDir, "core.jsx"), "// généré par split.mjs : ne pas modifier, modifier chemistry-quest.jsx\n" + coreSrc);
  fs.writeFileSync(path.join(outDir, "labs.jsx"), labsSrc);
  return { core: core.size, labs: labs.size, need: need.size };
}
