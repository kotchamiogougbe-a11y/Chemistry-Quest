// Cartes « Comprendre et utiliser » : sous chacun des 33 laboratoires de l'onglet Chimie, dans les trois configurations.
// Pour chaque laboratoire : la carte existe, repliée ; ouverte, elle montre ses sept rubriques ; une mauvaise réponse est
// barrée et expliquée, la bonne est confirmée et révèle la méthode ; aucun débordement ; sens de lecture juste en arabe.
// axe-core (WCAG 2.0 à 2.2 AA) contrôle la carte ouverte sur un laboratoire par groupe.
// Lancement : depuis _source/, `npm run qa:comprendre`. Résultat détaillé dans qa/resultats/ (non publié).
import { pickLab } from "./labo.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { serve, OUT, CHROME, CONFIGS } from "./serveur.mjs";
import { UNDERSTAND } from "../contenus/understand.js";

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
// groupes de l'onglet Chimie, dans l'ordre de CHEM_GROUPS
const GROUPS = [["mv", "lw", "vs", "po", "fm", "cb", "iso"], ["eq", "el", "sr", "th", "kin", "eqb", "ester", "redox"], ["sep", "chr", "sol", "tit", "cond"],
  ["aa", "pr3", "enz", "met", "na", "lp", "gl", "ma"], ["cy", "geo", "mat"], ["apl", "det"]];

async function run(browser, base, [lang, theme, w, h]) {
  const name = `${lang}-${theme}-${w}`, res = [], errs = [];
  const ok = (c, m) => res.push({ ok: !!c, m });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", reducedMotion: "reduce" });
  await ctx.addInitScript((t) => { localStorage.setItem("cq:theme", t); localStorage.setItem("cq:seenWhatsNew", "999"); }, theme);
  const p = await ctx.newPage(); p.setDefaultTimeout(10000); p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(`${base}/index.html?l=${lang}&mode=labo`); await p.waitForSelector(".cq-lb", { state: "attached" }); await p.evaluate(() => document.getElementById("splash")?.remove());
  let n = 0;
  for (let g = 0; g < GROUPS.length; g++) {
    for (let j = 0; j < GROUPS[g].length; j++) {
      const k = GROUPS[g][j];
      await pickLab(p, "chem:" + k); await p.waitForSelector(`.cq-und[data-und="${k}"]`); await p.waitForTimeout(150);
      const d = p.locator(`.cq-und[data-und="${k}"]`);
      const closed = !(await d.evaluate((e) => e.open));
      // premier laboratoire de chaque groupe : la carte s'ouvre par le bouton « 💡 Comprendre » (A1), et le focus arrive sur la carte
      if (j === 0) { await p.locator('[data-lb="und"]:visible').click(); await p.waitForTimeout(300);
        ok(await d.evaluate((e) => e.open && document.activeElement === e.querySelector("summary") && e.getBoundingClientRect().top < innerHeight), `${k} : « Comprendre » ouvre la carte et y amène le focus`); }
      else await d.locator("summary").click();
      const info = await d.evaluate((e) => ({ h: e.querySelectorAll("h4").length, ch: e.querySelectorAll(".cq-und-c").length, dir: e.dir, fdir: e.querySelector(".cq-und-f")?.getAttribute("dir"),
        over: e.scrollWidth > e.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth }));
      const x = UNDERSTAND[k], good = x.ask.solve(), bad = x.ask.choices.find((c) => c !== good);
      const axeCard = async (when) => { await p.addScriptTag({ content: AXE }).catch(() => {});
        const v = await p.evaluate(async ({ k, tags }) => (await axe.run(document.querySelector(`.cq-und[data-und="${k}"]`), { runOnly: { type: "tag", values: tags } })).violations.map((x) => x.id + "×" + x.nodes.length), { k, tags: TAGS });
        ok(v.length === 0, `${k} : carte ${when} sans défaut d'accessibilité ${v.join(", ")}`); };
      await d.locator(`.cq-und-c[data-c="${bad}"]`).click();
      if (j === 0) await axeCard("après une mauvaise réponse");
      const afterBad = await d.evaluate((e, b) => ({ dis: e.querySelector(`.cq-und-c[data-c="${b}"]`).disabled, msg: e.querySelector("[role=status]").textContent.trim().length > 0 }), bad);
      await d.locator(`.cq-und-c[data-c="${good}"]`).click();
      const afterGood = await d.evaluate((e) => ({ yes: e.querySelector(".cq-und-ok") !== null, method: e.querySelectorAll("h4").length }));
      const fine = closed && info.h === 6 && info.ch === 4 && info.dir === (lang === "ar" ? "rtl" : "ltr") && (typeof x.formula !== "string" || info.fdir === "ltr") && !info.over
        && afterBad.dis && afterBad.msg && afterGood.yes && afterGood.method === 7;
      ok(fine, `${k} : carte repliée, 7 rubriques, exercice juste ${fine ? "" : JSON.stringify({ closed, info, afterBad, afterGood })}`);
      if (j === 0) await axeCard("après la bonne réponse");
      n++;
    }
  }
  ok(n === 33, `${n} laboratoires parcourus`);
  ok(errs.length === 0, "aucune erreur JavaScript " + errs.join(" | "));
  await ctx.close();
  return { name, res };
}

const srv = await serve(); const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
let bad = 0; const all = [];
for (const c of CONFIGS) { const r = await run(browser, base, c); all.push(r); const f = r.res.filter((x) => !x.ok); bad += f.length;
  console.log((f.length ? "❌ " : "✅ ") + r.name + ` : ${r.res.length - f.length}/${r.res.length}`); f.forEach((x) => console.log("   ✗ " + x.m)); }
await browser.close(); srv.close();
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, "comprendre.json"), JSON.stringify(all, null, 1));
process.exit(bad ? 1 : 0);
