// Hors connexion : le manifeste correspond au service worker et aux fichiers publiés ; le service worker installe TOUS les fichiers essentiels, puis la page se recharge sans réseau.
// Lancement : `npm run qa:offline` depuis _source/.
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { chromium } from "playwright-core";
import { serve, SITE, OUT, CHROME } from "./serveur.mjs";

// la liste des fichiers essentiels est celle du manifeste version.json (0.99.55) ; chaque empreinte y est revérifiée ici
const man = JSON.parse(fs.readFileSync(path.join(SITE, "version.json"), "utf8"));
const list = Object.keys(man.files || {});
if (!list.length) { console.log("❌ aucun fichier essentiel dans version.json"); process.exit(1); }
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(path.join(SITE, f))).digest("hex");
const missing = list.filter((u) => !fs.existsSync(path.join(SITE, u)) || sha(u) !== man.files[u].sha256);
const swOk = new RegExp(`const APP = "chemistry-quest", BUILD = ${man.build}, VERSION = "${man.version.replace(/\./g, "\\.")}"`).test(fs.readFileSync(path.join(SITE, "service-worker.js"), "utf8"));
const srv = await serve(); const base = `http://127.0.0.1:${srv.address().port}`;
const b = await chromium.launch({ executablePath: CHROME }); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
await p.goto(`${base}/index.html?l=fr`); await p.waitForSelector(".cq-modes", { timeout: 30000 });
const cache = await p.evaluate(async () => { await navigator.serviceWorker.ready; await new Promise((s) => setTimeout(s, 4000)); const ks = await caches.keys(); let n = 0; for (const k of ks) n += (await (await caches.open(k)).keys()).length; return { ks, n }; });
await ctx.setOffline(true); let reload = "échec";
try { await p.reload({ timeout: 30000 }); await p.waitForSelector(".cq-modes", { timeout: 30000 }); reload = "réussi"; } catch (e) { reload = "échec : " + e.message.slice(0, 100); }
await b.close(); srv.close();
const ok = swOk && !missing.length && cache.n >= list.length + 1 && reload === "réussi";
const res = { date: new Date().toISOString(), listed: list.length, missing, cache: cache.ks, cached: cache.n, reload, ok };
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, "hors-connexion.json"), JSON.stringify(res, null, 1));
console.log(`${ok ? "✅" : "❌"} manifeste ${man.version} (construction ${man.build}) ${swOk ? "accordé au" : "DÉSACCORDÉ du"} service worker ; ${list.length} fichiers essentiels, ${missing.length} absents ou modifiés${missing.length ? " (" + missing.join(", ") + ")" : ""} ; en cache : ${cache.n} (${cache.ks.join(", ")}) ; rechargement sans réseau : ${reload}`);
process.exit(ok ? 0 : 1);
