# Archives du dépôt Chemistry Quest

Ce dossier garde des fichiers qui ne servent plus au site, sans les supprimer. Ils restent lisibles ici, et leur historique Git est conservé.

## racine-2026-12/ — anciens fichiers de code de la racine (rangés le 29 décembre 2026)

Ces 56 fichiers étaient à la racine du dépôt, donc servis à l'adresse du site, mais l'application ne les demande pas. La source effective est `_source/` : c'est elle qui est construite et testée.

Vérification faite avant le rangement :

- un parcours complet du site dans le navigateur (5 modes, 12 laboratoires, groupes de « Chimie ») n'en a demandé aucun ;
- après le rangement, tous les contrôles ont été refaits : tests unitaires, parcours H₂O, accessibilité de 85 écrans par configuration, hors connexion.

Les fichiers de marque (logos, emblèmes, charte, écrans de lancement, images du Play Store) n'ont pas été déplacés : ils peuvent être liés depuis d'autres sites.

| Fichier | État au 29 décembre 2026 | Équivalent actuel |
| --- | --- | --- |
| `atom-builder.jsx` | sans équivalent dans _source/ | — |
| `absorb.test.mjs` | copie identique | `_source/tests/absorb.test.mjs` |
| `atomScene.js` | copie identique | `_source/engines/atomScene.js` |
| `atomscene.test.mjs` | copie identique | `_source/tests/atomscene.test.mjs` |
| `build.mjs` | copie identique | `_source/build.mjs` |
| `camera.js` | copie identique | `_source/engines/camera.js` |
| `camera.test.mjs` | copie identique | `_source/tests/camera.test.mjs` |
| `compare.test.mjs` | copie identique | `_source/tests/compare.test.mjs` |
| `data.test.mjs` | copie identique | `_source/tests/data.test.mjs` |
| `elements.js` | copie identique | `_source/data/elements.js` |
| `entry.jsx` | copie identique | `_source/entry.jsx` |
| `extended.js` | copie identique | `_source/data/extended.js` |
| `geo-search.test.mjs` | copie identique | `_source/tests/geo-search.test.mjs` |
| `helines.js` | copie identique | `_source/data/helines.js` |
| `history.test.mjs` | copie identique | `_source/tests/history.test.mjs` |
| `hlines.js` | copie identique | `_source/data/hlines.js` |
| `hseries.test.mjs` | copie identique | `_source/tests/hseries.test.mjs` |
| `hydrogen.js` | copie identique | `_source/engines/hydrogen.js` |
| `i18n.mjs` | copie identique | `_source/i18n.mjs` |
| `ions.test.mjs` | copie identique | `_source/tests/ions.test.mjs` |
| `journey.test.mjs` | copie identique | `_source/tests/journey.test.mjs` |
| `kinetics.js` | copie identique | `_source/engines/kinetics.js` |
| `knowledge.js` | copie identique | `_source/engines/knowledge.js` |
| `metadata.js` | copie identique | `_source/data/metadata.js` |
| `metadata.test.mjs` | copie identique | `_source/tests/metadata.test.mjs` |
| `molgraph.js` | copie identique | `_source/engines/molgraph.js` |
| `molgraph.test.mjs` | copie identique | `_source/tests/molgraph.test.mjs` |
| `nuclear.js` | copie identique | `_source/engines/nuclear.js` |
| `palettes.js` | copie identique | `_source/engines/palettes.js` |
| `palettes.test.mjs` | copie identique | `_source/tests/palettes.test.mjs` |
| `particles.test.mjs` | copie identique | `_source/tests/particles.test.mjs` |
| `phase.js` | copie identique | `_source/data/phase.js` |
| `phase.test.mjs` | copie identique | `_source/tests/phase.test.mjs` |
| `profiles.js` | copie identique | `_source/engines/profiles.js` |
| `profiles.test.mjs` | copie identique | `_source/tests/profiles.test.mjs` |
| `proteins.json` | copie identique | `_source/proteins.json` |
| `quest.js` | copie identique | `_source/engines/quest.js` |
| `quest.test.mjs` | copie identique | `_source/tests/quest.test.mjs` |
| `scale.js` | copie identique | `_source/engines/scale.js` |
| `scale.test.mjs` | copie identique | `_source/tests/scale.test.mjs` |
| `search.js` | copie identique | `_source/engines/search.js` |
| `search.test.mjs` | copie identique | `_source/tests/search.test.mjs` |
| `slater.js` | copie identique | `_source/engines/slater.js` |
| `slater.test.mjs` | copie identique | `_source/tests/slater.test.mjs` |
| `chemistry-quest.jsx` | version ancienne, différente | `_source/chemistry-quest.jsx` |
| `chimie-fondamentaux.json` | version ancienne, différente | `_source/knowledge/chimie-fondamentaux.json` |
| `constants.js` | version ancienne, différente | `_source/engines/constants.js` |
| `engines.test.mjs` | version ancienne, différente | `_source/tests/engines.test.mjs` |
| `exploits.js` | version ancienne, différente | `_source/engines/exploits.js` |
| `exploits.test.mjs` | version ancienne, différente | `_source/tests/exploits.test.mjs` |
| `index.js` | version ancienne, différente | `_source/engines/index.js` |
| `knowledge.test.mjs` | version ancienne, différente | `_source/tests/knowledge.test.mjs` |
| `package.json` | version ancienne, différente | `_source/package.json` |
| `split.mjs` | version ancienne, différente | `_source/split.mjs` |
| `zoom.js` | version ancienne, différente | `_source/engines/zoom.js` |
| `zoom.test.mjs` | version ancienne, différente | `_source/tests/zoom.test.mjs` |

Pour remettre un fichier à sa place d'origine : `git mv archives/racine-2026-12/<fichier> .`
