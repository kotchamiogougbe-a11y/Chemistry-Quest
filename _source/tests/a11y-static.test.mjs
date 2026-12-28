// Règles d'accessibilité vérifiables dans le code source (complément de l'audit axe-core de l'interface).
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const s = readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8");
test("tout role=\"button\" est atteignable au clavier (tabIndex + Entrée/Espace)", () => {
  // balise ouvrante complète : on suit les accolades pour ne pas couper aux « => » des fonctions
  const tag = (i) => { let d = 0; for (let k = i; k < s.length; k++) { const c = s[k]; if (c === "{") d++; else if (c === "}") d--; else if (c === ">" && d === 0) return s.slice(i, k + 1); } return s.slice(i); };
  let n = 0; for (const m of s.matchAll(/<(g|div|span|circle|rect|path)\b/g)) { const t = tag(m.index); if (!/role="button"/.test(t)) continue; n++;
    assert.ok(/tabIndex=\{0\}/.test(t), "sans tabIndex : " + t.slice(0, 140)); assert.ok(/onKeyDown=/.test(t), "sans clavier : " + t.slice(0, 140)); }
  assert.ok(n >= 4, "éléments role=button trouvés : " + n);
});
test("un dessin déclaré « image » ne contient aucun élément focalisable", () => {
  for (const m of s.matchAll(/<svg[^>]*role="img"[^>]*?(\/?)>/g)) { if (m[1] === "/") continue; const end = s.indexOf("</svg>", m.index); const seg = s.slice(m.index + m[0].length, end);
    assert.ok(!/tabIndex|role="button"|<button|onKeyDown/.test(seg), "dessin « img » avec éléments focalisables, ligne " + (s.slice(0, m.index).split("\n").length)); }
});
test("les cases du tableau tirent leur nom de leur contenu (WCAG 2.5.3)", () => {
  assert.ok(!/aria-label=\{`\$\{z\} \$\{mt\} \$\{el\[0\]\}/.test(s)); assert.ok(/<span className="cq-vh">\{" " \+ NM\(z, lang\) \+ extra\}<\/span>/.test(s)); assert.ok(/\.cq-vh\{position:absolute!important/.test(s));
});
