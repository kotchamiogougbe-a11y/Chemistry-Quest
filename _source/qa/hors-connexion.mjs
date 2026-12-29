// Hors connexion : le service worker installe TOUS les fichiers de sa liste (aucun manquant), puis la page se recharge sans réseau.
// Lancement : `npm run qa:offline` depuis _source/.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { serve, SITE, OUT, CHROME } from "./serveur.mjs";

const sw = fs.readFileSync(path.join(SITE, "service-worker.js"), "utf8");
const block = (sw.match(/const ASSETS = \[([\s\S]*?)\];/) || [])[1] || "";            // la liste des fichiers mis en cache, et elle seule
const list = [...block.matchAll(/"\.\/([^"]*)"/g)].map((m) => m[1]);                          // "" = la racine du site
if (!list.length) { console.log("❌ liste ASSETS introuvable dans service-worker.js"); process.exit(1); }
const missing = list.filter((u) => !fs.existsSync(path.join(SITE, u.split("?")[0] || "index.html")));
const srv = await serve(); const base = `http://127.0.0.1:${srv.address().port}`;
const b = await chromium.launch({ executablePath: CHROME }); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
await p.goto(`${base}/index.html?l=fr`); await p.waitForSelector(".cq-modes", { timeout: 30000 });
const cache = await p.evaluate(async () => { await navigator.serviceWorker.ready; await new Promise((s) => setTimeout(s, 4000)); const ks = await caches.keys(); let n = 0; for (const k of ks) n += (await (await caches.open(k)).keys()).length; return { ks, n }; });
await ctx.setOffline(true); let reload = "échec";
try { await p.reload({ timeout: 30000 }); await p.waitForSelector(".cq-modes", { timeout: 30000 }); reload = "réussi"; } catch (e) { reload = "échec : " + e.message.slice(0, 100); }
await b.close(); srv.close();
const ok = !missing.length && cache.n >= list.length && reload === "réussi";
const res = { date: new Date().toISOString(), listed: list.length, missing, cache: cache.ks, cached: cache.n, reload, ok };
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, "hors-connexion.json"), JSON.stringify(res, null, 1));
console.log(`${ok ? "✅" : "❌"} liste du cache : ${list.length} fichiers, ${missing.length} absents${missing.length ? " (" + missing.join(", ") + ")" : ""} ; en cache : ${cache.n} (${cache.ks.join(", ")}) ; rechargement sans réseau : ${reload}`);
process.exit(ok ? 0 : 1);
