// Mise à jour automatique (0.99.54). Le signal « nouvelle version téléchargée » du service worker est simulé dans la page :
// 1. à l'ouverture, sans geste de l'élève : la page se recharge seule, puis annonce la version installée ;
// 2. pendant une activité : rien ne se recharge, un bandeau prévient ; au passage en arrière-plan, la mise à jour s'installe ;
// 3. pendant une saisie en cours : pas de rechargement ; 4. juste après une mise à jour : pas de rechargement en boucle.
// Lancement : `npm run qa:maj` depuis _source/.
import { chromium } from "playwright-core";
import { serve, CHROME } from "./serveur.mjs";

const srv = await serve(); const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
const res = []; const ok = (c, m) => res.push({ ok: !!c, m });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
await ctx.addInitScript(() => localStorage.setItem("cq:seenWhatsNew", "999"));
const p = await ctx.newPage(); p.setDefaultTimeout(10000); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
let loads = 0; p.on("load", () => loads++);
const signal = () => p.evaluate(() => { window.__cqUpdateReady = true; window.dispatchEvent(new Event("cq:update-ready")); });
const hide = () => p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
const ready = async () => { await p.waitForSelector(".cq-modes"); await p.evaluate(() => document.getElementById("splash")?.remove()); };
const toast = () => p.evaluate(() => document.querySelector(".cq-toast")?.textContent || "");
const clearFlag = () => p.evaluate(() => sessionStorage.removeItem("cq:autoUpd"));

// 1. ouverture sans geste
await p.goto(`${base}/index.html?l=fr`); await ready(); let n = loads;
await signal(); await p.waitForTimeout(1500); await ready();
ok(loads > n, "à l'ouverture, sans geste : la nouvelle version s'installe seule");
ok(/Application mise à jour : version 0\.99\.\d+/.test(await toast()), `puis le message « ${await toast()} »`);
// 4. pas de boucle : un second signal juste après ne recharge pas
n = loads; await signal(); await p.waitForTimeout(1200);
ok(loads === n, "juste après une mise à jour : aucun rechargement en boucle");

// 2. pendant une activité
await clearFlag(); await p.goto(`${base}/index.html?l=fr`); await ready();
await p.locator(".cq-modes button").nth(2).click(); await p.waitForTimeout(300);
n = loads; await signal(); await p.waitForTimeout(1200);
ok(loads === n && /s'installera d'elle-même/.test(await toast()), "pendant une activité : pas de rechargement, un bandeau prévient");
await hide(); await p.waitForTimeout(1500); await ready();
ok(loads > n, "au passage en arrière-plan : la mise à jour s'installe");

// 3. saisie en cours
await clearFlag(); await p.goto(`${base}/index.html?l=fr`); await ready();
await p.keyboard.press("Control+k"); await p.waitForTimeout(300); await p.keyboard.type("sodium"); await p.waitForTimeout(200);
n = loads; await signal(); await hide(); await p.waitForTimeout(1500);
ok(loads === n, "pendant une saisie : aucun rechargement, le texte tapé reste");

ok(errs.length === 0, "aucune erreur JavaScript " + errs.join(" | "));
await browser.close(); srv.close();
const bad = res.filter((r) => !r.ok).length;
console.log(`${bad ? "❌" : "✅"} mise à jour automatique : ${res.length - bad}/${res.length}`);
for (const r of res) console.log(`   ${r.ok ? "✓" : "✗"} ${r.m}`);
process.exit(bad ? 1 : 0);
