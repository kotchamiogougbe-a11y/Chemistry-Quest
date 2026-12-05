// Compile l'application en un seul fichier ../app.js (lancer : npm install, puis npm run build)
import { build } from "esbuild";

await build({
  entryPoints: ["entry.jsx"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2018",                       // navigateurs d'environ 2018 et plus récents (Android 6+, iOS 12+, Windows 7+ avec un Chrome récent)
  loader: { ".jsx": "jsx" },
  charset: "utf8",                        // garder les accents et l'arabe tels quels (bien plus léger que les séquences \uXXXX)
  define: { "process.env.NODE_ENV": '"production"' },
  banner: {
    js: "/*! Chemistry Quest - KOTCHAMI. Inclut React (MIT, Meta Platforms) et qrcode-generator 1.4.4 (MIT, Copyright (c) 2009 Kazuhiko Arase). Voir THIRD-PARTY-NOTICES.txt */",
  },
  outfile: "../app.js",
  logLevel: "info",
});

// Visionneuse 3D (Three.js), dans un fichier séparé chargé seulement à l'ouverture d'une vue 3D
await build({
  entryPoints: ["viewer3d.js"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2018",
  banner: {
    js: "/*! Chemistry Quest - visionneuse 3D. Inclut three.js 0.170.0 (MIT, Copyright (c) 2010-2024 three.js authors). Voir THIRD-PARTY-NOTICES.txt */",
  },
  outfile: "../viewer3d.js",
  logLevel: "info",
});
