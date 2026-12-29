// P1 — Parcours H₂O de bout en bout, dans un vrai navigateur (Chrome), sur le site construit.
// Lancement : depuis _source/, `npm run qa:h2o` (variable CQ_CHROME = chemin de Chrome si ce n'est pas /usr/bin/google-chrome).
// Chaque étape est vérifiée sur l'écran ET dans la sauvegarde ; le résultat exact est écrit dans qa/resultats/ (non publié).
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { serve, OUT, CHROME, CONFIGS } from "./serveur.mjs";

// « Mon labo » : sur téléphone, par le menu « Outils » (2 gestes) ; sur grand écran, par la barre
async function openBackup(pg) {
  const viaMenu = await pg.evaluate(() => { const b = document.querySelector("[data-cq-tools]"); if (!b) return false; const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  if (viaMenu) { await pg.click("[data-cq-tools]"); await pg.click(".cq-tools-item[data-tool=backup]"); }
  else await pg.locator(".cq-actions-full button[aria-haspopup=dialog]", { hasText: "💾" }).first().click();
  await pg.waitForSelector("[role=dialog]");
}

async function run(browser, base, [lang, theme, w, h]) {
  const name = `${lang}-${theme}-${w}`, steps = [], errs = [];
  const step = (n, label, ok, detail = "") => { steps.push({ n, label, ok: !!ok, detail }); if (!ok) throw new Error(`étape ${n} (${label}) : ${detail}`); };
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, serviceWorkers: "block" });
  await ctx.addInitScript((t) => { if (!localStorage.getItem("cq:theme")) localStorage.setItem("cq:theme", t); localStorage.setItem("cq:seenWhatsNew", "999"); }, theme);
  const page = await ctx.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errs.push(e.message.slice(0, 160))); page.on("dialog", (d) => d.accept());
  const game = () => page.evaluate(() => JSON.parse(localStorage.getItem("cq:game") || "null"));
  const open = async (p) => { await p.goto(`${base}/index.html?l=${lang}`); await p.waitForSelector(".cq-modes"); await p.evaluate(() => document.getElementById("splash")?.remove()); };
  const toGame = async (p) => { await p.locator(".cq-modes button").nth(4).click(); await p.waitForSelector('[data-gm="map"]'); };
  const playMission = async (p, id) => { await p.locator(`[data-gm-mission="${id}"] button`).last().click(); await p.waitForSelector(`[data-gm="play"]`); };
  // un atome se désigne par son nom accessible (« O 1 », « H 3 ») : les liaisons sont aussi des boutons (« O1–H2 »)
  const atom = (p, label) => p.locator(`svg.cq-med g[role=button][aria-label="${label}"]`).first();
  const place = async (p, el) => { await p.click(`[data-gm-el="${el}"]`); await p.click('[data-gm-tool="add"]'); await p.click('[data-gm="place"]'); };
  const bond = async (p, i, j) => { await p.click('[data-gm-tool="bond"]'); await atom(p, i).press("Enter"); await atom(p, j).press("Enter"); };
  const check = async (p) => { await p.click('[data-gm="check"]'); await p.waitForTimeout(400); };
  try {
    await open(page);
    step(1, "accueil", await page.locator(".cq-modes button").count() === 5, "5 modes attendus");
    await toGame(page);
    step(2, "mode Jeu", await page.locator('[data-gm="map"]').count() === 1);
    // mission 1 (H₂), nécessaire pour ouvrir la mission « L'eau »
    await playMission(page, "c1.m01"); await place(page, "H"); await place(page, "H"); await bond(page, "H 1", "H 2"); await check(page);
    step(3, "mission 1 (H₂) réussie, mission « L'eau » ouverte", (await page.locator('[data-gm="win"]').count()) === 1 && !!(await game()).done["c1.m01"]);
    await page.click('[data-gm="back"]'); await page.waitForSelector('[data-gm="map"]');
    step(4, "mission « L'eau » accessible", (await page.getAttribute('[data-gm-mission="c1.m02"]', "data-gm-state")) !== "locked");
    await playMission(page, "c1.m02");
    // construction fausse : O–H avec un seul hydrogène
    await place(page, "O"); await place(page, "H"); await bond(page, "O 1", "H 2"); await check(page);
    const err = (await page.locator(".cq-gm-err").first().innerText().catch(() => "")).trim();
    const g1 = await game();
    step(5, "construction fausse refusée et expliquée", err.length > 10 && (await page.locator('[data-gm="play"]').count()) === 1 && !g1.done["c1.m02"], err.slice(0, 160));
    // construction juste : on ajoute le second hydrogène
    await place(page, "H"); await bond(page, "O 1", "H 3"); await check(page);
    const g2 = await game();
    step(6, "H₂O validée par le moteur scientifique", (await page.locator('[data-gm="win"]').count()) === 1 && !!g2.done["c1.m02"] && g2.mols.includes("h2o"), `XP ${g1.xp} → ${g2.xp}`);
    // récompense unique : on rejoue la mission et on réussit de nouveau
    await page.click('[data-gm="back"]'); await page.waitForSelector('[data-gm="map"]'); await playMission(page, "c1.m02");
    await place(page, "O"); await place(page, "H"); await place(page, "H"); await bond(page, "O 1", "H 2"); await bond(page, "O 1", "H 3"); await check(page);
    const g3 = await game();
    step(7, "deuxième réussite : aucune XP en plus", (await page.locator('[data-gm="win"]').count()) === 1 && g3.xp === g2.xp && JSON.stringify(g3.done) === JSON.stringify(g2.done), `XP ${g2.xp} → ${g3.xp}`);
    // Atlas
    const atlasLabel = (await page.locator('[data-gm="atlas"]').innerText()).trim();
    await page.click('[data-gm="atlas"]'); await page.waitForTimeout(900);
    const atlasText = await page.evaluate(() => document.body.innerText);
    step(8, "fiche de l'eau dans l'Atlas", /H₂O/.test(atlasText) && (await page.locator('[data-gm="map"],[data-gm="win"],[data-gm="play"]').count()) === 0, atlasLabel.slice(0, 80));
    // laboratoire (atelier des molécules), depuis l'écran de réussite
    await toGame(page); await playMission(page, "c1.m02"); await place(page, "O"); await place(page, "H"); await place(page, "H"); await bond(page, "O 1", "H 2"); await bond(page, "O 1", "H 3"); await check(page);
    await page.click('[data-gm="atelier"]'); await page.waitForTimeout(900);
    const ws = await page.evaluate(() => { const f = document.querySelector(".cq-fsbox"); return f ? f.innerText.replace(/\s+/g, " ") : ""; });
    const labels = await page.locator(".cq-fsbox svg.cq-med g[role=button]").evaluateAll((es) => es.map((e) => e.getAttribute("aria-label")));
    // l'atelier montre l'espèce « H₂O » (hydrogènes ajoutés automatiquement : un seul atome O est dessiné et posé)
    step(9, "eau ouverte dans l'atelier des molécules", /H₂O/.test(ws) && labels.some((l) => /^O\s?1$/.test(l)), ws.match(/[^·]*H₂O/) ? ws.match(/[^·]*H₂O/)[0].trim().slice(-40) : ws.slice(0, 80));
    // sauvegarde, redémarrage, restauration
    const saved = await game();
    step(10, "sauvegarde sur l'appareil", saved && saved.v === 1 && saved.done["c1.m01"] && saved.done["c1.m02"], JSON.stringify(saved.done));
    const page2 = await ctx.newPage(); page2.on("pageerror", (e) => errs.push(e.message.slice(0, 160))); await page.close();
    await open(page2); await toGame(page2);
    const st2 = await page2.getAttribute('[data-gm-mission="c1.m02"]', "data-gm-state");
    step(11, "après redémarrage : progression retrouvée", st2 === "done" && (await page2.getAttribute(".cq-gm-head", "data-gm-xp")) === String(saved.xp), `état ${st2}, XP ${saved.xp}`);
    // export du fichier « Mon laboratoire »
    await openBackup(page2);
    const [dl] = await Promise.all([page2.waitForEvent("download"), page2.locator("[role=dialog] button").nth(1).click()]);
    const file = path.join(OUT, `mon-labo-${name}${path.extname(dl.suggestedFilename()) || ".html"}`); await dl.saveAs(file);
    step(12, "export « Mon laboratoire »", fs.statSync(file).size > 1000 && fs.readFileSync(file, "utf8").includes("cq:game"), `${dl.suggestedFilename()}, ${fs.statSync(file).size} octets`);
    // import sur un appareil vierge
    const ctx2 = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
    await ctx2.addInitScript((t) => { if (!localStorage.getItem("cq:theme")) localStorage.setItem("cq:theme", t); localStorage.setItem("cq:seenWhatsNew", "999"); }, theme);
    const p3 = await ctx2.newPage(); p3.on("dialog", (d) => d.accept()); p3.on("pageerror", (e) => errs.push(e.message.slice(0, 160)));
    await open(p3);
    const before = await p3.evaluate(() => localStorage.getItem("cq:game"));
    await openBackup(p3);
    await p3.setInputFiles("[role=dialog] input[type=file]", file); await p3.waitForTimeout(700);
    const go = p3.locator("[role=dialog] button").filter({ hasText: /Importer|Import|استيراد|Remplacer|Restaurer|Restore|استعادة/ });
    if (await go.count()) { await go.first().click(); await p3.waitForTimeout(900); }
    await p3.reload(); await p3.waitForSelector(".cq-modes"); await p3.evaluate(() => document.getElementById("splash")?.remove());
    const after = await p3.evaluate(() => JSON.parse(localStorage.getItem("cq:game") || "null"));
    await toGame(p3);
    step(13, "import sur un appareil vierge : progression restaurée", before === null && after && JSON.stringify(after.done) === JSON.stringify(saved.done) && (await p3.getAttribute('[data-gm-mission="c1.m02"]', "data-gm-state")) === "done", `${Object.keys(after ? after.done : {}).length} missions`);
    // protection : une sauvegarde d'une version future n'est ni lue comme vide ni écrasée sans copie
    const fut = JSON.stringify({ v: 7, done: { "c1.m01": { hints: 0 } }, futur: { x: 1 } });
    await p3.evaluate((t) => localStorage.setItem("cq:game", t), fut); await p3.reload(); await p3.waitForSelector(".cq-modes"); await p3.evaluate(() => document.getElementById("splash")?.remove()); await toGame(p3);
    const q = await p3.evaluate(() => Object.keys(localStorage).filter((k) => k.indexOf("cq:quarantaine:game:") === 0).map((k) => localStorage.getItem(k)));
    step(14, "sauvegarde de version future : copie exacte gardée et message affiché", q.includes(fut) && (await p3.getAttribute(".cq-gm-safe", "data-gm-safe")) === "future", `${q.length} copie(s)`);
    await ctx2.close();
    step(15, "aucune erreur JavaScript pendant le parcours", errs.length === 0, errs.join(" | "));
  } catch (e) {
    if (!steps.length || steps[steps.length - 1].ok) steps.push({ n: steps.length + 1, label: "étape suivante", ok: false, detail: e.message.slice(0, 300) });
    try { await page.screenshot({ path: path.join(OUT, `echec-${name}.png`) }); } catch (x) {}
  }
  await ctx.close();
  return { config: name, steps, ok: steps.length >= 15 && steps.every((s) => s.ok), errs };
}

fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(); const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch({ executablePath: CHROME });
const results = []; for (const c of CONFIGS) results.push(await run(browser, base, c));
await browser.close(); srv.close();
fs.writeFileSync(path.join(OUT, "parcours-h2o.json"), JSON.stringify({ date: new Date().toISOString(), results }, null, 1));
for (const r of results) { console.log(`${r.ok ? "✅" : "❌"} ${r.config}`); for (const s of r.steps) console.log(`   ${s.ok ? "✓" : "✗"} ${s.n}. ${s.label}${s.detail ? " — " + s.detail : ""}`); }
process.exit(results.every((r) => r.ok) ? 0 : 1);
