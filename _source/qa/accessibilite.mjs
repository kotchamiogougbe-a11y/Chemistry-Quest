// Accessibilité (axe-core, WCAG 2.0 à 2.2 niveau AA) et affichage (débordement horizontal, images cassées, écran vide) de tous les écrans : les 5 modes, chaque laboratoire, chacun de ses
// onglets, chaque groupe de « Chimie » et ses onglets, les onglets de « Construire ». Lancement : `npm run qa:a11y` depuis _source/.
import { pickLab, ALL } from "./labo.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { serve, OUT, CHROME, CONFIGS } from "./serveur.mjs";

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function audit(p, where, out) {
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } scrollTo(0, 0); });
  if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
  const v = await p.evaluate(async (tags) => (await axe.run(document, { runOnly: { type: "tag", values: tags } })).violations.map((x) => ({ id: x.id, n: x.nodes.length, ex: x.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" ; ") })), TAGS);
  const view = await p.evaluate(() => {
    const W = window.innerWidth, over = document.documentElement.scrollWidth - W;
    const broken = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute("src")).map((i) => i.getAttribute("src").slice(0, 60));
    const text = (document.querySelector(".cq-app") || document.body).innerText.trim().length;
    return { over: over > 1 ? over : 0, broken, text };
  });
  const problems = [];
  if (view.over) problems.push(`débordement horizontal de ${view.over} px`);
  if (view.broken.length) problems.push(`images cassées : ${view.broken.join(", ")}`);
  if (view.text < 200) problems.push(`écran presque vide (${view.text} caractères)`);
  out.push({ where, violations: v, problems });
}
const innerTabs = (p) => p.evaluate(() => { const t = document.querySelector(".cq-lab-tabs"); const m = t ? t.getBoundingClientRect().bottom + scrollY : 0; return [...document.querySelectorAll("[role=tab]")].filter((e) => e.getBoundingClientRect().top + scrollY > m && !e.closest(".cq-lab-tabs") && !e.classList.contains("cq-chem-g")).length; });
const innerTab = (p, i) => p.evaluate((i) => { const t = document.querySelector(".cq-lab-tabs"); const m = t ? t.getBoundingClientRect().bottom + scrollY : 0; const e = [...document.querySelectorAll("[role=tab]")].filter((e) => e.getBoundingClientRect().top + scrollY > m && !e.closest(".cq-lab-tabs") && !e.classList.contains("cq-chem-g"))[i]; if (!e) return ""; e.click(); return (e.textContent || "").trim().slice(0, 24); }, i);

async function run(browser, base, [lang, theme, w, h]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
  await ctx.addInitScript((t) => { localStorage.setItem("cq:theme", t); localStorage.setItem("cq:seenWhatsNew", "999"); }, theme);
  const p = await ctx.newPage(); p.setDefaultTimeout(10000); const errs = [], out = [];
  p.on("pageerror", (e) => errs.push(e.message.slice(0, 160))); p.on("console", (m) => { if (m.type() === "error") errs.push("console : " + m.text().slice(0, 160)); });
  const open = async (q = "") => { await p.goto(`${base}/index.html?l=${lang}${q}`); await p.waitForSelector(".cq-modes"); await p.evaluate(() => document.getElementById("splash")?.remove()); await p.waitForTimeout(400); };
  await open();
  const modes = await p.locator(".cq-modes button").count();
  for (let i = 0; i < modes; i++) {
    await p.locator(".cq-modes button").nth(i).click(); await p.waitForTimeout(600); const mn = (await p.locator(".cq-modes button").nth(i).innerText()).trim();
    await audit(p, mn, out);
    if (i === 1) { const n = await innerTabs(p); for (let k = 0; k < n; k++) { const t = await innerTab(p, k); await p.waitForTimeout(500); await audit(p, mn + " › " + t, out); } }
  }
  // Expérimenter : chaque laboratoire (les 33 de l'onglet Chimie compris) puis ses onglets internes, par le fil d'Ariane sur téléphone
  await open("&mode=labo");
  const labTabs = () => p.evaluate(() => [...document.querySelectorAll(".cq-lab [role=tab]")].filter((e) => e.offsetParent && !e.closest(".cq-chem-grp,.cq-chem-labs,.cq-lab-tabs")).length);
  const labTab = (i) => p.evaluate((i) => { const e = [...document.querySelectorAll(".cq-lab [role=tab]")].filter((e) => e.offsetParent && !e.closest(".cq-chem-grp,.cq-chem-labs,.cq-lab-tabs"))[i]; if (!e) return ""; e.click(); return (e.textContent || "").trim().slice(0, 30); }, i);
  for (const id of ALL) {
    await pickLab(p, id); await p.waitForTimeout(500);
    const ln = await p.evaluate(() => document.querySelector("[data-lb-cur]").textContent.trim());
    await audit(p, ln, out);
    const n = await labTabs(); for (let k = 0; k < n; k++) { const t = await labTab(k); await p.waitForTimeout(400); if (t) await audit(p, ln + " › " + t, out); }
  }
  await ctx.close();
  return { config: `${lang}-${theme}-${w}`, screens: out.length, bad: out.filter((o) => o.violations.length), view: out.filter((o) => o.problems.length), errs };
}

fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(); const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch({ executablePath: CHROME });
const results = []; for (const c of CONFIGS) results.push(await run(browser, base, c));
await browser.close(); srv.close();
fs.writeFileSync(path.join(OUT, "accessibilite.json"), JSON.stringify({ date: new Date().toISOString(), results }, null, 1));
for (const r of results) {
  console.log(`${r.bad.length || r.view.length || r.errs.length ? "❌" : "✅"} ${r.config} : ${r.screens} écrans, ${r.bad.length} avec des règles d'accessibilité en défaut, ${r.view.length} avec un problème d'affichage, ${r.errs.length} erreurs JS ou console`);
  for (const b of r.bad) console.log("   ✗ " + b.where + " — " + b.violations.map((v) => `${v.id}×${v.n} (${v.ex})`).join(" ; "));
  for (const b of r.view) console.log("   ◦ " + b.where + " — " + b.problems.join(" ; "));
  for (const e of r.errs) console.log("   JS " + e);
}
process.exit(results.every((r) => !r.bad.length && !r.view.length && !r.errs.length) ? 0 : 1);
