// Compile l'application (lancer : npm install, puis npm run build) :
//  ../app.js  : le cœur, chargé au démarrage ;
//  ../labs.js : les laboratoires, chargés à la demande (découpe automatique par split.mjs) ;
//  ../viewer3d.js : la visionneuse 3D.
import { build } from "esbuild";
import fs from "fs";
import { split } from "./split.mjs";
import { makeRelease } from "./release.mjs";
import { extract, packSource, LANGS } from "./i18n.mjs";
import { transformSync } from "esbuild";

const parts = split("chemistry-quest.jsx", "_gen");
console.log(`découpe : ${parts.core} déclarations dans le cœur, ${parts.labs} dans les laboratoires, ${parts.need} noms partagés`);
const APP_VERSION = (fs.readFileSync("chemistry-quest.jsx", "utf8").match(/const APP_VERSION = "(\d+)"/) || [])[1];
// textes anglais et arabes sortis dans des paquets de langue chargés à la demande
const packStats = [];
for (const b of ["core", "labs"]) {
  const packs = extract(`_gen/${b}.jsx`, b + "-" + APP_VERSION);   // clé versionnée : un paquet d'une autre version est ignoré
  for (const l of LANGS) {
    const name = (b === "core" ? "i18n" : "labs") + "-" + l + ".js";
    const js = transformSync(packSource(b + "-" + APP_VERSION, l, packs[l]), { loader: "js", minify: true, charset: "utf8", target: "es2018" }).code;
    fs.writeFileSync("../" + name, "/*! Chemistry Quest - KOTCHAMI : textes (" + l + ") */\n" + js);
    packStats.push(`${name} ${packs[l].length} textes ${(js.length / 1024).toFixed(0)} ko`);
  }
}
console.log("paquets de langue : " + packStats.join(" ; "));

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

// Laboratoires : React et les noms communs sont relus sur window.__cqCore (même instance que le cœur)
const fromCore = {
  name: "from-core",
  setup(b) {
    b.onResolve({ filter: /^(react|cq-core)$/ }, (a) => ({ path: a.path, namespace: "cqcore" }));
    b.onLoad({ filter: /.*/, namespace: "cqcore" }, (a) => ({ contents: a.path === "react" ? "module.exports = window.__cqCore.React;" : "module.exports = window.__cqCore;", loader: "js" }));
  },
};
await build({
  entryPoints: ["_gen/labs.jsx"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2018",
  loader: { ".jsx": "jsx" },
  charset: "utf8",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [fromCore],
  banner: { js: "/*! Chemistry Quest - KOTCHAMI : laboratoires (chargés à la demande). Voir THIRD-PARTY-NOTICES.txt */" },
  outfile: "../labs.js",
  logLevel: "info",
});
// la page de départ charge le paquet de la langue en même temps que app.js
const ixf = "../index.html", ix = fs.readFileSync(ixf, "utf8");
fs.writeFileSync(ixf, ix.replace(/var CQV = "\d+";/, `var CQV = "${APP_VERSION}";`));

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

// Orchestrateur des mises à jour, puis manifeste « version.json » (empreintes de chaque fichier) et service worker de cette version.
// En dernier : les empreintes portent sur les fichiers définitifs.
fs.copyFileSync("updater.js", "../updater.js");
{
  const src = fs.readFileSync("chemistry-quest.jsx", "utf8");
  const version = (src.match(/const APP_SEMVER = "([^"]+)"/) || [])[1], dataFormat = Number((src.match(/const BK_FORMAT = (\d+)/) || [])[1]);
  const m = makeRelease("..", { build: APP_VERSION, version, dataFormat });
  console.log(`version.json : ${version} (construction ${m.build}), ${Object.keys(m.files).length} fichiers essentiels, ${Object.keys(m.lazy).length} à la demande`);
}
