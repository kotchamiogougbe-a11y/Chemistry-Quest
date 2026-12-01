// Compile l'application en un seul fichier ../app.js (lancer : npm install, puis npm run build)
import { build } from "esbuild";

await build({
  entryPoints: ["entry.jsx"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2018",                       // navigateurs d'environ 2018 et plus récents (Android 6+, iOS 12+, Windows 7+ avec un Chrome récent)
  loader: { ".jsx": "jsx" },
  define: { "process.env.NODE_ENV": '"production"' },
  banner: {
    js: "/*! Chemistry Quest - KOTCHAMI. Inclut React (MIT, Meta Platforms) et qrcode-generator 1.4.4 (MIT, Copyright (c) 2009 Kazuhiko Arase). Voir THIRD-PARTY-NOTICES.txt */",
  },
  outfile: "../app.js",
  logLevel: "info",
});
