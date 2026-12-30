// Outils de la barre : chaque outil reste atteignable en deux gestes au plus, dans les trois langues.
// Téléphone (≤ 640 px) : bouton « Outils » → menu groupé → l'outil ouvre son panneau. Grand écran : la barre complète.
// Recherche : chaque outil se trouve aussi en le tapant. Le menu ouvert est contrôlé par axe-core (WCAG 2.0 à 2.2 AA).
// Lancement : depuis _source/, `npm run qa:outils`. Résultat détaillé dans qa/resultats/ (non publié).
import { pickLab, ALL } from "./labo.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { serve, OUT, CHROME, CONFIGS } from "./serveur.mjs";

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
// outils qui ouvrent un panneau (les autres basculent un état : thème, affichage classe, installation)
const PANELS = ["backup", "passport", "profile", "studio", "sound", "share"];
const SEARCH = { fr: { sound: "musique", class: "projecteur", install: "installer", backup: "sauvegarde", share: "QR code" },
  en: { sound: "music", class: "projector", install: "install", backup: "backup", share: "QR code" },
  ar: { sound: "موسيقى", class: "جهاز العرض", install: "تثبيت", backup: "نسخة احتياطية", share: "QR" } };

async function run(browser, base, [lang, theme, w, h]) {
  const name = `${lang}-${theme}-${w}`, res = [], errs = [];
  const ok = (c, m) => res.push({ ok: !!c, m });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
  await ctx.addInitScript((t) => { localStorage.setItem("cq:theme", t); localStorage.setItem("cq:seenWhatsNew", "999"); }, theme);
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(`${base}/index.html?l=${lang}`); await p.waitForSelector(".cq-modes"); await p.evaluate(() => document.getElementById("splash")?.remove());
  const phone = w <= 640;
  const vis = (s) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, s);
  ok(phone ? (await vis(".cq-actions-compact")) && !(await vis(".cq-actions-full")) : (await vis(".cq-actions-full")) && !(await vis(".cq-actions-compact")), "barre adaptée à la largeur");
  const closeAll = async () => { for (let i = 0; i < 3 && (await p.$("[role=dialog]")); i++) { await p.keyboard.press("Escape"); await p.waitForTimeout(250); } };
  if (phone) {
    const atomTop = await p.evaluate(() => { const a = document.querySelector(".cq-cols"); return a ? a.getBoundingClientRect().top : 1e9; });
    ok(atomTop < h, `atome visible au premier écran (haut à ${Math.round(atomTop)} px sur ${h})`);
    await p.click("[data-cq-tools]"); await p.waitForSelector(".cq-tools-card"); await p.waitForTimeout(900);
    const ids = await p.$$eval(".cq-tools-item", (b) => b.map((x) => x.dataset.tool));
    ok(["backup", "passport", "profile", "studio", "class", "sound", "theme", "share"].every((x) => ids.includes(x)), `menu complet (${ids.join(", ")})`);
    await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(async (tags) => (await axe.run(document.querySelector(".cq-tools-card"), { runOnly: { type: "tag", values: tags } })).violations.map((x) => x.id), TAGS);
    ok(v.length === 0, `menu ouvert sans défaut d'accessibilité ${v.join(", ")}`);
    await p.keyboard.press("Escape"); await p.waitForTimeout(250);
    ok(await p.evaluate(() => !document.querySelector(".cq-tools-card") && document.activeElement?.hasAttribute("data-cq-tools")), "Échap ferme le menu et rend la main au bouton");
    for (const id of PANELS) {
      await p.click("[data-cq-tools]"); await p.waitForSelector(".cq-tools-card"); await p.click(`.cq-tools-item[data-tool=${id}]`); await p.waitForTimeout(500);
      ok(await p.evaluate(() => !!document.querySelector("[role=dialog]") && !document.querySelector(".cq-tools-card")), `Outils → ${id} : le panneau s'ouvre (2 gestes)`);
      await closeAll();
    }
    const c0 = await p.evaluate(() => document.documentElement.classList.contains("cq-class"));
    await p.click("[data-cq-tools]"); await p.click(".cq-tools-item[data-tool=class]"); await p.waitForTimeout(400);
    ok((await p.evaluate(() => document.documentElement.classList.contains("cq-class"))) !== c0, "Outils → affichage classe : il s'active");
    await p.click(".cq-class-exit"); await p.waitForTimeout(300);
  }
  // Explorer dans l'ordre de l'action (étape 2) : + Proton sous l'atome, tableau périodique d'un geste, réglages repliés, focus gardé
  const y = await p.evaluate(() => { const g = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : 1e9; };
    return { gold: g("[data-refocus=gold]"), svgBottom: (() => { const s = document.querySelector(".cq-stage > svg"); return s ? s.getBoundingClientRect().bottom + scrollY : 0; })(), disp: !!document.querySelector(".cq-disp:not([open])") }; });
  ok(y.gold > y.svgBottom && y.gold < 1.5 * h, `« + Proton » juste sous l'atome (à ${Math.round(y.gold)} px, écran de ${h})`);
  ok(y.disp, "réglages d'affichage repliés par défaut");
  await p.click("[data-cq-totable]"); await p.waitForTimeout(1300);
  ok(Math.abs(await p.evaluate(() => document.querySelector(".cq-map").getBoundingClientRect().top)) < 40, "« Tableau périodique » amène au tableau en un geste");
  await p.evaluate(() => scrollTo(0, 0)); await p.focus("[data-refocus=gold]"); const z0 = await p.textContent(".cq-z-num"); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  ok((await p.textContent(".cq-z-num")) !== z0 && (await p.evaluate(() => document.activeElement?.getAttribute("data-refocus"))) === "gold", "Entrée sur « + Proton » : élément suivant, le focus reste sur le bouton");
  for (const [id, term] of Object.entries(SEARCH[lang])) {
    await p.keyboard.press("Control+k"); await p.waitForTimeout(350); await p.keyboard.type(term); await p.waitForTimeout(450);
    const found = await p.evaluate((id) => !!document.querySelector(`[role=dialog] [data-tool="${id}"], [role=dialog] [data-ks-tool="${id}"]`), id);
    ok(found, `recherche « ${term} » propose l'outil ${id}`);
    await closeAll();
  }
  // Expérimenter : sur grand écran, les familles (étape 3) ; sur téléphone, le fil d'Ariane et le volet « Laboratoires » (A1)
  await p.goto(`${base}/index.html?l=${lang}&mode=labo`); await p.waitForSelector(".cq-lab-fams", { state: "attached" }); await p.evaluate(() => document.getElementById("splash")?.remove());
  if (!phone) {
    const fam = await p.evaluate(() => ({ f: document.querySelectorAll(".cq-lab-fam").length, t: document.querySelectorAll(".cq-lab-fams .cq-lab-tab").length, o: document.documentElement.scrollWidth > innerWidth }));
    ok(fam.f === 4 && fam.t === 12 && !fam.o, `Expérimenter : ${fam.f} familles, ${fam.t} entrées, sans débordement`);
    const nT = fam.t; let opened = 0;
    for (let i = 0; i < nT; i++) { await p.locator(".cq-lab-fams .cq-lab-tab").nth(i).click(); await p.waitForTimeout(250); if (await p.locator(".cq-lab-fams .cq-lab-tab").nth(i).getAttribute("aria-pressed") === "true") opened++; }
    ok(opened === nT, `chaque laboratoire s'ouvre d'un geste (${opened}/${nT})`);
  } else {
    // le volet : Parcours + 4 familles, les 44 laboratoires (dont les 33 de Chimie), le laboratoire en cours marqué, sans défaut d'accessibilité
    await p.click(".cq-lb-change"); await p.waitForSelector(".cq-lc-card");
    const sh = await p.evaluate(() => ({ f: document.querySelectorAll(".cq-lc-card .cq-tools-group").length, n: document.querySelectorAll(".cq-lc-card [data-lab]").length,
      cur: document.querySelector(".cq-lc-card [aria-current=true]")?.dataset.lab, foc: document.activeElement?.dataset.lab, o: document.documentElement.scrollWidth > innerWidth }));
    ok(sh.f === 4 && sh.n === ALL.length && sh.cur === "atom" && sh.foc === "atom" && !sh.o, `volet « Laboratoires » : ${sh.f} familles, ${sh.n}/${ALL.length} laboratoires, en cours marqué et sous le focus`);
    await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(async (tags) => (await axe.run(document.querySelector(".cq-lc-card"), { runOnly: { type: "tag", values: tags } })).violations.map((x) => x.id), TAGS);
    ok(v.length === 0, "volet ouvert sans défaut d'accessibilité " + v.join(", "));
    await p.keyboard.press("Escape"); await p.waitForTimeout(150);
    ok(!(await p.locator(".cq-lc-card").count()) && await p.evaluate(() => document.activeElement?.classList.contains("cq-lb-change")), "Échap ferme le volet et rend le focus au bouton");
    // chaque laboratoire en 2 gestes au plus (volet, puis choix)
    let opened = 0; for (const id of ALL) { try { await pickLab(p, id); opened++; } catch (e) {} }
    ok(opened === ALL.length, `chaque laboratoire s'ouvre en 2 gestes (${opened}/${ALL.length})`);
    // Cinétique : l'expérience commence dans le premier écran sous les espaces ; le voisin est à un geste
    await pickLab(p, "chem:kin"); await p.waitForTimeout(400);
    const pos = await p.evaluate(() => { const m = document.querySelector(".cq-modes").getBoundingClientRect().top + scrollY, s = document.querySelector(".cq-lab .cq-fsbox svg, .cq-lab .cq-fsbox canvas").getBoundingClientRect().top + scrollY; return Math.round((s - m) / innerHeight * 100) / 100; });
    ok(pos < 1, `Cinétique : expérience à ${pos} écran sous les espaces (avant : 1,5)`);
    await p.click('[data-lb="next"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.querySelector("[data-lb-cur]").dataset.lbCur) === "chem:eqb", "la flèche ouvre le laboratoire voisin d'un geste");
  }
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
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, "outils.json"), JSON.stringify(all, null, 1));
process.exit(bad ? 1 : 0);
