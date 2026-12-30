// Publication d'une version : manifeste « version.json » et service worker, générés ensemble (lancé par build.mjs).
//
// Le manifeste décrit UNE version complète et cohérente : numéro, construction, canal, format des données, et pour chaque
// fichier son empreinte SHA-256 et sa taille. Le service worker de cette version ne s'installe que si tous les fichiers
// « essentiels » ont été téléchargés et vérifiés un par un contre ces empreintes : sinon il est abandonné et l'ancienne
// version continue de fonctionner, intacte (voir sw-template.js). Les fichiers « à la demande » sont vérifiés au moment
// où ils sont demandés.
import fs from "fs";
import path from "path";
import crypto from "crypto";

export const MANIFEST_FORMAT = 1;
// Fichiers essentiels : sans eux, l'application ne démarre pas ou ne fonctionne pas hors connexion.
export const REQUIRED = [
  "index.html", "updater.js", "app.js", "labs.js", "i18n-en.js", "i18n-ar.js", "labs-en.js", "labs-ar.js", "manifest.json",
  "favicon.svg", "icon-192.png", "icon-512.png", "apple-touch-180.png", "fonts.css",
  "font-cormorant-garamond-latin-400-normal.woff2", "font-cormorant-garamond-latin-500-italic.woff2", "font-cormorant-garamond-latin-500-normal.woff2",
  "font-cormorant-garamond-latin-600-normal.woff2", "font-cormorant-garamond-latin-700-normal.woff2",
  "font-space-grotesk-latin-300-normal.woff2", "font-space-grotesk-latin-400-normal.woff2", "font-space-grotesk-latin-500-normal.woff2",
  "font-space-grotesk-latin-600-normal.woff2", "font-space-mono-latin-400-normal.woff2", "font-space-mono-latin-700-normal.woff2",
];
// Jamais dans le manifeste : le service worker lui-même, le manifeste, les documents et sources.
const NEVER = new Set(["service-worker.js", "version.json"]);
const LAZY_EXT = new Set([".js", ".json", ".css", ".woff2", ".png", ".svg", ".ico", ".webp", ".jpg", ".html"]);

const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

export function makeRelease(root, { build, version, dataFormat, date = new Date().toISOString(), channel = "stable" }) {
  const entry = (f) => { const b = fs.readFileSync(path.join(root, f)); return { sha256: sha(b), size: b.length }; };
  const files = {}, lazy = {};
  for (const f of REQUIRED) {
    if (!fs.existsSync(path.join(root, f))) throw new Error("fichier essentiel absent : " + f);
    files[f] = entry(f);
  }
  for (const f of fs.readdirSync(root).sort()) {
    if (files[f] || NEVER.has(f) || f.startsWith(".") || !LAZY_EXT.has(path.extname(f)) || fs.statSync(path.join(root, f)).isDirectory()) continue;
    lazy[f] = entry(f);
  }
  const manifest = { format: MANIFEST_FORMAT, app: "chemistry-quest", channel, version, build: Number(build), date, dataFormat, files, lazy };
  fs.writeFileSync(path.join(root, "version.json"), JSON.stringify(manifest, null, 1) + "\n");
  // le service worker porte le numéro de construction : il change à chaque version, ce qui déclenche la mise à jour
  const tpl = fs.readFileSync(new URL("./sw-template.js", import.meta.url), "utf8");
  const sw = tpl.replace(/__BUILD__/g, String(Number(build))).replace(/__VERSION__/g, version).replace(/__MANIFEST_FORMAT__/g, String(MANIFEST_FORMAT));
  fs.writeFileSync(path.join(root, "service-worker.js"), sw);
  return manifest;
}
