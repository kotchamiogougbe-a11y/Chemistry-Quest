// Mise à jour sûre (0.99.55), de bout en bout, avec de VRAIS service workers et de vraies versions successives.
// Une copie du site est servie localement ; chaque « nouvelle version » est fabriquée dans cette copie (fichier modifié,
// manifeste et service worker régénérés par release.mjs, comme à la construction). On vérifie :
//  1. première visite : tous les fichiers essentiels sont vérifiés et gardés, l'application marche hors connexion ;
//  2. nouvelle version, élève qui n'a rien touché : détectée, téléchargée, vérifiée, activée seule, données intactes, copie de sécurité faite ;
//  3. fichier modifié après publication (empreinte fausse) : refusé, rien n'est installé, l'ancienne version reste complète ;
//  4. téléchargement coupé (sur app.js, qui change à chaque version : les fichiers inchangés sont repris de l'appareil) : refusé ; coupure passagère : rattrapée par les nouveaux essais ;
//  5. élève en pleine activité : rien ne bouge ; au passage en arrière-plan, la version s'active ;
//  6. saisie en cours : jamais d'activation ;
//  7. retour à une version plus ancienne : refusé ;
//  8. version qui ne sait pas lire les données de l'appareil : jamais activée ;
//  9. panneau « Version installée » : état, historique, restauration de la copie de sécurité ;
// 10. version défaillante (l'application ne démarre plus) : la version corrective suivante s'installe quand même, seule.
// Lancement : `npm run qa:maj` depuis _source/.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import { serve, SITE, CHROME } from "./serveur.mjs";
import { makeRelease, REQUIRED } from "../release.mjs";

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), "cq-maj-"));
for (const f of fs.readdirSync(SITE)) { const s = path.join(SITE, f); if (fs.statSync(s).isFile()) fs.copyFileSync(s, path.join(DIR, f)); }
const appJs = fs.readFileSync(path.join(DIR, "app.js"), "utf8");
const release = (build, { mark = build, dataFormat = 1, broken = false } = {}) => {
  fs.writeFileSync(path.join(DIR, "app.js"), (broken ? "throw new Error('version défaillante');\n" : "") + appJs + `\n;window.__cqMark=${mark};\n`);
  return makeRelease(DIR, { build, version: "0.99." + build, dataFormat });
};
release(228);

const srv = await serve(DIR); const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "allow" });
await ctx.addInitScript(() => localStorage.setItem("cq:seenWhatsNew", "999"));
const p = await ctx.newPage(); p.setDefaultTimeout(30000);
const errs = []; p.on("pageerror", (e) => { if (!/version défaillante/.test(String(e))) errs.push(String(e)); });
const res = []; const ok = (c, m) => { res.push({ ok: !!c, m }); console.log(`   ${c ? "✓" : "✗"} ${m}`); };
const mounted = () => p.waitForFunction(() => window.__cqMounted && document.querySelector(".cq-modes"));
const caches = () => p.evaluate(async () => { const k = await caches.keys(); const o = {}; for (const n of k) o[n] = (await (await caches.open(n)).keys()).length; return o; });
const mark = () => p.evaluate(() => window.__cqMark);
const check = () => p.evaluate(() => window.__cqCheckUpdate());
const waitState = (s, t = 30000) => p.waitForFunction((s) => window.__cqUpd && window.__cqUpd.state === s, s, { timeout: t });
const hide = () => p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
const reloadOn = (fn) => Promise.all([p.waitForEvent("load", { timeout: 30000 }), fn()]);
const step = async (name, fn) => { try { await fn(); } catch (e) { ok(false, name + " : " + String(e.message || e).split("\n")[0]); } };

await step("1", async () => {
  await p.goto(base + "/index.html?l=fr"); await mounted();
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await p.evaluate(() => localStorage.setItem("cq:testdata", "avant"));
  const c = await caches();
  ok(c["cq-v228"] >= 26, `première visite : 25 fichiers essentiels vérifiés + manifeste dans « cq-v228 » (${JSON.stringify(c)})`);
  await ctx.setOffline(true); await p.reload(); await mounted(); ok(await mark() === 228, "hors connexion : l'application démarre entièrement depuis l'appareil"); await ctx.setOffline(false);
});

await step("2", async () => {
  await p.reload(); await mounted();
  release(229);
  const got = []; const onReq = (r) => { if (!r.serviceWorker()) return; const u = new URL(r.url()); if (u.searchParams.size === 0 && /\.(woff2|png|js|css|html|svg)$/.test(u.pathname)) got.push(u.pathname.slice(1)); };
  ctx.on("request", onReq);
  await reloadOn(check); await mounted();
  ctx.off("request", onReq);
  await p.waitForFunction(() => window.__cqMark === 229 && window.__cqUpd && window.__cqUpd.current);
  const c = await caches();
  ok(await mark() === 229 && c["cq-v229"] >= 26 && !c["cq-v228"], `version 229 détectée, vérifiée et activée seule ; l'ancienne retirée ensuite (${JSON.stringify(c)})`);
  const dl = [...new Set(got)].filter((f) => REQUIRED.includes(f));
  ok(dl.length === 1 && dl[0] === "app.js", `fichiers essentiels inchangés repris de l'appareil : seul app.js, modifié, est retéléchargé (${dl.join(", ")})`);
  ok(await p.evaluate(() => localStorage.getItem("cq:testdata")) === "avant", "données de l'élève intactes");
  const snap = await p.evaluate(() => new Promise((r) => { const q = indexedDB.open("cq-securite", 1); q.onsuccess = () => { const g = q.result.transaction("copies").objectStore("copies").get("avant-maj"); g.onsuccess = () => r(g.result); }; q.onerror = () => r(null); }));
  ok(snap && snap.data && snap.data["cq:testdata"] === "avant" && snap.to === "0.99.229", "copie de sécurité des données faite juste avant l'activation");
  ok(/mise à jour/i.test(await p.evaluate(() => document.querySelector(".cq-toast")?.textContent || "")), "message « Application mise à jour » après l'activation");
});

await step("3", async () => {
  await p.evaluate(() => sessionStorage.removeItem("cq:autoUpd")); await p.reload(); await mounted();
  await p.locator(".cq-modes button").nth(2).click();        // l'élève est actif
  release(230); fs.appendFileSync(path.join(DIR, "app.js"), "\n//modifié après publication\n");
  await check(); await waitState("failed");
  const c = await caches();
  ok(!c["cq-v230"] && c["cq-v229"] >= 26 && await mark() === 229, "fichier dont l'empreinte ne correspond pas : version refusée, rien d'installé, la 229 reste complète");
});

await step("4", async () => {
  release(231);
  await ctx.route("**/app.js*", (r) => r.abort());
  await check(); await waitState("failed", 40000);
  ok(!(await caches())["cq-v231"] && await mark() === 229, "téléchargement coupé : installation abandonnée, cache incomplet effacé");
  await ctx.unroute("**/app.js*");
  let cuts = 0; await ctx.route("**/app.js*", (r) => (cuts++ < 2 ? r.abort() : r.continue()));
  await check(); await waitState("ready", 40000);
  ok(cuts >= 3, `coupure passagère rattrapée par les nouveaux essais (${cuts} demandes)`);
  await ctx.unroute("**/app.js*");
});

await step("5", async () => {
  await p.waitForTimeout(800);
  ok(await mark() === 229 && /s'installera d'elle-même/.test(await p.evaluate(() => document.querySelector(".cq-toast")?.textContent || "")), "en pleine activité : pas d'activation, un bandeau prévient");
  await reloadOn(hide); await mounted();
  ok(await mark() === 231, "au passage en arrière-plan : la version 231 s'active");
});

await step("6", async () => {
  // hors de la minute de garde qui suit une activation
  await p.evaluate(() => sessionStorage.removeItem("cq:autoUpd")); await p.reload(); await mounted();
  await p.locator(".cq-modes button").nth(1).click();
  release(232); await check(); await waitState("ready");
  await p.keyboard.press("Control+k"); await p.waitForTimeout(300); await p.keyboard.type("sodium");
  await hide(); await p.waitForTimeout(2500);
  ok(await mark() === 231, "saisie en cours : jamais d'activation");
  await p.keyboard.press("Escape"); await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await reloadOn(hide); await mounted();
  ok(await mark() === 232, "la saisie terminée, la version 232 s'active au passage suivant en arrière-plan");
});

await step("7", async () => {
  await p.locator(".cq-modes button").nth(1).click();
  release(230); await check();
  await p.waitForFunction(() => window.__cqUpd.reg && !window.__cqUpd.reg.waiting && !window.__cqUpd.reg.installing && window.__cqUpd.state !== "checking", null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  ok(await mark() === 232 && !(await caches())["cq-v230"], "version plus ancienne : refusée");
});

await step("8", async () => {
  await p.evaluate(() => sessionStorage.removeItem("cq:autoUpd")); await p.reload(); await mounted();
  await p.locator(".cq-modes button").nth(1).click();
  release(233, { dataFormat: 0 }); await check(); await waitState("ready");
  await hide(); await p.waitForTimeout(2500);
  ok(await mark() === 232, "version qui ne sait pas lire les données de l'appareil : jamais activée");
});

await step("9", async () => {
  await p.reload(); await mounted();
  await p.evaluate(() => localStorage.setItem("cq:testdata", "après"));
  await p.locator(".cq-footer .cq-fb-btn").first().click(); await p.waitForSelector(".cq-vb");
  await p.waitForFunction(() => document.querySelector("[data-vb]")?.dataset.vb === "incompatible");
  const vb = await p.evaluate(() => ({ ver: document.querySelector(".cq-vb").textContent, hist: document.querySelectorAll(".cq-wn li").length, copy: !!document.querySelector("[data-vb-act=restore]") }));
  ok(/v0\.99\.55/.test(vb.ver) && vb.hist > 40 && vb.copy, `panneau : version installée, état « incompatible » expliqué, ${vb.hist} notes de version, copie de sécurité proposée`);
  await p.click("[data-vb-act=restore]"); await reloadOn(() => p.click("[data-vb-act=sure]")); await mounted();
  ok(await p.evaluate(() => localStorage.getItem("cq:testdata")) === "avant" && await p.evaluate(() => !!localStorage.getItem("cq:bk:before-import")),
     "restauration de la copie : données d'avant la mise à jour retrouvées, les données remplacées restent récupérables");
});

await step("10", async () => {
  release(234, { broken: true }); await p.reload(); await mounted();
  await reloadOn(() => p.evaluate(() => window.__cqCheckUpdate().then(() => new Promise((r) => { const t = setInterval(() => { if (window.__cqUpd.state === "ready") { clearInterval(t); r(); } }, 200); })).then(() => window.__cqApplyUpdate())));
  await p.waitForTimeout(1500);
  ok(!(await p.evaluate(() => !!window.__cqMounted)), "version 234 défaillante activée : l'application ne démarre plus (situation simulée)");
  release(235);
  await p.reload();                                          // l'élève rouvre l'application
  await p.waitForFunction(() => window.__cqMark === 235 && window.__cqMounted, null, { timeout: 60000 });
  ok(true, "la version corrective 235 s'installe et s'active seule, sans que l'application défaillante ait démarré");
});

ok(errs.length === 0, "aucune erreur JavaScript " + errs.join(" | "));
await browser.close(); srv.close(); fs.rmSync(DIR, { recursive: true, force: true });
const bad = res.filter((r) => !r.ok).length;
console.log(`${bad ? "❌" : "✅"} mise à jour sûre : ${res.length - bad}/${res.length}`);
process.exit(bad ? 1 : 0);
