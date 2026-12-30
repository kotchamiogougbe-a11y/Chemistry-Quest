// Petit serveur local du site construit (dossier parent de _source/), pour les contrôles en navigateur.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "resultats");
export const CHROME = process.env.CQ_CHROME || "/usr/bin/google-chrome";
export const CONFIGS = [["fr", "dark", 390, 844], ["ar", "light", 360, 780], ["en", "light", 1280, 800]];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain", ".xml": "application/xml" };

export function serve(root = SITE) {
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, "http://x").pathname); const f = path.join(root, u === "/" ? "index.html" : u);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(srv)));
}
