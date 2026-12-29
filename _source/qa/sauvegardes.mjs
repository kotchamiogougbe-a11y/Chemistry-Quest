// Protection des sauvegardes, dans un vrai navigateur : pour chaque sauvegarde d'élève, on dépose une valeur abîmée
// puis une valeur de forme inattendue, on parcourt l'application, et on vérifie qu'une copie exacte de l'original existe
// (cq:quarantaine:…) et que l'original n'a pas disparu sans copie. Lancement : `npm run qa:saves` depuis _source/.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { serve, OUT, CHROME } from "./serveur.mjs";

const CASES = [
  ["cq:game", "{abîmé", '{"v":9,"done":{"c1.m01":{"hints":0}}}'],
  ["cq:carnet", "{abîmé", "42"],
  ["cq:quest", "{abîmé", "{}"],
  ["cq:notes", "{abîmé", '{"pas":"une liste"}'],
  ["cq:path", "{abîmé", "42"],
  ["cq:path:salt", "{abîmé", "42"],
  ["cq:learn", "{abîmé", "42"],
];

async function visit(p, base) {
  const open = async (q = "") => { await p.goto(`${base}/index.html?l=fr${q}`); await p.waitForSelector(".cq-modes"); await p.evaluate(() => document.getElementById("splash")?.remove()); await p.waitForTimeout(500); };
  await open();
  for (let i = 0; i < 5; i++) { await p.locator(".cq-modes button").nth(i).click(); await p.waitForTimeout(700); }
  await open("&mode=labo");
  const n = await p.locator(".cq-lab-tab").count();
  for (let i = 0; i < n; i++) { await p.locator(".cq-lab-tab").nth(i).click(); await p.waitForTimeout(500); }
  const carnet = p.locator("button", { hasText: /carnet/i }); if (await carnet.count()) { await carnet.first().click().catch(() => {}); await p.waitForTimeout(600); }
  // les notes ne sont lues qu'au moment d'en garder une : hypothèse sur la fusion ²H + ³H, puis « Garder dans mon carnet »
  await open("&mode=labo"); await p.locator(".cq-lab-tab", { hasText: "Noyau" }).first().click(); await p.waitForTimeout(500);
  await p.locator("button", { hasText: /^Fusion$/ }).first().click(); await p.waitForTimeout(400);
  await p.locator('[data-rx="dt"]').click(); await p.locator(".cq-hy summary").click(); await p.locator(".cq-hy [role=radio]").first().click();
  await p.locator(".cq-hy button", { hasText: "Je fais cette prédiction" }).click(); await p.locator("button", { hasText: "Voir le résultat" }).first().click(); await p.waitForTimeout(400);
  await p.locator("button", { hasText: "Garder dans mon carnet" }).first().click(); await p.waitForTimeout(400);
}

const srv = await serve(); const base = `http://127.0.0.1:${srv.address().port}`;
const b = await chromium.launch({ executablePath: CHROME }); const rows = [];
for (const [key, ...values] of CASES) for (const value of values) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await ctx.addInitScript(([k, v]) => { if (!sessionStorage.getItem("seed")) { sessionStorage.setItem("seed", "1"); localStorage.setItem(k, v); } localStorage.setItem("cq:seenWhatsNew", "999"); }, [key, value]);
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)));
  await visit(p, base);
  const r = await p.evaluate(([k, v]) => { const base = "cq:quarantaine:" + k.replace(/^cq:/, "") + ":"; const copies = Object.keys(localStorage).filter((x) => x.indexOf(base) === 0).map((x) => localStorage.getItem(x)); const now = localStorage.getItem(k); return { copy: copies.includes(v), copies: copies.length, original: now === v ? "intact" : now === null ? "absent" : "remplacé" }; }, [key, value]);
  const ok = r.copy && errs.length === 0;
  rows.push({ key, value: value.length > 24 ? value.slice(0, 24) + "…" : value, ...r, errs, ok });
  await ctx.close();
}
await b.close(); srv.close();
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, "sauvegardes.json"), JSON.stringify({ date: new Date().toISOString(), rows }, null, 1));
for (const r of rows) console.log(`${r.ok ? "✓" : "✗"} ${r.key.padEnd(14)} ${JSON.stringify(r.value).padEnd(30)} copie exacte : ${r.copy ? "oui" : "NON"} · original : ${r.original}${r.errs.length ? " · erreurs JS : " + r.errs.join(" | ") : ""}`);
console.log(rows.every((r) => r.ok) ? "✅ toutes les sauvegardes sont protégées" : "❌ au moins une sauvegarde n'est pas protégée (ou n'a pas été lue pendant le parcours)");
process.exit(rows.every((r) => r.ok) ? 0 : 1);
