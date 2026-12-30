# Chemistry Quest — Application autonome

Module **Science Quest** · KOTCHAMI — *L'empreinte des passeurs* · **Soli Deo Gloria**

Ce dossier est une **application web autonome (PWA)**, déjà en ligne et prête à
être transformée en application Android pour le Play Store.

**URL actuelle :** https://chimie.kotchami.com/ *(sous-domaine personnalisé, hébergé sur GitHub Pages — l'ancien lien `kotchamiogougbe-a11y.github.io/Chemistry-Quest/` redirige automatiquement vers celui-ci)*

## Contenu du paquet

- `index.html` — la page de l'application (splash « La Traversée », référencement FR/EN/AR)
- `app.js` — l'application entière, déjà compilée (React inclus, aucun CDN requis)
- `manifest.json` — manifeste PWA (nom, icônes, couleurs, mode plein écran)
- `service-worker.js` — fonctionnement **hors-ligne** après la première ouverture, et détection des nouvelles versions (numéro de cache à incrémenter à chaque mise à jour)
- Icônes de marque KOTCHAMI directement à la racine (`icon-*.png`, `favicon.*`, `apple-touch-180.png`) — **volontairement sans sous-dossier**, pour éviter tout risque d'oubli lors d'un glisser-déposer sur GitHub
- `social-preview.png` — image affichée quand le lien est partagé (WhatsApp, Facebook, etc.)
- `robots.txt`, `sitemap.xml` — référencement
- `confidentialite.html` — la **politique de confidentialité** (français, anglais, arabe), en ligne à `https://chimie.kotchami.com/confidentialite.html` : c'est l'adresse à donner à la Play Console
- `CNAME` — sous-domaine personnalisé (voir section dédiée ci-dessous)
- `AUDIO-CREDITS.md` — origine et licences de la musique et des sons (tous originaux, générés par le code)
- `THIRD-PARTY-NOTICES.txt` — mentions de licence des deux bibliothèques libres embarquées (React et qrcode-generator, toutes deux MIT) : à laisser dans le dépôt
- `_source/` — le code source pour les futures évolutions : `chemistry-quest.jsx` (l'application), `entry.jsx` (démarrage + service worker), `build.mjs` et `package.json` (compilation)

Tout est en local : l'app fonctionne sans connexion une fois chargée (seules les
polices Google se chargent en ligne, avec repli si hors-ligne). Les logos des moyens
de soutien (Wave, NITA, AMANA) sont intégrés directement dans `app.js` — aucun fichier
externe à gérer pour eux. Le QR code de partage est lui aussi généré **dans l'app**,
sans aucun service externe : il fonctionne hors connexion.

## Version stable et version de test (à partir de 0.99.28-dev)

Deux paquets distincts, pour ne jamais publier une version instable :

- **Version stable** (`chemistry-quest-app.zip`) : la seule qui va sur le dépôt `Chemistry-Quest` et donc sur https://chimie.kotchami.com/. Référence actuelle : **0.99.29** (préparée le 15 décembre 2026 ; la précédente était 0.99.28).
- **Version de test** (`chemistry-quest-dev.zip`) : bandeau rose « DEV » en bas de l'écran, **pas de fichier `CNAME`** (elle ne peut pas prendre l'adresse publique), non référencée (`noindex`, `robots.txt` « Disallow »), cache hors connexion séparé, nom « Chemistry Quest DEV » si on l'installe.

Mettre en ligne la version de test, une seule fois :

1. Sur GitHub, créer un second dépôt, par exemple `Chemistry-Quest-beta` (public, ou privé avec un compte qui permet GitHub Pages).
2. Y déposer le **contenu** du dossier `chemistry-quest-dev/` du zip dev, puis *Settings → Pages* : branche `main`, dossier racine.
3. Facultatif : adresse `beta.chimie.kotchami.com`. Chez le gestionnaire du domaine, ajouter un enregistrement **CNAME** `beta.chimie` → `kotchamiogougbe-a11y.github.io`, puis indiquer cette adresse dans *Settings → Pages → Custom domain*. Sans cette étape, l'adresse de test est `kotchamiogougbe-a11y.github.io/Chemistry-Quest-beta/`.

Ensuite, à chaque livraison dev : remplacer le contenu de `Chemistry-Quest-beta` par celui du nouveau zip dev. Le dépôt public n'est touché que lorsque tu valides une version, qui est alors livrée comme zip stable.

Contrôles automatiques avant chaque livraison : `npm test` dans `_source/` (calculs scientifiques comparés aux valeurs de référence du NIST et du CODATA), puis les contrôles de mise en page et de fonctionnement hors connexion.

## Nouveautés de la version 0.99.29-dev.2 — Universal Experience Update 002 : zoom indépendant et recherche universelle

- **Zoom indépendant de la carte « Les éléments sur Terre »** (défaut constaté) :
  - avant, la carte n'avait que des vues fixes, et pincer l'écran agrandissait **toute la page** (mesuré : ×4,1, carte inchangée) ;
  - maintenant, le pincement, Ctrl + molette, le double appui et les boutons − ⌖ + agissent sur **la carte seule**, et la page reste à ×1.
  - Un doigt fait défiler la page tant que la carte n'est pas agrandie ; une fois agrandie, il la déplace.
  - Les noms des villes du Niger gardent la même taille à l'écran et apparaissent quand on s'approche du Niger.
  - Un glissement ne sélectionne pas de pays par erreur.
  - Moteur pur et testé `engines/camera.js`, réutilisable pour d'autres espaces (cristaux, constructeurs).
- **KOTCHAMI SEARCH ENGINE 001 — recherche universelle** :
  - accessible partout : bouton 🔍 dans l'en-tête, **Ctrl + K** (ou Cmd + K), ou la touche « / » ;
  - elle cherche dans les 118 éléments, les 105 molécules et ions de la bibliothèque, les ateliers du Labo et de la chimie, les outils (passeport, sauvegarde, partage, studio, définitions) et les 9 définitions ;
  - **formules** : H2O, H₂O, C6H12O6, SO4 2-, SO₄²⁻, SO42-, NH4+, Ca(OH)2 ; **ions** : « Fe3+ » ouvre l'atome de fer avec la charge 3+ ;
  - **sensible à la casse** pour les symboles et formules : « Co » donne le cobalt, « CO » le monoxyde de carbone ;
  - **fautes de frappe** tolérées sur les mots, jamais sur les formules : « Tere » trouve « Les éléments sur Terre », « Uranim » l'uranium ;
  - **multilingue** : « iron » ou « حديد » trouvent le fer depuis l'interface française ;
  - une formule reconnue mais absente de la bibliothèque est **signalée honnêtement** (par exemple « Xe₂ »). « C6H12O6 » trouve le glucose ; le fructose n'est pas encore dans la bibliothèque ;
  - recherches récentes gardées sur l'appareil, effaçables ; rien n'est envoyé ;
  - la recherche d'éléments de l'Explorateur est conservée.
- Moteur pur et testé `engines/search.js` (sans dépendance, réutilisable par les autres produits KOTCHAMI), 9 groupes de tests ; contrôles `audit/sraudit.js` (tests d'acceptation du cahier, section 19) et `audit/camaudit.js` (zoom), en 3 langues.
- Référentiel consolidé des exigences : `strategie/REGISTRE-EXIGENCES.md`.
- **À signaler** :
  - le document « Universal Interactive Experience 001 » (116 sections) cité par le cahier n'est pas disponible ici ;
  - le noyau de construction moléculaire continue (priorité n° 1 du cahier) n'est pas commencé : il demande d'abord une étude du constructeur existant ;
  - les mots-clés de recherche en arabe se limitent pour l'instant aux intitulés.

## Nouveautés de la version 0.99.29-dev.1 — EV-001 : corrections simples et réversibles (Master Update 001)

- **Accessibilité** (Lighthouse mobile : 89 → 96) :
  - les boutons « Afficher : Protons, Neutrons, Électrons, Orbites » et les autres boutons-pastilles de la scène atomique gardaient le style gris par défaut du navigateur (bordure en relief, contraste de 4,13:1, sous le minimum de 4,5:1). Ils ont maintenant le style de l'application, comme les boutons des sauts de Bohr ;
  - le titre de la section des liens passe du niveau h3 à h2 (hiérarchie des titres correcte), sans changement visible.
  - **Non corrigé volontairement** : la taille des 118 cases du tableau sur téléphone (18,5 px, sous les 24 px recommandés). Les agrandir changerait la disposition du tableau : c'est une décision de conception, à prendre avec vous.
- **Page 404** en français, anglais et arabe (`404.html`, non indexée) : GitHub Pages l'affiche pour toute adresse inexistante, avec un bouton vers l'application.
- **Plan du site** (`sitemap.xml`) : la date de la page d'accueil est désormais celle du jour de publication (elle restait figée au 2 décembre) ; la page de confidentialité y est ajoutée.
- **robots.txt** : les moteurs sont priés de ne pas explorer le code source (`/_source/`) ni les notices `.md`. Ce n'est pas une protection : ces fichiers restent publics. La politique pour les robots d'IA n'est **pas** modifiée, en attente de votre décision.
- **Politique de sécurité du contenu (CSP)**, en balise `meta` dans `index.html`, `confidentialite.html` et `404.html` : le navigateur ne charge que des ressources du site lui-même (aucun service externe n'est utilisé) ; les plugins (`object`) et le changement d'adresse de base sont interdits. Limite honnête : les scripts intégrés à la page restent autorisés (`'unsafe-inline'`), car la page de départ en utilise ; la protection est donc partielle.
- Les outils de contrôle signalent maintenant toute ressource bloquée par cette politique. Aucune n'a été bloquée.

## Version stable 0.99.55 — mises à jour sûres (publiée le 30 déc. 2026, à la demande du fondateur)

Architecture (capacité transversale, réutilisable par les autres Quest) :
- **Manifeste `version.json`**, généré par `_source/release.mjs` à la fin de `npm run build` : application, canal `stable`, version, construction, date, format des données (`BK_FORMAT`), et pour chaque fichier son empreinte SHA-256 et sa taille. 25 fichiers « essentiels » (`REQUIRED`) et les autres fichiers du site « à la demande ».
- **Service worker transactionnel**, généré depuis `_source/sw-template.js` avec le même numéro : il ne s'installe que si tous les fichiers essentiels ont été rassemblés et vérifiés : un fichier inchangé est repris de la version installée (revérifié, sans retéléchargement), les autres sont téléchargés (3 essais chacun, 4 en parallèle), dans un cache propre à la version (`cq-v228`). Un seul échec, et le cache incomplet est effacé, l'installation abandonnée, l'ancienne version intacte. Refuse aussi : un manifeste d'une autre version ou d'un autre canal, une version plus ancienne que celle installée. Ne sert à une page que les fichiers de sa propre version ; les fichiers à la demande sont vérifiés avant d'entrer dans le cache. Ne touche jamais aux données.
- **Orchestrateur `updater.js`**, chargé avant `app.js` et indépendant de lui : vérifie à l'ouverture, au retour sur l'application et toutes les 3 h ; expose l'état (`window.__cqUpd` : idle, checking, downloading, ready, failed, offline, nosw) ; active la version prête à la demande de l'application, puis recharge une seule fois ; si l'application ne démarre pas (version défaillante), active quand même la version corrective au bout de 10 s.
- **Application** : `cqSafeApply` refuse une version dont le format de données est plus ancien que celui de l'appareil, range une copie des données dans IndexedDB (`cq-securite` / `avant-maj`), puis active (ouverture sans geste, ou passage en arrière-plan, jamais pendant une saisie, jamais dans la minute qui suit une mise à jour). « Nouveautés » montre la version installée, l'état, « Vérifier maintenant », « Installer maintenant », la copie de sécurité (restauration en deux gestes, données remplacées récupérables par « 💾 Mon labo ») et l'historique.
- Authenticité : les fichiers ne viennent que de l'origine HTTPS du site (GitHub Pages, branche `main`, publiée par la seule session pilote) ; `.nojekyll` garantit des fichiers servis à l'octet près. Une signature cryptographique du manifeste (clé privée gardée hors du dépôt) est prévue en phase 2.
- Transition depuis la 0.99.54 vérifiée avec la vraie 0.99.54 : nouvelle version active à la 2ᵉ ouverture, ancien cache retiré, données intactes, hors connexion ensuite.
- Contrôles : `qa/mise-a-jour.mjs` (20 cas, vrais service workers et versions successives, dont versions piégées) ; `qa/hors-connexion.mjs` revérifie manifeste, empreintes et accord avec le service worker ; `tests/release.test.mjs`.
- Textes arabes à relire : panneau « الإصدار المثبَّت » et note de version.

## Version stable 0.99.54 — A1 : fil d'Ariane, volet « Laboratoires », mise à jour automatique (publiée le 30 déc. 2026, à la demande du fondateur)

- Priorité 1 de la « Proposition de simplification globale » (A1). Téléphone (≤ 640 px) : les familles et les onglets de Chimie sont remplacés par un fil d'Ariane (Expérimenter › famille › groupe), le nom du laboratoire, des flèches ‹ › vers les voisins (ordre `LAB_SEQ`, 44 laboratoires), un bouton « Laboratoires » qui ouvre le volet `LabChooser` (même modèle que le menu « Outils », laboratoire en cours marqué et sous le focus, Échap le ferme), et « 💡 Comprendre » qui ouvre la carte et y amène le focus. Grand écran : familles et onglets inchangés ; « 💡 Comprendre » s'ajoute à côté de « Plein écran » (et y reste en plein écran). Aucun laboratoire retiré.
- Cinétique sur téléphone : l'expérience commence à 0,4 écran sous les espaces, au lieu de 1,5.
- Mise à jour automatique : la version déjà téléchargée par le service worker s'installe seule, à l'ouverture si l'élève n'a encore rien touché (15 s), sinon quand l'application passe en arrière-plan, jamais pendant une saisie ; garde-fou contre les rechargements en boucle (60 s) ; message « Application mise à jour : version … » ensuite. Le bouton « Actualiser » reste.
- Contrôles : `qa/labo.mjs` (ouvrir un laboratoire à toute largeur) ; `outils.mjs` vérifie sur téléphone le volet (4 familles, 44 laboratoires, axe-core, Échap), les 44 laboratoires en 2 gestes, l'expérience de Cinétique dans le premier écran et la flèche ; `comprendre.mjs` vérifie « 💡 Comprendre » dans chaque groupe ; `accessibilite.mjs` passe maintenant par les 44 laboratoires et leurs onglets.
- Nouveaux textes arabes à relire : « المختبرات »، « تغيير المختبر »، « المختبر السابق / التالي »، « افهم »، « المختبر الحالي »، وسطرا التحديث التلقائي.

## Version stable 0.99.53 — cartes « Comprendre et utiliser » (publiée le 30 déc. 2026, à la demande du fondateur)

- `contenus/understand.js` : les 33 cartes reçues le 30 déc. 2026 (artefact « Cartes « Comprendre et utiliser » »), intégrées sans modification (sha256 cee4a29a…). Relues : code limité à des données et des calculs (aucun accès réseau, stockage ni page) ; calculs refaits ; valeurs vérifiées (énergies de liaison, H₂S, NaCl, hélice α, masses molaires, masses volumiques) ; aucune erreur trouvée.
- `tests/understand.test.mjs` : les 22 tests reçus, chemin d'import adapté (384 tests au total).
- `UnderstandCard` : repliée sous chaque laboratoire de l'onglet Chimie (au-dessus du bouton de signalement) ; pourquoi, ce que cela traduit, la règle, la formule, l'exercice (mauvaise réponse barrée et expliquée, bonne confirmée, méthode), trois exemples, l'erreur à éviter ; arabe de droite à gauche avec formules et calculs isolés de gauche à droite ; « C_b » rendu en indice ; aucune donnée enregistrée.
- Thème clair : le vert de « Oui » calculé automatiquement donnait 4,4:1 ; règle `hsl()` dédiée (≈ 6,4:1).
- `split.mjs` : un import hors `./data` et `./engines` n'est plus recopié dans le cœur si le cœur ne s'en sert pas. Les cartes (116 Ko) vont ainsi seulement dans `labs.js`, chargé à la demande ; le premier chargement grossit de 1,7 Ko (styles de la carte).
- Nouveau contrôle `qa/comprendre.mjs` (dans `npm run qa`) : 33 laboratoires × 3 configurations, carte repliée, 7 rubriques, exercice, sens de lecture, aucun débordement, axe-core après une mauvaise et une bonne réponse.

## Version stable 0.99.52 — étape 4 B : palette de 22 couleurs nommées (publiée le 30 déc. 2026, validée par le fondateur)

- `engines/palette.js` : 22 couleurs nommées (`UI_PALETTE`) et exceptions (`UI_PALETTE_EXCEPTIONS`). Dans la feuille de style, les teintes à ΔE ≤ 6 d'une couleur nommée y sont ramenées (79 teintes fusionnées, 174 usages) : 199 couleurs distinctes → 120. Valeurs écrites en hexadécimal, pas en variables, car le thème clair (`lightCss`) est calculé à partir de ces valeurs.
- Test `tests/palette.test.mjs` : aucune nouvelle couleur hors palette et exceptions (362 tests).
- Comparaison 0.99.51 / 0.99.52, 16 captures (sombre et clair, 390 et 1 280 px) : aucun pixel ne change de plus de 16/255 (écart maximal 12).
- Plus de prudence que la planche (ΔE ≤ 8 annoncé) : 79 % des usages couverts au lieu de 82 % ; les 98 couleurs rares restantes, à revoir une à une.

## Version stable 0.99.51 — étape 4 A : icônes dessinées (publiée le 30 déc. 2026, validée par le fondateur)

- Nouvelles icônes dans `ICONS` (flask, medal, sliders, speaker, speakerOff, film, projector, book, search, moon, sun, half) ; `THM_SVG`. Emoji remplacés dans l'en-tête (dictionnaire, recherche, thème), la barre complète et le menu « Outils » ; emoji des contenus inchangés.
- Son : bouton icône dans l'en-tête (`cq-snd-btn`), retiré de la barre complète, gardé dans le menu « Outils » et la recherche. Barre d'ordinateur : écart 8 px, marge intérieure 14 px, sur une ligne à 1 280 px (fr, en, ar).
- Boutons de la barre complète repérés par `data-tool` ; le test H₂O ouvre « Mon labo » par ce repère.
- Planche de validation : artefact « Chemistry Quest — étape 4, planche à valider ». C (tailles) revu à la demande du fondateur : rien ne rétrécit, minimum lisible sur téléphone, ordinateur inchangé, en attente. D (arrondis) abandonné.

## Version stable 0.99.50 — étape 3 de l'audit : Expérimenter en familles (publiée le 29 déc. 2026)

- Les 12 entrées d'Expérimenter passent d'une grille sans regroupement à `nav.cq-lab-fams` : Parcours en tête, puis 4 familles (`LAB_FAMS`, `LF_TXT`) : Atome et noyau (atome, noyau, enquêtes) ; Tableau et éléments (tableau, tendances, comparer) ; Lumière, échelles et histoire (spectres, échelles, histoire) ; Chimie et matière (chimie, phases). Boutons `aria-pressed` dans des groupes nommés (plus de `role=tab` hors d'une vraie liste d'onglets). Règles CSS en fin de feuille.
- Construire : déjà sur deux niveaux (Noyau / Molécule, puis représentations dans l'atelier) ; l'audit s'était trompé, rien n'a été changé.
- Contrôle ajouté à `qa/outils.mjs` : 4 familles, 12 entrées, chacune s'ouvre, aucun débordement.

## Version stable 0.99.49 — étape 2 de l'audit : Explorer dans l'ordre de l'action (publiée le 29 déc. 2026)

- Carte de l'élément, compteurs et commandes (+ Proton, −, neutrons, électrons) passés à `AtomView` (prop `actions`), rendus juste après le dessin, dans l'ordre réel de la page (lecteur d'écran et clavier suivent l'ordre visible). Le curseur « Aller à l'élément » reste hors de l'atome (pas recréé pendant le glissement). `FOCUS_NEXT` rend le focus au bouton après la recréation de l'atome (clé `Z`).
- Volet `details.cq-disp` « Affichage » replié par défaut (parties visibles, palettes, ligne d'animation) ; état gardé d'un élément à l'autre (`DISP_OPEN`). Bouton « ▦ Tableau périodique » à côté de « Découvrir au hasard » (Explorer).
- Mesures : « + Proton » à 1 094 px sur téléphone 390 × 844 (2e écran, juste sous l'atome ; 4 110 px environ en 0.99.47), à 1 118 px sur ordinateur (1 603 px avant). Contrôles ajoutés à `qa/outils.mjs`.

## Version stable 0.99.48 — étape 1 de l'audit « Design, Élégance & Expérience 001 » : menu « Outils » (publiée le 29 déc. 2026)

- Téléphone (≤ 640 px) : la barre de 8 outils est remplacée par « Installer » + un bouton « Outils » qui ouvre un volet groupé (Mon espace : Mon labo, Passeport, Profil ; En classe : Séquence, Affichage classe ; Réglages : Son, thème ; Diffuser : Partager, Installer). Grand écran : la barre complète reste, avec des séparateurs de groupes, Son en fin de rangée. Aucune fonction retirée.
- Une seule table d'actions (`runTool`) pour la barre, le menu et la recherche. Recherche : nouveaux outils son, affichage classe, installation ; mots-clés arabes ajoutés pour partage, Mon labo, passeport, séquence, définitions (manque révélé par le nouveau contrôle).
- Nouveau contrôle `qa/outils.mjs` (dans `npm run qa`) : barre adaptée à la largeur, atome visible au premier écran du téléphone, menu complet, axe-core sur le menu ouvert, Échap, chaque outil en deux gestes, recherche de chaque outil, dans les trois configurations.
- Mesure : à 390 px, l'atome commence à 507 px (premier écran de 844 px) au lieu de plus de 840 px.

## Version stable 0.99.47 — vision en anglais et en arabe (publiée le 29 déc. 2026, publication automatique décidée par le fondateur)

- `VISION.en.md` et `VISION.ar.md` (arabe en `<div dir="rtl">`), traductions de `VISION.md` ; les trois se renvoient l'une à l'autre. Le lien du bas de page ouvre la version de la langue de l'application (`hreflang` assorti) ; libellés sans « (en français) ».
- Construction 220 (mêmes points de version que la 0.99.46). Arabe nouveau à relire par le fondateur.

## Version stable 0.99.46 — lien « Vision et feuille de route » (publiée le 29 déc. 2026 avec l'accord du fondateur)

- Nouveau lien en bas de page, à côté de « Confidentialité », vers `VISION.md` (document public validé par le fondateur le 29 déc. 2026). Libellé en français, anglais et arabe ; le texte de la vision est en français pour l'instant (`hreflang="fr"`). Le lien s'ouvre dans un nouvel onglet ; il demande une connexion.
- Construction 219 : `APP_VERSION`, `APP_SEMVER`, `package.json`, `CQV` d'`index.html`, cache `chemistry-quest-v219` et `?v=219` du service worker ; entrée du journal des nouveautés (fr/en/ar).
- Contrôles : 360 tests ; parcours H₂O 15/15 × 3 configurations ; sauvegardes 14/14 ; 85 écrans × 3 sans défaut d'accessibilité ni d'affichage ni erreur ; hors connexion 25/25 ; lien vérifié dans les trois langues (libellé, adresse, nouvel onglet, aucun débordement).

## Rangement du dépôt (29 déc. 2026, sans nouvelle version de l'application)

Les 56 anciens fichiers de code de la racine, inutilisés par le site, sont rangés dans `archives/racine-2026-12/`, sans suppression (voir `archives/LISEZ-MOI.md`). L'application ne change pas : la version reste 0.99.45 et le cache reste le n° 218. Les fichiers de marque restent à la racine.

## Version stable 0.99.45 — sauvegardes protégées et contrôles en navigateur (publiée le 29 déc. 2026)

Préparée par la session pilote à partir de la 0.99.44, publiée sur `main` le 29 déc. 2026 après l'accord explicite du fondateur.

- **Sauvegardes** : une sauvegarde abîmée, de version inconnue ou plus récente, ou en partie illisible, n'est plus remplacée sans copie. Une copie exacte est gardée (`cq:quarantaine:…`), un message prévient l'élève, et rien n'est écrit si la copie échoue. Sont protégés : le jeu, le carnet, les défis, les notes, les parcours et les révisions. Les missions inconnues d'une version sont conservées.
- **Hors connexion** : l'icône d'écran d'accueil pour iPhone (`apple-touch-180.png`) est de nouveau dans le cache. La 0.99.33 référençait par erreur `apple-touch-183.png`.
- **Accessibilité** : le réservoir « Océan (surface) » du cycle du carbone porte le même nom pour le lecteur d'écran qu'à l'écran.
- **Textes** : fin de mission, « Fiche « eau » dans l'atlas » au lieu de « Fiche de eau dans l'atlas » ; en anglais, « Atlas entry: water ».
- **Dépôt** : fichier `.gitignore` ; contrôles en navigateur dans `_source/qa/` ; `CHEMISTRY_QUEST_TEST_STRATEGY.md` et `CHEMISTRY_QUEST_DECISION_LOG.md`.

Vérifications du 29 déc. 2026 : 360 tests unitaires réussis ; parcours H₂O réussi (15 étapes, 3 configurations) ; 85 écrans par configuration sans règle d'accessibilité en défaut ; 25 fichiers sur 25 en cache et rechargement sans réseau réussi. Non vérifiés : vrais téléphones et réseau mobile réel.

Cache n° 218.

## Version stable 0.99.44 — dernières légendes à 320 px

- Dix dessins gênés sur très petit écran : légendes déplacées, cadre légèrement élargi ou phrase raccourcie. Aucun calcul, aucune valeur modifiés.
- **Résultat à 320 px**, français et arabe : 0 texte trop petit, 0 chevauchement. Les 167 missions du Jeu (`essai-textes-jeu.mjs`) et 59 actions lancées dans les laboratoires (`essai-textes-actions.mjs`), à 360 px en français : rien à corriger.
- Seul signalement restant : les particules animées de la désintégration, qui sortent du cadre exprès.
- Cache : `chemistry-quest-v217`.

## Version stable 0.99.43 — textes des dessins lisibles sur téléphone

- **Constat** (94 dessins différents, 131 écrans, 360 px de large) : 82 dessins avaient un texte sous 11 px, jusqu'à 3,6 px ; en arabe, une vingtaine avaient en plus des légendes coupées ou du mauvais côté.
- **Méthode** reprise de Physics Quest : `engines/svgtext.js` donne à chaque dessin son nombre d'unités par pixel (`--u`), la feuille de style en déduit une taille d'au moins 11 px. Un nouveau dessin en profite sans rien faire, si sa taille figure dans `TEXT_SIZES` (vérifié par test).
- Une vingtaine de dessins retouchés à la main : légendes déplacées, coupées en deux lignes ou cadre élargi. Aucun calcul, aucune valeur modifiés.
- Arabe : le placement se fait de gauche à droite, chaque texte garde son sens de lecture.
- **Résultat** : 0 texte trop petit et 0 chevauchement à 360 px (trois langues), 768 px (arabe) et 1280 px (anglais). À 320 px, quelques légendes se touchent encore.
- Non mesuré : les dessins qui n'apparaissent qu'après une action (missions du jeu, réactions en cours) ; ils suivent la même règle.
- Contrôle : `essai-textes.mjs`. Cache : `chemistry-quest-v216`.

## Version stable 0.99.42 — zones à toucher de toute l'application

- **Contrôle** : `essai-cibles.mjs` parcourt tous les onglets, les fenêtres du haut et une mission de chaque type, et relève chaque zone de moins de 24 × 24 px (WCAG 2.2, critère 2.5.8). Vraies tailles d'écran : 320 et 360 px.
- **Corrigé** : flèches des cases quantiques (12 à 17 px de large) : la case entière devient la zone à toucher (27 px au moins, même pour les 7 cases f) ; bases de l'ADN sur écran de moins de 350 px (8 paires par ligne au lieu de 10) ; titre « Ton hypothèse » (24 px de haut).
- **Restent signalés, sans correction** : les liaisons de l'éditeur de molécules, dont la zone tactile réelle est invisible et plus large que le trait mesuré ; les noyaux de la réaction en chaîne à 320 px (22 px, assez espacés).
- `essai-quantique.mjs` : toucher, clavier, uranium, trois langues.
- Cache : `chemistry-quest-v215`.

## Version stable 0.99.41 — tableau périodique lisible au doigt

- **Pourquoi** : à l'ouverture, une case mesurait 13,9 px sur un écran de 320 px et 17,4 px sur 390 px (minimum WCAG 2.2 : 24 px). Présentation validée par le fondateur le 29 décembre.
- **Ce qui change** : si la vue d'ensemble donne des cases de moins de 24 px, le tableau s'ouvre avec des cases de 30 px, centré sur l'élément choisi (`ptReadScale`, `engines/zoom.js`). Boutons « Vue d'ensemble » et « Grandes cases ». Tablette et ordinateur : inchangés.
- La page défile toujours quand on glisse vers le haut sur le tableau ; toucher une case visible ne déplace plus le tableau ; au clavier, la case active reste visible ; mini-carte sortie du tableau.
- **Audit du 22 décembre, deux autres points contrôlés** : constantes CODATA 2022 et textes du Jeu séparés par langue étaient déjà réalisés.
- Contrôle : `essai-tableau.mjs` (toucher, glisser, défilement, clavier, rotation, axe-core), trois langues, 320 à 390 px. À confirmer sur de vrais téléphones.
- Cache : `chemistry-quest-v214`.

## Version stable 0.99.40 — les données de toutes les missions du jeu

- **Pourquoi** : l'audit du 22 décembre relevait 67 missions sans ligne « Données » (campagnes 1 à 8). Accord du fondateur le 29 décembre.
- **Constat** : 10 des 67 affichaient déjà leurs données sous forme de tableau calculé (équation, masses molaires, potentiels). Les 57 autres en ont maintenant une.
- **Moteur** : `_source/engines/given.js` ; aucun nombre recopié : électrons de valence, mailles publiées, espèces de l'équation, produit ionique de l'eau sont lus dans les moteurs existants. La ligne ne donne jamais la réponse (test pour les missions de comptage et de voisins).
- `tests/given.test.mjs` : aucune des 167 missions ne peut plus être sans données, dans aucune langue. `essai-donnees.mjs` : les 167 missions ouvertes dans un navigateur, trois langues.
- Consignes et indices des campagnes 1 à 4 et 8 : formules isolées de gauche à droite en arabe, comme dans les campagnes suivantes.
- Textes arabes à faire relire. Cache : `chemistry-quest-v213`.

## Version stable 0.99.39 — laboratoire « Chromatographie »

- **Où** : Expérimenter → Chimie → Solutions et conditions → 🎨 Chromatographie. Quatre missions : préparer la plaque, le stylo du message, les couleurs d'une feuille, séparer deux pigments.
- **Moteur** : `_source/engines/chroma.js` (calcul pur). À tout instant de la montée, distance de la tache ÷ distance du solvant = Rf (test). Progression : clé `cq:chr`.
- **Rf mesurés, sur silice** : cyclohexane, propanone, éthoxyéthane (5:3:2), NCBE, université de Reading, tableau 3 ; hexane, propanone, trichlorométhane (3:1:1), Reiss 1994 cité par Science in School n° 47, tableau 1. Les xanthophylles y sont un intervalle, dessiné comme tel ; la phéophytine n'y figure pas, donc n'est pas dessinée.
- **Non mesuré, et dit à l'écran** : les colorants des stylos sont inventés pour l'exercice ; taches de 3 mm et trajet de 60 mm sont des choix du modèle.
- Passeport : exploit « Chromatographie » (1, puis 4 missions). Enseignant : hypothèse exigible sur la feuille. Dictionnaire : la fiche « Mélange » (0.5.1) renvoie vers les deux ateliers, texte inchangé.
- Rappel : le niveau « Exploration avancée » du dictionnaire est rédigé depuis la version 0.5.0 du paquet ; les notes plus anciennes de ce guide qui le disent « à rédiger » sont dépassées.
- Textes arabes à faire relire. Cache : `chemistry-quest-v212`.

## Version stable 0.99.38 — laboratoire « Séparer un mélange »

- **Pourquoi** : aucun atelier ne traitait la séparation des mélanges (filtration, décantation, distillation), notion de base du collège.
- **Où** : Expérimenter → Chimie → Solutions et conditions → 🔻 Séparer un mélange. Six missions : sel et sable, eau et huile, eau salée, fer + sable + sel, eau boueuse, tout séparer.
- **Moteur** : `_source/engines/separation.js` (calcul pur). Chaque opération agit par une seule propriété ; les masses sont conservées corps par corps (test sur 1 200 suites d'opérations tirées au hasard) ; une opération inutile est refusée avec sa raison. Progression : clé `cq:sep`, comprise dans la sauvegarde « Mon laboratoire ».
- **Sources** : solubilité de NaCl et densités (CRC Handbook) ; sable de 63 µm à 2 mm, argile sous 2 µm (ISO 14688-1) ; rétention de 11 µm du papier Whatman n° 1 (fabricant) ; huile d'arachide 0,914 à 0,917 (règlement canadien B.09.007). Les masses de départ sont des choix pédagogiques.
- **Limites déclarées à l'écran** : modèle idéal, sans perte ni colmatage ; résidu rincé et séché. Pas de chromatographie, ni de mélange eau-éthanol (il faudrait des données d'équilibre liquide-vapeur sourcées).
- Passeport : nouvel exploit « Séparer un mélange » (1, 3, puis les 6 mélanges). Réglage de l'enseignant : hypothèse exigible avant l'opération clé de chaque mission.
- Textes arabes à faire relire, comme les précédents.
- Cache : `chemistry-quest-v211`.

## Version stable 0.99.37 (29 décembre 2026)

Deux acquis de Mathematics Quest repris ici, à la demande de Kotchami Ogougbe (mettre les trois produits au même niveau) :

- **Défi pour un ami** (Construire → Molécules) : la molécule construite devient une énigme. De un à trois indices (formule, nom, groupes, cycles, liaisons multiples, masse molaire), tous calculés par le moteur moléculaire. Lien `?mdefi=…` ou QR code. Toute molécule valide qui vérifie les indices est acceptée. Aucun texte libre, aucun nom, aucun serveur ; ne compte ni dans le jeu ni dans le passeport. Moteur pur `engines/defi.js`.
- **Détour dans le Jeu** : après trois vérifications sans réussir, le jeu propose la mission qui prépare celle-ci (la plus fragile d'abord). L'élève peut refuser : sept jours de silence pour cette mission. Moteur `learnDetour` ; la table des appuis entre campagnes (`GAME_NEEDS`) reste à relire par un enseignant.

Cache numéro 210. Retour en arrière : annuler le commit « Version stable 0.99.37 ».

## Version stable 0.99.36 (28 décembre 2026)

MTN MoMo (Bénin, +229 01 62 06 66 38, titulaire Kotchami M.F. Ogougbe) s'ajoute aux moyens de soutien, à la demande de Kotchami Ogougbe. Aucun changement scientifique. Contrôle automatique des adresses et des numéros : `_source/tests/contact.test.mjs`. Cache numéro 209. Retour en arrière : annuler le commit « Version stable 0.99.36 ».

## Version stable 0.99.35 (28 décembre 2026)

Adresse de contact remplacée dans l'application et la page de confidentialité, à la demande de Kotchami Ogougbe : `contact@kotchami.com` n'est pas encore configurée. À remettre quand elle recevra les messages. Cache numéro 208. Retour en arrière : annuler le commit « Version stable 0.99.35 ».

## Version stable 0.99.34 (28 décembre 2026)

**En résumé** : révisions espacées. Les questions de parcours déjà rencontrées reviennent après 1, 3, 7, 16, 35 puis 90 jours ; dans le Jeu, jusqu'à trois missions réussies depuis un moment sont proposées « À refaire de mémoire ». Même méthode que Mathematics Quest et Physics Quest. XP, trophées et joyaux inchangés, aucune série de jours.

- Moteur : `_source/engines/learn.js`, calcul pur, neuf tests dans `_source/tests/learn.test.mjs`.
- Données : `cq:learn`, sur l'appareil, incluses dans la sauvegarde de l'application.
- Déposée sur `main` avec l'autorisation de Kotchami Ogougbe du 28 décembre 2026. Cache numéro 207.

**Retour en arrière, si besoin** : annuler le commit « Version stable 0.99.34 », ou remettre le contenu du commit `f3e6e5c` (0.99.33). Les révisions gardées sur les appareils seront seulement ignorées.

**Essais encore à faire** : vrais téléphones, élèves, relecture des textes arabes ajoutés.

## Version stable 0.99.33 (22 décembre 2026)

Elle rassemble les 5 versions de test 0.99.33-dev.1 à dev.5. Le détail est dans les sections « dev » plus bas ; chaque exigence a sa ligne dans strategie/REGISTRE-EXIGENCES.md (GM-G2, GM-P16, GM-L17, GM-AR-PAR, QA-FLOWS-1, AUD-22-1 à AUD-22-5).

**En résumé** : Chemistry Quest Game passe à 17 campagnes et 167 missions — géométrie des molécules, tableau périodique, la lumière et l'atome. Toutes les remarques de l'audit complet du 22 décembre sont traitées : nom accessible de la barre de progression, pluriel arabe (30 compteurs), constantes CODATA 2022 (valeurs affichées inchangées), cases du tableau agrandies par « + » (25,5 à 27,9 px sur téléphone) et aide mise à jour, accessibilité des laboratoires (noms des boutons, clavier, contraste). Les outils de test ouvrent maintenant réellement les fiches d'élément, et une analyse axe-core (57 écrans, 5 configurations, 0 règle en défaut) fait partie de la batterie.

**Mettre en ligne** (dépôt `Chemistry-Quest`, adresse https://chimie.kotchami.com/) — deux façons :

- **Avec le petit zip** `chemistry-quest-0.99.33-fichiers-a-remplacer.zip` (les fichiers modifiés ou nouveaux depuis la 0.99.32 : un seul envoi par le site de GitHub). Décompresser, puis glisser le **contenu** du dossier dans le dépôt en gardant l'arborescence (`_source/…` et `strategie/…` compris). Aucun fichier n'est à supprimer.
- **Avec le zip complet** `chemistry-quest-app-0.99.33.zip` : remplacer tout le contenu du dépôt, en deux envois (d'abord les polices `font-….woff2`, puis le reste), en gardant le fichier `CNAME`.

Puis : attendre 1 à 3 minutes, ouvrir https://chimie.kotchami.com/ ; le bas de l'écran ne doit **pas** afficher de bandeau rose « DEV » ; « Nouveautés » montre la 0.99.33. Sur un téléphone où l'application est installée, la nouvelle version s'annonce au prochain lancement (cache numéro 206) ; sinon fermer complètement l'application et la rouvrir.

**Retour en arrière, si besoin** : remettre dans le dépôt le contenu de `chemistry-quest-app-0.99.32.zip` (étiquette v0.99.32 de l'historique local).

**Essais encore à faire** (signalés franchement) : essais sur de vrais téléphones, en particulier le zoom « + » du tableau, le clavier sur les schémas et les textes arabes des trois nouvelles campagnes ; tout a été contrôlé automatiquement de 360 à 1280 px, en trois langues et deux thèmes, dans un navigateur de bureau, pas sur des appareils réels. Version réellement en ligne avant cette mise à jour : à confirmer (0.99.31 ou 0.99.32). Migration des 231 missions des prototypes : en attente des fichiers.

## Version stable 0.99.32 (21 décembre 2026)

Elle rassemble les 7 versions de test 0.99.32-dev.1 à dev.7. Le détail est dans les sections « dev » plus bas ; chaque exigence a sa ligne dans strategie/REGISTRE-EXIGENCES.md (M5-P015b, M5-EVO, GM-K1, GM-T1, GM-E1, GM-AT1, DATA-C14).

**En résumé** : Chemistry Quest Game passe à 14 campagnes et 137 missions — cinétique, thermochimie, équilibres chimiques, l'atome et son noyau ; bouton « ± » pour les réponses négatives ; hypothèse rendue obligatoire par l'enseignant pour une séance ; signalement d'erreur en contexte dans toutes les missions et tous les laboratoires ; demi-vie du carbone 14 alignée sur 5 700 ans ; affichage arabe des formules, de Δ, ½, α, β et des exposants corrigé. Les données des laboratoires Thermodynamique et Équilibres, les abondances isotopiques et les énergies de liaison ont maintenant une source unique partagée avec le jeu (valeurs inchangées, vérifiées par des tests).

**Mettre en ligne** (dépôt `Chemistry-Quest`, adresse https://chimie.kotchami.com/) — deux façons :

- **Avec le petit zip** `chemistry-quest-0.99.32-fichiers-a-remplacer.zip` (les fichiers modifiés ou nouveaux depuis la 0.99.31 : un seul envoi par le site de GitHub). Décompresser, puis glisser le **contenu** du dossier dans le dépôt en gardant l'arborescence (`_source/…` compris). Aucun fichier n'est à supprimer.
- **Avec le zip complet** `chemistry-quest-app-0.99.32.zip` : remplacer tout le contenu du dépôt, en deux envois (d'abord les polices `font-….woff2`, puis le reste), en gardant le fichier `CNAME`.

Puis : attendre 1 à 3 minutes, ouvrir https://chimie.kotchami.com/ ; le bas de l'écran ne doit **pas** afficher de bandeau rose « DEV » ; « Nouveautés » montre la 0.99.32. Sur un téléphone où l'application est installée, la nouvelle version s'annonce au prochain lancement (cache numéro 200) ; sinon fermer complètement l'application et la rouvrir.

**Retour en arrière, si besoin** : remettre dans le dépôt le contenu de `chemistry-quest-app-0.99.31.zip` (étiquette v0.99.31 de l'historique local).

**Essais encore à faire** (signalés franchement) : essais sur de vrais téléphones, en particulier le bouton « ± » et les textes arabes des nouvelles campagnes ; tout a été contrôlé automatiquement de 360 à 1280 px, en trois langues et deux thèmes, dans un navigateur de bureau, pas sur des appareils réels. Le test d'exploration automatique (`flows.js`) ne fait pas ce que son nom laisse croire : ses passes « fiche » n'ouvrent pas de fiche (le paramètre `&el=` n'en ouvre pas) et son nombre d'états varie avec le minutage ; à corriger dans l'outil de test. Migration des 231 missions des prototypes : en attente des fichiers.

## Version stable 0.99.31 (21 décembre 2026)

Elle rassemble les 20 versions de test 0.99.31-dev.1 à dev.20 (Update 003 à Master Update 005, Chemistry Quest Game Mission 001, GRAND MASTER 001). Le détail est dans les sections « dev » plus bas ; chaque exigence a sa ligne dans strategie/REGISTRE-EXIGENCES.md.

**En résumé** : Chemistry Quest Game (🎮) — dix campagnes et 97 missions vérifiées par le calcul, erreurs fréquentes expliquées, niveaux et trophées, carte repliable ; bibliothèque de cristaux 3D (dix structures publiées) ; Atlas des 141 substances ; Explorer la matière (grain de sel, cristal de NaCl en 3D, états de l'hydrogène, fusion corrigée, hypothèse facultative) ; son (profils, couches musicales) ; accessibilité (éditeur au clavier, cibles d'au moins 24 px, formules arabes d'un seul tenant).

**Mettre en ligne** (dépôt `Chemistry-Quest`, adresse https://chimie.kotchami.com/) — deux façons :

- **Avec le petit zip** `chemistry-quest-0.99.31-fichiers-a-remplacer.zip` (les 49 fichiers modifiés ou nouveaux depuis la 0.99.30 : un seul envoi par le site de GitHub). Décompresser, puis glisser le **contenu** du dossier dans le dépôt en gardant l'arborescence (`_source/…` compris). Aucun fichier n'est à supprimer.
- **Avec le zip complet** `chemistry-quest-app-0.99.31.zip` : remplacer tout le contenu du dépôt, en deux envois (d'abord les polices `font-….woff2`, puis le reste), en gardant le fichier `CNAME`.

Puis : attendre 1 à 3 minutes, ouvrir https://chimie.kotchami.com/ ; le bas de l'écran ne doit **pas** afficher de bandeau rose « DEV » ; « Nouveautés » montre la 0.99.31. Sur un téléphone où l'application est installée, la nouvelle version s'annonce au prochain lancement (cache numéro 192) ; sinon fermer complètement l'application et la rouvrir.

**Retour en arrière, si besoin** : remettre dans le dépôt le contenu de `chemistry-quest-app-0.99.30.zip` (étiquette v0.99.30 de l'historique local).

**Essais encore à faire** (signalés franchement) : essais sur de vrais téléphones (les dix campagnes du jeu, la vue 3D des cristaux, le son, les textes arabes) ; la mise en page et le jeu ont été contrôlés automatiquement de 360 à 1280 px, en trois langues et deux thèmes, dans un navigateur de bureau, pas sur des appareils réels. Migration des 231 missions des prototypes : en attente des fichiers.

## Version stable 0.99.30 (15 décembre 2026)

Elle rassemble les 5 versions de test 0.99.30-dev.1 à dev.5 (suite de Consolidation 003). Le détail est dans les sections « dev » plus bas ; chaque exigence a sa ligne dans strategie/REGISTRE-EXIGENCES.md.

**En résumé** : missions (🧭) — cinq missions faites de vraies actions scientifiques, suivies dans le Passeport, une gemme par mission, défi du jour facultatif, rien de minuté ni de classement, selon le réglage des récompenses du profil ; dictionnaire complet — les 60 notions rédigées aux six niveaux (Découverte, Collège, Lycée, Université, Enseignant, Exploration avancée) en français, anglais et arabe, fiches en version 0.5.0 ; corrections (parenthèses des formules en arabe, étapes du voyage historique coupées, étape de mission « dictionnaire » qui ne se validait pas).

**Mettre en ligne** (dépôt `Chemistry-Quest`, adresse https://chimie.kotchami.com/) — deux façons :

- **Avec le petit zip** `chemistry-quest-0.99.30-fichiers-a-remplacer.zip` (les 17 fichiers modifiés depuis la 0.99.29 : un seul envoi par le site de GitHub). Décompresser, puis glisser le **contenu** du dossier dans le dépôt en gardant l'arborescence (`_source/…` compris). Aucun fichier n'est à supprimer.
- **Avec le zip complet** `chemistry-quest-app-0.99.30.zip` : remplacer tout le contenu du dépôt, en deux envois (d'abord les polices `font-….woff2`, puis le reste), en gardant le fichier `CNAME`.

Puis : attendre 1 à 3 minutes, ouvrir https://chimie.kotchami.com/ ; le bas de l'écran ne doit **pas** afficher de bandeau rose « DEV » ; « Nouveautés » montre la 0.99.30. Sur un téléphone où l'application est installée, la nouvelle version s'annonce au prochain lancement (cache numéro 171) ; sinon fermer complètement l'application et la rouvrir.

**Retour en arrière, si besoin** : remettre dans le dépôt le contenu de `chemistry-quest-app-0.99.29.zip` (étiquette v0.99.29 de l'historique local).

**Essais encore à faire** (signalés franchement) : essais sur de vrais téléphones (missions et messages, dictionnaire aux six niveaux, en particulier les formules en arabe) ; la mise en page a été contrôlée automatiquement de 360 à 1280 px, dans les trois langues et les deux thèmes, mais pas sur appareils réels. Les textes des niveaux Université et Exploration avancée ont été rédigés par une IA à partir de faits publiés ; leur statut reste « vérification automatisée », pas « relu par un spécialiste ».

## Version stable 0.99.29 (15 décembre 2026)

Elle rassemble les 12 versions de test 0.99.29-dev.1 à dev.12 (Master Update 001, Universal Experience 002, Universal Interactive Experience 001, Consolidation 003). Le détail est dans les sections « dev » plus bas, et chaque exigence a sa ligne dans strategie/REGISTRE-EXIGENCES.md.

**En résumé** : recherche universelle (éléments, ions, molécules, ateliers, notions, 173 pays, « élément + pays ») ; carte du monde avec zoom indépendant, capitales et villes ; dictionnaire de 60 notions (Découverte et Lycée) ; constructeur à plusieurs espèces avec points d'attache et vérification à plusieurs niveaux ; 20 acides aminés, oses, bases et nucléotides ; liaisons peptidique, ester, glycosidique et phosphodiester ; profils d'expérience et récompenses désactivables ; corrections (isomères confondus, recherche arabe sans article, carte en thème clair, noms coupés du voyage dans l'atome).

**Mettre en ligne** (dépôt `Chemistry-Quest`, adresse https://chimie.kotchami.com/) — deux façons :

- **Avec le petit zip** `chemistry-quest-0.99.29-fichiers-a-remplacer.zip` (fichiers modifiés depuis la 0.99.28, moins de 100 : un seul envoi par le site de GitHub). Décompresser, puis glisser le **contenu** du dossier dans le dépôt en gardant l'arborescence (`_source/…` compris). Aucun fichier n'est à supprimer.
- **Avec le zip complet** `chemistry-quest-app-0.99.29.zip` : remplacer tout le contenu du dépôt, en deux envois (d'abord les polices `font-….woff2`, puis le reste), en gardant le fichier `CNAME`.

Puis : attendre 1 à 3 minutes, ouvrir https://chimie.kotchami.com/ ; le bas de l'écran ne doit **pas** afficher de bandeau rose « DEV » ; « Nouveautés » montre la 0.99.29. Sur un téléphone où l'application est installée, la nouvelle version s'annonce au prochain lancement (cache numéro 165) ; sinon fermer complètement l'application et la rouvrir.

**Retour en arrière, si besoin** : remettre dans le dépôt le contenu de `chemistry-quest-app-0.99.28.zip` (branche `stable` de l'historique local avant la 0.99.29, étiquette v0.99.28).

**Essais encore à faire** (signalés franchement) : essais sur de vrais téléphones des nouveautés (pincer pour zoomer la carte, constructeur à plusieurs espèces, dictionnaire, profils) ; la mise en page a été contrôlée automatiquement de 360 à 1280 px dans les trois langues et les deux thèmes, mais pas sur appareils réels.

## Version stable 0.99.28 (9 décembre 2026)

Elle rassemble les 25 versions de test 0.99.28-dev.1 à dev.25. Le détail de chaque étape est dans les sections « dev » ci-dessous.

**En résumé** : explorateur du tableau périodique (nouvelles propriétés, tendances, comparateur, diagrammes de phases, voyage historique, laboratoire de Mendeleïev, origine et confiance de chaque valeur) ; scène atomique (couches à afficher ou masquer, fiches des particules, palettes accessibles, deux modèles côte à côte) ; Bohr et spectres (raies du NIST, émission et absorption, He⁺ et Li²⁺, sauts de l'électron) ; voyage du grain de sel aux quarks ; barre « Ajouter cet écran » du studio enseignant ; Passeport scientifique (exploits gardés sur l'appareil).

**Mettre en ligne** (dépôt `Chemistry-Quest`, adresse https://chimie.kotchami.com/) :

1. Ouvrir `chemistry-quest-app-0.99.28.zip` : il contient un dossier `chemistry-quest/`.
2. Sur GitHub, dans le dépôt `Chemistry-Quest`, remplacer **tout le contenu** par celui de ce dossier (le contenu, pas le dossier lui-même). Garder le fichier `CNAME` : sans lui, l'adresse chimie.kotchami.com ne fonctionne plus.
3. Attendre 1 à 3 minutes que GitHub Pages republie, puis ouvrir https://chimie.kotchami.com/. Le bas de l'écran ne doit **pas** afficher de bandeau rose « DEV » ; la version 0.99.28 apparaît dans « Nouveautés ».
4. Sur un téléphone où l'application est déjà installée, la nouvelle version s'annonce au prochain lancement (numéro de cache 152). Si elle ne s'annonce pas, fermer complètement l'application et la rouvrir.

**Retour en arrière, si besoin** : remettre dans le dépôt le contenu du zip 0.99.27 (branche `stable` de l'historique local, version 426f90b).

**Essais encore à faire** (signalés franchement, la publication a été décidée avant eux) : essais sur de vrais téléphones des nouveautés dev.9 à dev.25 (impression du carnet, bandeau des exploits, zoom continu), relecture des textes arabes ajoutés, essai des palettes pour daltoniens avec des élèves.

## Nouveautés de la version 0.99.28-dev.25 — Exploits, étape 3 : le passeport dans le carnet à imprimer (fin de la phase Exploits)

- Le **carnet à imprimer** (Mon laboratoire → 🖨 Carnet à imprimer) a une nouvelle section **« Passeport scientifique : paliers atteints »**, juste après le résumé.
  - Elle ne montre que les exploits dont au moins un palier est atteint, avec les paliers (atteints en surbrillance) et ce que l'élève a fait (« 1 activité guidée réussie sur 8… »).
  - Le calcul est exactement celui du passeport, à partir des mêmes données de l'appareil.
  - Une note rappelle que ce n'est pas un diplôme, et suggère à l'enseignant de faire refaire une activité devant lui pour s'en assurer.
  - Disposition sur deux colonnes pour rester compact. Avec des données d'essai, le carnet tient sur 2 pages A4, en français, en anglais et en arabe.
- **Sauvegarde** : vérifié que les repères des exploits (`cq:ex`) et les paliers déjà vus (`cq:ex:seen`) partent dans le fichier « Mon laboratoire » et reviennent à l'import.
- Texte de « Voyage jusqu'aux quarks » simplifié (plus de « 1 sur 1 »).
- Nouvel outil `audit/cnaudit.js` : HTML réellement envoyé à l'impression, nombre d'exploits imprimés, note présente, aucun débordement, nombre de pages A4 (PDF de Chromium), puis aller-retour de la sauvegarde, dans les 3 langues.
- **À noter** : le rendu à l'impression dépend du navigateur de l'élève. Il faut l'essayer sur un vrai téléphone (impression ou « Enregistrer en PDF »).
- **Phase Exploits terminée** (dev.23 à dev.25). Elle attend vos essais et votre validation avant toute publication.

## Nouveautés de la version 0.99.28-dev.24 — Exploits, étape 2 : repères des ateliers récents et message discret

- **3 nouveaux exploits**, ce qui en fait 12, avec une nouvelle famille « Lumière et spectres » :
  - **Raies visibles de l'hydrogène** (compréhension) : retrouver, en faisant redescendre l'électron dans le modèle de Bohr, les sauts qui donnent une lumière visible. Avec les niveaux 1 à 5 proposés, ce sont 3→2, 4→2 et 5→2 (656, 486 et 434 nm). La liste est calculée par l'application avec le même critère que l'atelier (380 à 750 nm), pas écrite à la main. Paliers : 1, puis 3.
  - **Ions à un seul électron** (compréhension) : faire sauter l'électron d'un ion qui n'en a plus qu'un (He⁺, Li²⁺…). L'atelier des sauts n'apparaît que dans ce cas : l'élève a donc dû retirer les autres électrons. Paliers : 1, puis 3 ions différents.
  - **Voyage jusqu'aux quarks** (exploration, signalée comme telle) : atteindre les quarks dans le voyage de l'infiniment petit, par étapes ou par le zoom continu.
- Le texte de « Explorateur du tableau » dit maintenant qu'il s'agit d'un exploit d'exploration. Il y en a deux sur 12 ; les dix autres attestent une compréhension.
- **Repères gardés sur l'appareil** (clé `cq:ex`) : sauts visibles de l'hydrogène réalisés, ions à un électron essayés, voyage achevé. Rien d'autre n'est enregistré, et rien n'est envoyé. Ces repères sont inclus dans la sauvegarde « Mon laboratoire ».
- **Message discret** quand un palier est atteint : un petit bandeau en haut de l'écran pendant environ 3 secondes, avec un bouton « Voir » qui ouvre le passeport. Le son « grande étape » ne joue que si les effets sonores sont activés.
  - Aucun message pour ce qui était déjà acquis avant cette version : seuls les **nouveaux** paliers en déclenchent un (paliers déjà vus gardés sur l'appareil, clé `cq:ex:seen`).
  - Pas de message pendant la lecture d'une séquence ni en affichage classe.
  - **Désactivable** : case « Afficher un petit message quand un palier est atteint », dans le passeport.
- Technique : le module Labo, chargé à la demande, transmet au cœur la liste de ses activités une fois chargé. Avant, les exploits qui en dépendent attendent, sans faux message.
- Tests : `tests/exploits.test.mjs` couvre les nouveaux repères, les exploits « en attente » et la règle des messages. `audit/exaudit.js` vérifie le parcours complet : pas de message pour l'acquis, message au 10e élément après rechargement, « Voir », saut 3→2 enregistré avec son message, option désactivée respectée.
- **Prochaine étape du plan (dev.25)** : les exploits dans le carnet à imprimer.
- **À relire** : les nouveaux textes arabes.

## Nouveautés de la version 0.99.28-dev.23 — Exploits, étape 1 : Passeport scientifique (plan validé le 9 décembre)

- Nouveau bouton **🏅 Passeport** dans la barre d'actions, à côté de « Mon laboratoire ». Il ouvre le **Passeport scientifique** : 9 exploits en 4 familles (Explorer ; Comprendre l'atome et le tableau ; Construire ; Relier les notions).
- **Choix validés** : un exploit récompense surtout la compréhension (activités guidées réussies, défis résolus, prédictions justes du premier coup, parcours terminés). L'exploration seule ne compte que pour un exploit (« Explorateur du tableau »). Les paliers sont simples (par exemple 10 → 30 → 118 éléments), sans bronze, argent ni or.
- **Calcul rétroactif** : les exploits sont calculés à partir des données déjà gardées sur l'appareil (éléments explorés, activités du Labo, défis moléculaires, carnet, records des défis du grand écran, réponses des parcours). Aucune nouvelle donnée n'est collectée. Un élève qui a déjà travaillé retrouve tout de suite ses paliers.
- Chaque exploit indique ce que l'élève a fait, ce que cela atteste, le prochain palier, et un bouton « Continuer » qui mène au bon atelier.
- **Ce qui n'y est pas, volontairement** : pas de série de jours, pas de classement entre élèves, pas de points à accumuler.
- **Honnêteté** : le passeport rappelle qu'il reste sur l'appareil, qu'il n'est pas un diplôme et que les données d'un appareil peuvent être modifiées. Il est protégé par la sauvegarde « Mon laboratoire » (💾), comme le reste.
- Nouveau moteur `engines/exploits.js` (calcul pur), testé dans `tests/exploits.test.mjs` : appareil vide, données réelles, données abîmées, paliers impossibles retirés, détection des nouveaux paliers.
- Nouvel outil `audit/exaudit.js` : appareil vide (aucun palier), données existantes (6 paliers attendus), bouton « Continuer », dans les 3 langues et les 2 thèmes.
- **Prochaines étapes du plan** : dev.24, des repères discrets pour les phases récentes (sauts d'électron, raies identifiées, voyage jusqu'aux quarks) et un message discret, désactivable, quand un palier est atteint ; dev.25, les exploits dans le carnet à imprimer.
- **À relire** : les textes arabes du passeport.

## Nouveautés de la version 0.99.28-dev.22 — Studio enseignant : barre « Ajouter cet écran » (validée le 9 décembre)

- Quand on ferme le Studio enseignant, une **barre de préparation** reste en bas de l'écran : « 🎬 Préparation · nom de la séquence · nombre d'écrans ». Elle propose trois boutons :
  - **＋ Ajouter cet écran** : ajoute l'écran affiché à la séquence, sans rouvrir le studio. Un court message confirme l'ajout. Si l'écran est déjà le dernier de la séquence, il n'est pas ajouté une seconde fois, et le message le dit.
  - **Ouvrir le studio** : pour relire, réordonner, écrire les consignes ou lancer.
  - **✕** : masque la barre. Elle revient la prochaine fois qu'on ferme le studio.
- La barre suit la séquence affichée dans le studio au moment de la fermeture. Elle reste après un rechargement de la page (choix gardé sur l'appareil). Elle se cache pendant que le studio est ouvert et pendant la lecture d'une séquence.
- Une séquence encore vide est maintenant enregistrée à la fermeture du studio. Avant, elle n'était enregistrée qu'à la première modification.
- La consigne de la séquence vide explique cette nouvelle façon de faire.
- **Petits écrans** : la barre de préparation et la barre de lecture passent sur deux lignes. Le nom de l'écran en cours n'est plus coupé (défaut ancien de la barre de lecture à 360 px).
- Accord grammatical : « 1 écran » au singulier (français, anglais).
- Le bas de page laisse de la place sous la barre, pour ne rien cacher.
- L'outil `audit/staudit.js` couvre maintenant tout le parcours : séquence vide, fermeture, ajouts sur deux écrans, doublon refusé, rechargement, retour au studio, lecture, masquage.

## Nouveautés de la version 0.99.28-dev.21 — correction : Studio enseignant (version de test)

- **Problème signalé le 8 décembre** : dans le Studio enseignant, « Lancer » ne faisait rien. Cause : la séquence ne contenait encore aucun écran, et le bouton était bien désactivé, mais **il gardait son aspect actif** (aucun style pour l'état désactivé). Rien n'indiquait non plus quoi faire. Le lancement lui-même fonctionne dès qu'un écran est ajouté (vérifié sur la version stable 0.99.27 et sur la version de test).
- **Correction** :
  - un bouton désactivé apparaît maintenant grisé, dans tout le site ;
  - quand la séquence est vide, une consigne explique la marche à suivre : fermer le studio, aller sur l'écran voulu, rouvrir le studio 🎬, toucher « Ajouter l'écran actuel », et recommencer pour chaque écran. Elle disparaît dès le premier écran ajouté.
- Nouvel outil `audit/staudit.js` : séquence vide (bouton grisé et consigne), ajout d'un écran, lancement, dans les 3 langues.
- **À noter** : la version publiée (0.99.27) a le même défaut d'affichage. La correction l'atteindra avec la prochaine publication validée.

## Nouveautés de la version 0.99.28-dev.20 — « Atomic Journey, étape 3 : zoom continu par puissances de dix » (version de test)

- Labo → Échelles : deux vues, **Étapes** (le voyage existant) et **Zoom continu**.
- **Zoom continu** :
  - un curseur fait passer la largeur de l'image de **1 m à 10⁻¹⁸ m** ;
  - des boutons reculent ou zooment de ×10 ;
  - un « voyage automatique » va jusqu'au bout. Il est absent si l'appareil demande de réduire les animations ; le curseur reste.
  - Une barre d'échelle indique un dixième de la largeur de l'image.
- On suit le **grain de sel** (choix validé) : grain, maille du cristal, ion Cl⁻, noyau de chlore 35, proton, quark.
  - Sur la face de la maille, les ions sont dessinés à l'échelle (Cl⁻ 181 pm, Na⁺ 102 pm, rayons ioniques de Shannon, Acta Cryst. A32, 1976, coordinence 6 ; arête 564 pm), et l'ion suivi est celui du centre. Contrôle : 2 × (102 + 181) = 566 pm, cohérent avec l'arête mesurée de 564 pm.
  - Le repère qui remplit le mieux l'image est décrit sous le dessin.
- **Objets de comparaison**, en pointillés jaunes, avec la mention « pas dans le grain de sel » : épaisseur d'un cheveu, globule rouge, bactérie, longueur d'onde visible, virus, ADN, molécule d'eau.
- Chaque taille porte son **statut** : mesuré, estimé (formule), ordre de grandeur (taille variable), limite ou longueur définie. Les tailles variables sont données en fourchette (cheveu 50 à 100 µm, virus 20 à 300 nm…).
- Au bout du voyage, l'écran dit qu'aucune mesure ne permet aujourd'hui de savoir s'il existe une structure plus petite que 10⁻¹⁸ m. Le point qui représente le quark n'est pas sa taille, et c'est écrit.
- **Sources** (volet « Sources ») :
  - BioNumbers ID 108239 (globule rouge, 7,7 µm) ;
  - Wikipédia « Ordres de grandeur de longueur » (cheveu, virus) ;
  - Futura Sciences (E. coli, 1 à 2 µm) ;
  - Kartable (ADN 2 à 3 nm, eau 0,3 nm) ;
  - OpenStax (r₀ = 1,2 fm) ;
  - valeurs déjà sourcées du voyage par étapes.
  - Sources secondaires (Kartable, Futura Sciences) : à remplacer par des sources primaires si vous le souhaitez.
- **Module réutilisable** `engines/zoom.js`, indépendant de l'affichage et de Chemistry Quest : il ne connaît que des longueurs en mètres et des repères (taille, fourchette, statut, source). Il peut servir à Physics Quest, Mathematics Quest, Infinitia…
- 4 tests ajoutés (114 au total). Nouvel outil `audit/zmaudit.js` : 19 décades, repère suivi attendu à 6 échelles, limite à 10⁻¹⁸ m, boutons, voyage automatique jusqu'au bout.
- **La phase Atomic Journey est terminée** (étapes 1 à 3).

## Nouveautés de la version 0.99.28-dev.19 — « Atomic Journey, étape 2 : le voyage part de l'élément affiché » (version de test)

- Sous l'atome, un lien **🔭 Voyager à l'intérieur de cet atome** ouvre le voyage des Échelles en partant de l'élément, de l'isotope ou de l'ion affiché. Dans le Labo, un choix « Départ du voyage » permet aussi de passer du grain de sel à l'atome affiché.
- Les étapes sont l'atome, son noyau, un nucléon (proton ou neutron) et les quarks.
  - Pour l'hydrogène 1, l'étape du noyau est sautée : son noyau est un seul proton, et c'est écrit.
- **Tailles et leur statut** :
  - **Atome** : diamètre = 2 × rayon de van der Waals de la fiche (PubChem), marqué « Observé (mesures) ». L'écran rappelle qu'un atome n'a pas de bord net. Pour un ion, il précise que la taille donnée est celle de l'atome neutre.
  - Sans rayon dans nos données (Z ≥ 100), aucune taille n'est affichée et c'est écrit.
  - **Noyau** : rayon R ≈ 1,2 × A^(1/3) fm, marqué « **Estimation (formule)** ». L'écran précise que c'est une moyenne et que les rayons mesurés s'en écartent. Sources : OpenStax, College Physics, ch. 31 (r₀ = 1,2 fm) ; G. Royer, arXiv:0804.1873 (ajustement sur les rayons mesurés et écarts entre noyaux).
  - Le dessin du noyau montre le vrai nombre de protons et de neutrons de l'isotope (par exemple 56 pour le fer 56).
  - Les rapports qui reposent sur une estimation sont arrondis à deux chiffres (« environ 42 000 fois »), pour ne pas laisser croire à une précision qui n'existe pas.
  - **Nucléon et quarks** : les étapes et les textes déjà vérifiés.
- Le voyage du grain de sel reste inchangé.
- 3 tests ajoutés (110 au total). L'outil `audit/dzaudit.js` couvre maintenant le voyage depuis le fer 56, l'hydrogène 1, l'oganesson (sans rayon) et l'ion Na⁺ : nombre d'étapes, nom du noyau, nombre de nucléons dessinés et retour au grain de sel.

## Nouveautés de la version 0.99.28-dev.18 — « Atomic Journey, étape 1 : de la particule à sa structure interne » (version de test)

- **Depuis l'atome** : la fiche d'un proton ou d'un neutron (toucher une particule ou bouton « Fiche d'une particule ») a un bouton **🔬 Voir sa structure interne**. Il ouvre le Labo « Échelles » directement au niveau des quarks, avec le bon nucléon : proton uud ou neutron udd. Une phrase rappelle d'où l'on vient.
- La fiche de l'électron a un bouton **⚛ Le modèle standard des particules**. Il ouvre la même page sur le tableau du modèle standard, avec la mention : « L'électron est une particule élémentaire : on ne lui connaît aucune structure interne. » Rien n'est inventé à l'intérieur de l'électron, conformément au cahier des charges.
- **Le neutron entre dans le voyage** : aux niveaux 5 (nucléon) et 6 (quarks), on choisit « Proton (uud) » ou « Neutron (udd) ». Le dessin change de quarks.
  - La somme des charges est affichée : +2/3 + 2/3 − 1/3 = +1 pour le proton ; +2/3 − 1/3 − 1/3 = 0 pour le neutron.
  - Le texte du neutron reprend des valeurs déjà sourcées dans l'application : masses 939,6 et 938,3 MeV/c² (CODATA 2022). Sa taille est dite « comparable à celle du proton », sans chiffre non vérifié.
- Le voyage ouvert seul commence toujours au grain de sel (vérifié).
- **Défaut existant corrigé** : sur grand écran (plus de 1000 px), les 13 onglets du Labo tenaient sur une seule ligne et un mot dépassait de son bouton (« Investigations », en anglais). Ils passent maintenant à la ligne.
- Nouvel outil `audit/dzaudit.js` : arrivée au bon niveau et au bon nucléon, quarks dessinés (u, u, d ou u, d, d), modèle standard visible à l'écran, voyage seul.

## Nouveautés de la version 0.99.28-dev.17 — « Bohr et spectres, étape 4 : faire sauter l'électron dans l'atome » (version de test)

- Dans l'atome animé, en **modèle de Bohr**, un panneau **Faire sauter l'électron** apparaît.
  - Pour un atome ou un ion à **un seul électron** (H, deutérium, He⁺, Li²⁺…), l'élève choisit le niveau, de n = 1 à 5. Chaque bouton indique l'énergie du niveau.
  - En descendant, l'électron émet un photon : son énergie, sa longueur d'onde (dans le vide) et son domaine (visible avec sa couleur, ultraviolet ou infrarouge, invisibles) s'affichent.
  - En montant, l'écran indique l'énergie qu'il faut apporter exactement.
  - Le rayon de l'orbite de Bohr est donné en pm. Les orbites du petit schéma sont à l'échelle (elles croissent comme n²) ; le noyau ne l'est pas, et c'est écrit.
- Pour un atome à **plusieurs électrons**, pas de sauts : un message explique que le modèle de Bohr ne donne les bonnes énergies que pour un seul électron, et propose l'hydrogène ou un ion à un électron. Pour un ion sans électron (H⁺), le panneau le dit.
- **Masse du noyau** = somme des masses des nucléons (CODATA 2022). L'effet isotopique apparaît donc de lui-même : Hα du deutérium est plus courte d'environ 0,18 nm que celle de l'hydrogène (656,29 nm contre 656,47 nm dans le vide ; test).
- Rappel permanent : les orbites restent un modèle historique, l'électron ne suit pas de trajectoire définie.
- 1 test ajouté (107 au total). Nouvel outil `audit/bjaudit.js` : H, D, He⁺, Li²⁺ (sauts et valeurs), He neutre et fer (message), H⁺ (aucun électron).
- **La phase « Bohr et spectres » est terminée** (étapes 1 à 4).

## Nouveautés de la version 0.99.28-dev.16 — « Bohr et spectres, étape 3 : ions à un seul électron » (version de test)

- La partie « Toutes les séries » du Labo Spectres (hydrogène) propose maintenant trois choix : **H (Z = 1)**, **He⁺ (Z = 2)** et **Li²⁺ (Z = 3)**.
  - Pour les ions, l'écran explique que le modèle de Bohr s'applique encore à un atome à un seul électron, avec des énergies multipliées par Z².
  - L'axe s'adapte : les raies de He⁺ et de Li²⁺ descendent loin dans l'ultraviolet.
- **Masse du noyau** prise en compte (masse réduite) :
  - hélium 4 : particule α, mα/mₑ = 7294,299 541 71 (CODATA 2022) ;
  - lithium 7 : masse atomique 7,016 003 4366 u (NIST) moins trois électrons ; l'énergie de liaison des électrons, environ 2 × 10⁻⁷ u, est négligée.
- **He⁺** : les 38 raies « He II » du tableau « Strong Lines of Helium » du NIST sont copiées dans `data/helines.js` avec leurs références (GM65 : Garcia et Mack, 1965 ; MK00b : Mohr et Kotochigova, 2000). Elles sont toutes associées à une transition, chacune une seule fois (test).
  - Écart calcul–mesure : 9 à 55 ppm, plus que pour l'hydrogène. L'écran l'explique : la structure fine, que Bohr néglige, augmente comme Z².
- **Li²⁺** : aucune raie dans les tableaux du NIST utilisés. Seules les valeurs calculées sont montrées, et c'est écrit.
- **Coïncidence calculée** : He⁺ 6 → 4 (656,02 nm) tombe presque sur Hα (656,29 nm, calcul dans l'air). L'écart relatif d'environ 4 × 10⁻⁴ vient seulement des masses des noyaux (test).
- **Rappel historique, sourcé** :
  - 1896 : raies inconnues dans l'étoile ζ de la Poupe, publiées par Pickering et mesurées par Williamina Fleming, attribuées à l'hydrogène ;
  - 1912 : raies semblables obtenues par Fowler dans un tube hydrogène-hélium ;
  - 1913 : Bohr les attribue à He⁺.
  - Sources : deux pages de l'American Institute of Physics et l'article arXiv:2402.14734. Les détails que je n'ai pas pu vérifier (discussions entre Bohr et Fowler) ne sont pas repris.
- 5 tests ajoutés (106 au total). L'outil `audit/hsaudit.js` couvre maintenant les trois choix (lignes du tableau, mesures présentes pour He⁺ et absentes pour Li²⁺).

## Nouveautés de la version 0.99.28-dev.15 — « Bohr et spectres, étape 2 : émission et absorption » (version de test)

- Labo → Spectres → Hydrogène : nouvelle partie **Émission et absorption**. Trois bandes côte à côte, au choix dans le visible (Balmer) ou dans l'ultraviolet (Lyman) :
  - **émission** d'un gaz chaud excité : raies brillantes ;
  - **absorption par un gaz froid (300 K)** : raies sombres de Lyman seulement, dans l'ultraviolet ; **aucune** raie sombre dans le visible ;
  - **absorption par un gaz à la température choisie** (curseur de 300 K à 30 000 K) : les raies de Balmer se creusent quand des atomes occupent le niveau 2.
- L'écran explique pourquoi : un gaz n'absorbe que les longueurs d'onde qui font monter ses atomes depuis le niveau où ils se trouvent. Il est donc faux de dire « l'absorption, ce sont les mêmes raies en noir ».
- **Calcul** : rapport des atomes au niveau 2 et au niveau 1 par la loi de Boltzmann (poids statistiques g = 2n², constante de Boltzmann exacte du SI). Par exemple, environ 3 × 10⁻⁵ à 10 000 K, et moins de 10⁻¹⁵⁰ à 300 K.
- **Simplifications annoncées à l'écran** :
  - atomes neutres seulement, sans l'ionisation (équation de Saha), qui devient importante à haute température ;
  - pas de forme réelle des raies ;
  - l'assombrissement dessiné est indicatif.
  - La lumière ultraviolette, invisible, est représentée en violet, et c'est écrit.
- **Positions des raies** : les mesures du NIST déjà vérifiées en dev.14 (Lyman dans le vide, Balmer dans l'air).
- 4 tests ajoutés (101 au total) : constante de Boltzmann, gaz froid, valeur à 10 000 K, croissance vers g₂/g₁ = 4. Nouvel outil `audit/haaudit.js` ; il vérifie notamment qu'il n'y a aucune raie sombre dans le visible pour le gaz froid, et 7 raies de Lyman dans l'ultraviolet.

## Nouveautés de la version 0.99.28-dev.14 — « Bohr et spectres, étape 1 : toutes les séries de l'hydrogène » (version de test)

- Labo → Spectres → Hydrogène : nouvelle partie **Toutes les séries de l'hydrogène**.
  - Un axe en échelle logarithmique, de 85 nm à 14 µm, avec les zones ultraviolet, visible et infrarouge.
  - Les six séries : Lyman, Balmer, Paschen, Brackett, Pfund et Humphreys, avec la limite de chaque série (n → ∞) en pointillé.
  - Pour la série choisie, un tableau donne, pour chaque transition jusqu'à n = 9 : le calcul dans le vide, le calcul dans l'air (au-dessus de 200 nm), la mesure du NIST et l'écart en millionièmes (ppm).
- **Données** : les 30 raies du tableau « Strong Lines of Hydrogen » du NIST (Handbook of Basic Atomic Spectroscopic Data), copiées dans `data/hlines.js` avec leur référence d'origine (MK00a ou RCWM80).
  - Toutes sont associées automatiquement à une transition, chacune une seule fois (test).
  - Quand une raie a plusieurs composantes fines (Lyman α, Balmer α et β), la mesure retenue est leur moyenne pondérée par l'intensité.
- **Comparaison honnête** : le calcul est comparé à la mesure **dans le même milieu** (vide sous 200 nm, air au-dessus). L'écart restant, de 3 à 13 ppm, est expliqué à l'écran : le modèle de Bohr néglige la structure fine (relativité, spin de l'électron) et des effets plus petits comme le déplacement de Lamb.
  - Le tableau Balmer déjà présent plus haut compare toujours le calcul (vide) à la mesure (air) et l'explique ; il n'a pas été modifié.
- **Cadrage du modèle quantique corrigé** (validé le 8 décembre). Dans l'atome animé, le nuage quantique est réduit juste assez pour que la couche la plus externe tienne dans le cadre (`quantumFit`, test ajouté).
  - Les éléments à une seule couche (H, He) ne changent pas.
  - Le dessin de référence du modèle quantique change pour 16 des 20 vues ; les autres modèles restent identiques.
- 6 tests ajoutés (97 au total). Nouvel outil `audit/hsaudit.js`.

## Nouveautés de la version 0.99.28-dev.13 — « scène atomique, étape 2.5 : comparer deux modèles » (version de test)

- Sous la description du modèle, un volet **⇄ Comparer deux modèles** s'ouvre à la demande. Il n'est construit qu'à l'ouverture : rien de plus à calculer tant qu'il reste fermé.
  - **Deux images côte à côte** du même atome (même élément, même ion ou isotope), dans deux modèles au choix : vue pédagogique, Thomson, Rutherford, Bohr, Sommerfeld, quantique. Chaque image est suivie de la description de son modèle.
  - Le modèle « Orbitales » n'est pas proposé, car il montre une seule orbitale à la fois ; l'application le dit.
  - **Transition de A vers B**, par un curseur ou un bouton « Lancer la transition » (2,4 s). Le bouton est absent si l'appareil demande de réduire les animations ; le curseur reste disponible.
  - Les électrons sont associés dans l'ordre du décompte, des plus proches du noyau aux plus éloignés. Le noyau s'efface ou apparaît quand l'un des modèles est celui de Thomson.
  - Une phrase toujours visible précise que la transition est dessinée pour comparer : **un atome ne passe pas d'un modèle à l'autre**.
- Les images sont **fixes et calculées** par le même module que l'atome animé (`engines/atomScene.js` : `staticScene`, `lerpScene`) : même géométrie, à un instant fixe, vue de face.
  - Pour le modèle quantique, les positions tirées au hasard sont remplacées par une suite fixe, présentée comme un exemple parmi d'autres.
  - Le nuage quantique est réduit juste assez pour tenir dans le cadre, et l'application le signale.
- **Défaut existant repéré, non corrigé.** Dans l'atome animé, avec le modèle quantique, les électrons les plus éloignés (jusqu'à 1,45 fois le rayon de la couche) peuvent sortir du cadre et être coupés. Le corriger changerait le dessin de référence ; je le signale plutôt que de le modifier sans votre accord.
- 4 tests ajoutés (91 au total) :
  - chaque image dessine tous les électrons, et le noyau sauf chez Thomson ;
  - les images sont identiques d'un appel à l'autre ;
  - la transition vaut A à 0, B à 1 et le milieu à 0,5 ;
  - le noyau s'efface vers Thomson.
- Nouvel outil `audit/mcaudit.js` : les 30 paires de modèles, la transition à 0, 0,5 et 1, l'animation jusqu'au bout, et l'affichage dans les 3 langues.
- Performance (téléphone simulé, le même jour que la version stable) : premier chargement 6,7 s contre 10,9 s ; 60 images par seconde dans les deux cas. Ouverture des modules du Labo : même constat qu'en dev.12 (Spectres environ 0,68 s contre 0,36 s, travail du processeur principal non augmenté). Reste à vérifier sur un vrai téléphone.

## Nouveautés de la version 0.99.28-dev.12 — « scène atomique, étape 2.4 : palettes de couleurs » (version de test)

- Sous l'atome, une rangée **Couleurs** propose trois palettes prêtes. Le choix est gardé sur l'appareil.
  - **Classiques** : les couleurs habituelles, inchangées et choisies par défaut. Le dessin est identique aux vues de référence.
  - **Daltonisme** : d'après la palette d'Okabe et Ito (B. Wong, Nature Methods 8, 441, 2011). Proton vermillon, neutron gris clair (ils diffèrent aussi par la clarté, donc restent lisibles en noir et blanc), sous-couches jaune, bleu ciel, pourpre et blanc.
  - **Contraste élevé** : couleurs vives et neutron presque blanc, pour un projecteur ou un écran en plein soleil.
- La palette s'applique aux protons et neutrons (dégradé en relief : reflet, ton moyen, ombre), aux électrons et orbites de tous les modèles, aux lettres des couches, aux pastilles des légendes et à celle de la fiche de particule.
- **Vérification des couleurs** (nouveau module `engines/palettes.js`, 7 tests ; 87 au total) :
  - contraste d'au moins 3:1 avec la partie la plus claire du fond de l'atome (critère WCAG 2.1 pour les éléments graphiques) ;
  - écart de couleur entre proton et neutron d'au moins 40 (ΔE*ab), en vision normale et dans trois simulations de daltonisme (protanopie, deutéranopie, tritanopie ; modèle de Machado, Oliveira et Fernandes, 2009, matrices vérifiées sur la page des auteurs) ;
  - écart d'au moins 15 entre les quatre couleurs de sous-couches, et d'au moins 20 pour la palette Daltonisme.
  - Le contrôle a fait changer une couleur : le vert des sous-couches d du Contraste élevé se confondait avec le bleu en tritanopie simulée. Il a été remplacé par un vert d'eau.
- **Limite.** Ce sont des simulations : la palette Daltonisme n'a pas encore été essayée avec des élèves daltoniens. L'application le dit sous la palette.
- Les nucléons avaient déjà un relief (reflet et ombre). Il est gardé tel quel et suit maintenant la palette ; aucun effet coûteux (filtre, flou) n'a été ajouté.
- Nouvel outil `audit/palaudit.js` : pour chaque palette et chaque modèle, il vérifie les couleurs réellement affichées des nucléons, des électrons et des légendes, et que le choix est gardé après rechargement.
- **Performance (point à surveiller).** Sur le téléphone simulé :
  - Premier chargement : 6,8 s contre 10,9 s pour la version stable ; 60 images par seconde dans les deux cas.
  - Ouverture des modules du Labo : depuis dev.10, deux modules s'ouvrent plus lentement **à l'horloge**, un autre plus vite. Tendances : environ 0,55 s contre 0,3 s. Spectres : environ 0,65 s contre 0,25 s. Comparer : environ 0,3 s contre 0,7 s.
  - Les fichiers des laboratoires sont pourtant identiques entre dev.9 et dev.10.
  - Une mesure du travail du processeur principal (script, mise en page, styles) montre qu'il n'a **pas** augmenté (par exemple, Spectres : 217 ms contre 263 ms).
  - Hypothèse : la page est plus haute d'environ 500 px (nouvelles rangées sous l'atome), ce qui change le travail de dessin hors du processeur principal. Cette hypothèse n'est pas démontrée. À vérifier sur un vrai téléphone ; si l'écart s'y confirme, la piste est de ne dessiner ces rangées qu'à l'approche de l'écran.

## Nouveautés de la version 0.99.28-dev.11 — « scène atomique, étape 2.3 : fiches des particules » (version de test)

- **Toucher une particule** de l'atome (proton, neutron ou électron) ouvre sa fiche. Une rangée « Fiche d'une particule » permet aussi de la choisir sans viser, au clavier ou sur un petit écran. Pour l'électron, ce choix prend un électron de la couche externe.
  - La zone de toucher est élargie à 16 px autour de chaque particule.
  - Faire tourner l'atome en glissant n'ouvre pas de fiche.
  - La particule choisie est entourée en doré.
- **Contenu de la fiche** :
  - **charge** ;
  - **masse**, en u et en MeV/c², avec le rapport à la masse de l'électron pour les nucléons ;
  - **constitution** : quarks uud pour le proton, udd pour le neutron, particule élémentaire pour l'électron. La phrase sur le 1 % de la masse vient du texte déjà présent dans les Échelles.
  - **dans cet atome** : nombre de protons, qui définit l'élément ; nombre de neutrons, qui varie selon l'isotope ; pour un électron, la sous-couche ou la couche où il est compté, selon le modèle.
- **Honnêteté du modèle.** Chaque fiche rappelle que les particules d'une même sorte sont indiscernables : la fiche décrit une place dans le décompte, pas une particule qu'on pourrait suivre. Elle rappelle aussi que leur position sur le dessin est une convention.
  - Dans les modèles de Thomson et de Rutherford, la fiche de l'électron explique qu'il n'y a pas de couches (et, pour Thomson, pas de noyau).
  - Aucun nombre quantique individuel n'est attribué à un électron.
- **Données** : masses CODATA 2022 (NIST), vérifiées sur la publication du Particle Data Group (RPP 2025). Elles sont ajoutées à `engines/constants.js` sans modifier les constantes existantes (CODATA 2018).
  - 3 tests vérifient leur cohérence : masse × 931,494 MeV/u = énergie de masse ; rapport proton/électron ; écart neutron − proton ≈ 1,293 MeV. Total : 80 tests.
- Sans particule choisie, le dessin reste identique aux vues de référence (balisage inchangé).
- Nouvel outil `audit/pkaudit.js` : boutons, toucher direct, glisser sans choisir, une seule particule en évidence, fermeture, affichage en 3 langues.
- Performance (téléphone simulé, mesurée le même jour que la version stable) : premier chargement 6,5 s contre 10,8 s, 60 images par seconde dans les deux cas, changement de mode du tableau 124 ms contre 134 ms, ouverture du Labo 0,94 s contre 1,23 s.

## Nouveautés de la version 0.99.28-dev.10 — « scène atomique, étape 2.2 : parties à afficher ou masquer » (version de test)

- Sous l'atome, une rangée **Afficher** permet de montrer ou cacher séparément les **protons**, les **neutrons**, les **électrons**, les **orbites** et les **nuages** de probabilité. Un bouton « Tout afficher » rétablit tout.
  - Seuls les boutons utiles au modèle choisi apparaissent. Par exemple, il n'y a pas de bouton Orbites pour Thomson ni pour le nuage quantique, ni de bouton Neutrons pour l'hydrogène 1, qui n'a pas de neutron.
  - Quand une sorte de nucléon est masquée, ses quarks le sont aussi (vue rapprochée).
  - Le choix est gardé d'un élément à l'autre et sur l'appareil (stockage local seulement, rien n'est envoyé).
- **Mention permanente sur les orbites.** Tant que des orbites sont affichées, une phrase courte reste visible sous l'atome :
  - vue pédagogique : « Les anneaux servent à compter les électrons par sous-couche : ce ne sont pas des trajectoires réelles » ;
  - modèles historiques (Rutherford, Bohr, Sommerfeld) : « Orbites du modèle historique : on sait aujourd'hui qu'un électron ne suit pas de trajectoire définie ».
- Aucune fonction supprimée. Avec tout affiché, le dessin de l'atome est **identique** à dev.9 : le balisage des 140 vues de référence est inchangé, seules les légendes s'ajoutent.
- Nouvel outil `audit/layaudit.js` : pour chaque modèle, il vérifie que chaque bouton rend vraiment invisible sa partie, et seulement elle, que « Tout afficher » rétablit tout, et que le choix est gardé après rechargement. Testé en 3 langues, de 360 à 1280 px, sur l'hydrogène, le carbone, l'oxygène, le fer, l'uranium et l'oganesson.
- Performance (téléphone simulé, mesurée le même jour que la version stable) : premier chargement 6,8 s contre 11,1 s, écran d'accueil à 60 images par seconde dans les deux versions, changement de mode du tableau 148 ms contre 144 ms. Ces mesures varient d'une exécution à l'autre sur la machine de test.

## Nouveautés de la version 0.99.28-dev.9 — « scène atomique, étape 2.1 : fondation » (version de test)

- **Aucun changement visible : c'est voulu.** Les calculs de dessin de l'atome sont sortis du gros bloc d'affichage (`AtomView`) et regroupés dans un module testé, `engines/atomScene.js`. Ces calculs couvrent :
  - les rayons des couches ;
  - les orbites de chaque modèle ;
  - la sphère de Thomson ;
  - la place des électrons ;
  - l'empilement des protons et des neutrons.
- Ce module précise que rayons, inclinaisons et vitesses sont des conventions de dessin. Seuls les nombres d'électrons et de nucléons sont réels.
- **Preuve que rien n'a changé.** Nouvel outil `audit/atombase.js` : 10 cas (dont des ions et un isotope), × 7 modèles, × français et arabe, soit 140 vues. L'outil enregistre l'image, le dessin complet et les légendes de chaque vue. `audit/atomcmp.py` compare ensuite avant et après : 420 fichiers, 0 différence.
  - Seule exception : la position des électrons du modèle quantique, tirée au hasard à chaque image, n'est pas comparée.
  - Pour vérifier que la comparaison est fiable, deux captures de la version 0.99.28-dev.8 ont été comparées entre elles : 0 différence.
- 7 tests ajoutés (77 au total). Ils vérifient notamment que chaque électron est dessiné une fois et une seule dans tous les modèles. Ils vérifient aussi que l'orbite de Bohr porte le vrai nombre d'électrons de la couche (fer : 2, 8, 14, 2), que l'ellipse de Sommerfeld respecte b/a = (l+1)/n, et que le noyau contient Z protons.
- Tous les audits habituels : 0 problème.
  - Un audit des tendances s'est bloqué une fois (arabe, 360 px) pendant l'exécution groupée. Relancé seul, il passe : c'est un raté de l'outil, pas de l'application.

## Nouveautés de la version 0.99.28-dev.8 — « voyage historique et laboratoire de Mendeleïev » (version de test)

- Labo, nouvel onglet 📜 **Histoire** :
  - **Frise des découvertes** : 13 jalons, de Brand (1669) aux noms de 2016. Chaque jalon a un texte court, les éléments concernés en couleur sur un petit tableau, et ses sources (liens). Le curseur d'année montre combien d'éléments étaient connus.
  - Les comptes viennent des dates de découverte des fiches. Ils sont présentés comme tels : une date de découverte est souvent discutée.
  - Les triades de Döbereiner sont recalculées avec les masses actuelles (signalé comme tel). Les inversions tellure/iode et cobalt/nickel sont calculées à partir des masses des fiches.
  - **Prédire comme Mendeleïev** : pour l'éka-aluminium, l'éka-silicium et l'éka-bore, l'élève coche les voisins connus en 1871. Les voisins découverts après 1871 sont grisés. L'application fait la moyenne de leurs masses et masses volumiques, puis la compare à la prédiction de 1871 et à la valeur actuelle.
  - La moyenne est présentée comme un modèle d'école, pas comme le calcul de Mendeleïev.
- Règle suivie : aucune citation, motivation ou circonstance n'est ajoutée au-delà des sources. Rien n'a été ajouté que les sources ne disent pas.
  - Exemple : la correction par Mendeleïev de la masse volumique du gallium mesurée par Lecoq de Boisbaudran est souvent racontée, mais aucune source vérifiée ne la confirmait. Elle n'est pas dans l'application.
- Valeurs prédites :
  - Masses 44, 68, 72 : tableau de 1871, d'après Lente, ChemTexts 2019, et Foundations of Chemistry 2018.
  - Masses volumiques 6,0 (éka-Al) et 5,5 (éka-Si) : tableaux de Wikipédia, donc de seconde main ; c'est indiqué à l'écran.
  - Mesure de Winkler (1887) pour le germanium : 5,35 g/cm³.
  - Masse volumique de l'éka-bore : aucune valeur vérifiée, affichée « pas de valeur vérifiée ».
- Contrôles : 5 tests ajoutés (70 au total), pour la cohérence entre les dates du texte et celles des fiches. Nouvel outil `audit/hiaudit.js` : chaque jalon, le curseur et les trois cibles ; 0 problème en français, anglais et arabe, de 320 à 1280 px.
- Performance (`audit/perf.js`, téléphone simulé). Le 8 décembre, la machine de test était plus lente que lors de la mesure de dev.6, donc les deux versions ont été remesurées le même jour :

  | Mesure | 0.99.27 (stable) | 0.99.28-dev.8 |
  | --- | --- | --- |
  | Premier chargement, réseau 4G lente | 11,2 s | 7,7 s |
  | Changement de mode du tableau | 144 ms | 175 ms |
  | Ouverture du Labo | 1,36 s | 1,49 s |

  Le changement de mode a varié de 166 à 222 ms d'une exécution à l'autre sur cette machine. L'écart avec la version stable est donc à revérifier sur un vrai téléphone. Le module Histoire est dans le fichier des laboratoires et ne pèse pas sur le premier chargement.

## Nouveautés de la version 0.99.28-dev.7 — « diagrammes de phases » (version de test)

- **Module « Phases »** dans le Labo (Phase 3, laboratoire thermique) : diagramme pression–température de 11 corps simples (hydrogène, azote, oxygène, néon, argon, arsenic, krypton, iode, xénon, mercure, radon). On choisit la température et la pression au curseur ou en touchant le diagramme ; l'état (solide, liquide, gaz, fluide supercritique) s'affiche.
  - Les points marqués sont mesurés : point triple, point critique, fusion et ébullition (ou sublimation) sous 1 atm. Les courbes qui les relient sont calculées (loi de Clausius-Clapeyron) et présentées comme un schéma ; les parties approchées sont en pointillés.
  - Explication à trois niveaux (collège, lycée, supérieur) ; notes propres à l'iode (il fond sous 1 atm), à l'arsenic (il se sublime : point triple à 3,6 MPa), au mercure et au néon (valeurs divergentes entre sources), et à l'hélium (absent : il n'a pas de point triple solide-liquide-gaz).
- **Tableau périodique**, mode « État physique » : lien « Et si la pression change ? » vers ce module.
- Moteur `engines/phase.js` et 7 tests (65 au total) : les courbes passent exactement par les points mesurés ; l'azote est liquide à −196 °C sous 1 atm ; l'iode fond sous 1 atm mais se sublime sous 10 kPa ; l'arsenic n'est jamais liquide sous 1 atm ; l'argon est supercritique à 200 K et 6 MPa.
- Cache : `chemistry-quest-v133`.

## Nouveautés de la version 0.99.28-dev.6 — « comparateur complété, mesure de performance » (version de test)

- **Comparateur** : troisième vue « Courbe selon Z » (la propriété pour les éléments 1 à 86, les éléments choisis mis en évidence) ; **note** saisie par l'utilisateur, affichée sur le graphique et incluse dans les exports ; **export SVG** en plus du PNG ; chaque image exportée porte une ligne de crédit (Chemistry Quest, adresse, date).
- **Fiche d'élément** : bouton « Comparer avec d'autres éléments », qui ouvre le comparateur avec l'élément et son voisin du dessous dans le même groupe.
- **Démarrage allégé** : le bouton « Nouveautés » du pied de page suffisait à télécharger tous les laboratoires (≈ 940 Ko) dès l'ouverture de l'application. Seule la liste des nouveautés est maintenant chargée, au moment où on l'ouvre. Données téléchargées au démarrage : 1 885 Ko → 948 Ko. Les laboratoires restent disponibles hors connexion (la copie hors connexion les télécharge en arrière-plan).
- **Tableau périodique** : la valeur et le statut de chaque case sont calculés une fois par propriété, et non plus à chaque affichage.
- **Mesure de performance** sur un téléphone d'entrée de gamme simulé (`audit/perf.js` : processeur ralenti 6 fois, écran 360 px, réseau 4G lente à 1,6 Mbit/s, sans la copie hors connexion ; médiane de 3 essais). Ce n'est pas une mesure sur un vrai appareil.

| Mesure | 0.99.27 (stable) | 0.99.28-dev.6 |
| --- | --- | --- |
| Premier chargement, réseau 4G lente | 10,4 s | 6,5 s |
| Changement de mode du tableau périodique | 87 ms | 88 ms |
| Mode « État physique » | 116 ms | 135 ms |
| Images par seconde, écran d'accueil | 60 | 60 |
| Ouverture du Labo (réseau rapide) | 0,95 s | 0,94 s |
| Module Tendances / Comparer | — | 0,41 s / 0,62 s |

  Mesures sans compression : GitHub Pages compresse les fichiers, le chargement réel sera plus court.
- Cache : `chemistry-quest-v132`.

## Nouveautés de la version 0.99.28-dev.5 — « comparateur » (version de test)

- **Module « Comparer »** dans le Labo : de 2 à 4 éléments (exemples prêts : groupe 1, halogènes, période 3, groupe 14).
  - Tableau de 15 propriétés, chaque valeur avec son statut (≈) ; ▲ et ▼ repèrent la plus grande et la plus petite valeur.
  - Histogramme de la propriété choisie ; quand les éléments sont dans un même groupe ou une même période, le module dit si la tendance générale est respectée ou signale l'exception, et renvoie au module « Tendances ».
  - Nuage de points : on choisit la propriété de chaque axe ; tous les éléments en arrière-plan, la sélection mise en évidence. Exemple : rayon covalent et énergie d'ionisation, deux grandeurs liées.
  - Exports : tableau CSV (avec une colonne de statut par propriété, lisible dans Excel), données JSON avec la fiche de métadonnées complète de chaque valeur (source, origine, confiance, incertitude, historique), graphique PNG.
- Les couleurs des éléments sont doublées par leur position et leur étiquette (aucune information par la couleur seule).
- Cache : `chemistry-quest-v131`.

## Nouveautés de la version 0.99.28-dev.4 — « nouvelles propriétés et module Tendances » (version de test)

- **Affinité électronique** (nouveau mode du tableau et ligne de la fiche) : valeurs mesurées les plus récentes, avec leur incertitude publiée, comparées à trois autres sources. 55 valeurs mesurées et confirmées ; 13 mesures récentes non confirmées par une seconde source, marquées « contestées » ; 14 estimées, 7 prédites ; 20 éléments sans anion stable (gaz nobles, béryllium, azote, magnésium…), signalés comme tels au lieu d'une valeur négative. Gallium et thallium vérifiés sur la publication primaire (2019–2020).
- **Rayon covalent** (Cordero et al., 2008) pour 96 éléments, transcrit par deux paquets indépendants ; hélium, néon, argon et francium marqués « estimés ».
- **Énergies d'ionisation successives** (NIST) pour les éléments 1 à 36, jusqu'à la 8e ; une valeur n'est retenue que si deux sources concordent à 0,5 % près (238 valeurs).
- **Module « Tendances »** dans le Labo : 5 propriétés (rayon covalent, ionisation, électronégativité, affinité électronique, charge effective de Slater), le long d'une période ou dans un groupe ; explication à trois niveaux (collège, lycée, supérieur) ; exceptions repérées automatiquement dans les données et expliquées quand l'explication est établie, sinon signalées comme telles.
- **Charge nucléaire effective** : moteur des règles de Slater (`_source/engines/slater.js`), présenté comme une approximation.
- 58 tests au total (nouveaux : règles de Slater sur des valeurs de manuel, cohérence des nouvelles données, ionisations successives toujours croissantes).
- Cache : `chemistry-quest-v130`.

## Nouveautés de la version 0.99.28-dev.3 — « fiche de métadonnées par valeur » (version de test)

- **Fiche de métadonnées** (validée le 7 décembre 2026), dans `_source/data/metadata.js`, pour les 8 propriétés des fiches (masse, électronégativité, fusion, ébullition, masse volumique, ionisation, rayon, année) et les 118 éléments : unité, définition, conditions et méthode en 3 langues, source avec date, puis pour chaque valeur son origine (expérimentale, calculée, estimée, prédite, inconnue, contestée, documentaire), sa confiance et son historique. L'origine, la méthode et la confiance sont des champs séparés.
- **Règle de confiance** : élevée pour une valeur mesurée (ou calculée à partir de mesures) vérifiée sur au moins deux sources ; moyenne pour une seule source ; faible pour une estimation ou une prédiction.
- **Incertitudes** : laissées vides tant que la source utilisée ne les fournit pas ; aucune n'est inventée.
- **Historique** : 35 modifications retrouvées automatiquement entre la version 0.99.3 (plus ancienne copie conservée) et 0.99.27, chacune avec sa raison.
- **À l'écran** : sur chaque fiche d'élément, un panneau replié « D'où viennent ces valeurs ? » présente tout cela, avec des liens vers les sources officielles.
- 6 nouveaux tests (44 au total) : chaque valeur a une origine et une confiance valides, aucune incertitude n'est remplie sans source, chaque entrée de l'historique aboutit à la valeur actuelle.
- Cache : `chemistry-quest-v129`.

## Nouveautés de la version 0.99.28-dev.2 — « Periodic Explorer, fondations » (version de test)

- **Données séparées du code** : les données des éléments sont dans `_source/data/elements.js` (avant : mêlées aux 18 000 lignes de l'application). Un test calcule leur empreinte : toute modification d'une valeur le fait échouer tant qu'elle n'est pas documentée dans `SOURCES-DONNEES.md`.
- **Registre des propriétés** du tableau périodique : chaque mode de coloration déclare sa valeur, son unité, son échelle et le statut de chaque valeur, élément par élément.
- **Correction** : le tableau n'affirme plus qu'« au-delà de Z = 100, les propriétés n'ont pas été mesurées ». La disponibilité est évaluée élément par élément ; les valeurs estimées ou prédites sont marquées ≈ avec un bord pointillé et restent hors de l'échelle de couleurs, sauf si l'utilisateur les inclut.
- **Nouveaux modes** : masse atomique, blocs s/p/d/f, couches électroniques occupées (avec l'exception du palladium expliquée), radioactivité.
- **Accessibilité** : l'information ne passe plus seulement par la couleur (lettres S/L/G/? pour les états, ≈ pour les estimations, motif hachuré pour l'absence de valeur) ; option « Afficher les valeurs » dans les cases.
- **État physique** : degrés Celsius, kelvins ou Fahrenheit ; saisie précise ; repères (zéro absolu, glace fondante, pièce, eau bouillante) ; « sous 1 atm » au lieu de « 1 bar » ; aucun état attribué sans donnée ; le compteur indique combien d'états reposent sur une valeur estimée. En arabe, le curseur va désormais dans le bon sens.
- **Moteur d'échelles** testé (`_source/engines/scale.js`) : échelles linéaires et logarithmiques, graduations, palette viridis, contraste, conversions de température. 38 tests au total.
- Cache : `chemistry-quest-v128`.

## Nouveautés de la version 0.99.28-dev.1 — « Phase 0 : socle » (version de test)

- **Moteurs scientifiques** : les calculs de l'atome d'hydrogène (niveaux d'énergie, longueurs d'onde, orbitales), du noyau et de la cinétique sont regroupés dans `_source/engines/`, et les laboratoires utilisent tous les mêmes fonctions. Avant, trois laboratoires refaisaient les mêmes calculs chacun avec ses constantes (13,6057 eV ; 13,598433 eV ; 13,6 eV).
- **24 tests de calcul** (`_source/tests/`) : raies de Balmer comparées aux mesures du NIST (écart inférieur à 0,01 %), énergies d'ionisation de H et He⁺, normalisation des orbitales, etc.
- **Statut des données** sur la fiche des éléments et dans le tableau périodique : « estimé », « prédit » (éléments 104 et au-delà), « modèle » (électronégativité, rayon de van der Waals), avec une légende ; sans mention, la valeur est mesurée.
- Correction : le rayon de van der Waals n'est plus présenté comme « mesuré » (il est déduit des distances entre atomes, ou calculé pour certains éléments).
- Modèle de Bohr : la colonne « calculé (Bohr) » du labo Spectres montre maintenant ce que prédit vraiment le modèle de Bohr, avec la masse du noyau prise en compte (masse réduite, introduite par Bohr dès 1914). L'ancienne valeur partait de l'énergie d'ionisation mesurée, qui contient déjà de petites corrections inconnues de Bohr. Effet visible : Hα à 656,47 nm au lieu de 656,46 nm ; l'écart avec la mesure (656,28 nm dans l'air) reste dû presque entièrement à l'air.
- Cache : `chemistry-quest-v127` (version dev : `chemistry-quest-dev-v127`).

## Nouveautés de la version 0.99.22 — « exercice de chiralité »

- Exercice « Trouve les carbones asymétriques » ; 8 molécules chirales ajoutées (25 molécules de référence vérifiées).
- Cache : `chemistry-quest-v121`.

## Nouveautés de la version 0.99.21 — « VSEPR et chiralité »

- Atelier des molécules : étiquettes VSEPR (AXₙEₘ) et hybridation ; détection des carbones asymétriques (17 molécules de référence vérifiées).
- Cache : `chemistry-quest-v120`.

## Nouveautés de la version 0.99.20 — « équations »

- 26 réactions à équilibrer (15 nouvelles), toutes vérifiées par calcul (coefficients minimaux ≤ 8). Glucose (forme ouverte) ajouté à la bibliothèque.
- Cache : `chemistry-quest-v119`.

## Nouveautés de la version 0.99.19 — « octet étendu »

- Moteur des molécules : valences multiples pour S (2, 4, 6), P (3, 5), Cl, Br, I (1, 3, 5, 7), la plus petite qui convient étant prise par défaut.
- 10 molécules ajoutées à la bibliothèque (H₂SO₄, SO₄²⁻, SO₂, SO₃, H₃PO₄, PO₄³⁻, SF₆, PCl₅, HClO₄, DMSO).
- Cache : `chemistry-quest-v118`.

## Nouveautés de la version 0.99.18 — « nombres d'oxydation »

- Atelier des molécules : option « Nombres d'oxydation » (règle des électronégativités de Pauling ; H = +1 face aux non-métaux), avec vérification de la somme.
- Studio enseignant : une étape peut ouvrir une molécule précise de la bibliothèque.
- Cache : `chemistry-quest-v117`.

## Nouveautés de la version 0.99.17 — « préparation Play Store »

- Correctif d'affichage en arabe (schéma de Bohr, étiquette du noyau).
- Outil de test : ajouter `?perf=1` à l'adresse affiche les images par seconde et la mémoire JavaScript (pour la fiche de test Android).
- Cache : `chemistry-quest-v116`.

## Nouveautés de la version 0.99.16 — « accessibilité »

- Audit axe-core 4.14 (WCAG 2.1 A et AA) : 0 violation sur 13 écrans, en fr/ar/en, thèmes sombre et clair, 390 et 1280 px.
- Navigation au clavier : indicateur de focus visible sur les 140 premiers éléments parcourus.
- Cache : `chemistry-quest-v115`.

## Nouveautés de la version 0.99.15 — « carnet PDF »

- « 💾 Mon labo » → « Carnet à imprimer (PDF) » : page A4 composée sur l'appareil, imprimée ou enregistrée en PDF
  par le navigateur (aucune bibliothèque ajoutée). Le nom et la classe saisis restent sur l'appareil.
- Cache : `chemistry-quest-v114`.

## Nouveautés de la version 0.99.14 — « spectres »

- Labo → « Spectres » : raies d'émission de 11 éléments (données NIST, voir REGISTRE-LICENCES.md),
  modèle de Bohr pour l'hydrogène (calcul comparé à la mesure), jeu « Spectre mystère ».
- Cache : `chemistry-quest-v113`.

## Nouveautés de la version 0.99.13 — « studio enseignant »

- Bouton « Séquence » : préparer, dérouler et partager par lien (`?seq=…`) une suite d'écrans avec consignes.
  Les séquences restent sur l'appareil (stockage local) ; le lien contient la séquence elle-même, rien n'est envoyé à un serveur.
- Cache : `chemistry-quest-v112`.

## Nouveautés de la version 0.99.12 — « classe »

- Bouton « Affichage classe » (vidéoprojecteur). Lien direct pour l'enseignant : https://chimie.kotchami.com/?classe=1
- Défis → « Défi grand écran » (chronomètre sur le tableau périodique), chargé à la demande dans `labs.js`.
- Cache : `chemistry-quest-v111`.

## Nouveautés de la version 0.99.11 — « thème clair »

- Bouton ☾ / ☀ / ◐ (sombre, clair, automatique) à côté des langues. Le thème sombre reste celui par défaut.
- Le thème clair est calculé à partir du thème sombre (couleurs de `CSS`, règles dans `thLight`) : toute
  nouvelle règle CSS a automatiquement sa version claire. Une zone qui doit rester sombre porte la classe `cq-dark`.
- Correctif : le message « Nouvelle version disponible » est capté dès l'ouverture de la page
  (depuis la 0.99.10 il pouvait se perdre, app.js arrivant plus tard).
- Cache : `chemistry-quest-v110`.

## Nouveautés de la version 0.99.10 — « démarrage rapide »

- **Nouveaux fichiers à publier** : `i18n-en.js`, `i18n-ar.js` (textes anglais et arabes de l'écran principal)
  et `labs-en.js`, `labs-ar.js` (textes des laboratoires). Ils sont chargés seulement pour la langue choisie.
  Comme toujours, remplace tout le contenu du dépôt par celui du zip : ils seront bien présents.
- `index.html` charge maintenant `app.js` lui-même (avec le paquet de la langue) ; l'écran d'accueil s'efface
  dès que l'application est prête.
- Nouvelle étape de construction : `_source/i18n.mjs` (appelée par `build.mjs`, rien à faire de plus).
- Cache : `chemistry-quest-v109`.

## Nouveautés de la version 0.99.9 — « échelles et modèle standard »

- Labo → « Échelles » : du grain de sel aux quarks (6 étapes), tableau du modèle standard, 4 interactions.
- Tableau périodique : colorations « énergie d'ionisation » et « rayon atomique » (PubChem).
- Fichiers modifiés : `app.js`, `labs.js`, `service-worker.js` (et les sources). Cache : `chemistry-quest-v108`.

## Nouveautés de la version 0.99.8 — « orbitales 3D et charges formelles »

- Orbitales de l'hydrogène en nuage 3D (dans `viewer3d.js`, qui change aussi : à publier).
- Charges formelles dans l'atelier des molécules ; 12 ions et molécules chargées dans la bibliothèque.
- Cache : `chemistry-quest-v107`.

## Nouveautés de la version 0.99.7 — « tendances et orbitales »

- **Adresse de contact** : l'application et la page de confidentialité affichent maintenant
  `contact@kotchami.com`. Pense à créer cette boîte (ou une redirection vers ta boîte habituelle).
- Tableau périodique : « Colorer selon » (électronégativité, masse volumique, fusion, ébullition,
  année de découverte, état physique à une température choisie).
- Enquête « 1926 · Schrödinger » : orbitales exactes de l'hydrogène.
- L'historique des versions se charge à la demande (dans `labs.js`).
- Cache : `chemistry-quest-v106`.

## Nouveautés de la version 0.99.6 — « tableau zoomable, démarrage allégé »

- **Nouveau fichier à publier : `labs.js`** (les laboratoires, chargés à la demande). Il doit être
  envoyé avec `app.js` : sans lui, le Labo et l'atelier des molécules ne s'ouvrent pas.
- `app.js` passe d'environ 2 Mo à 0,9 Mo (315 Ko compressés) : premier affichage plus rapide.
- Pour recompiler soi-même : `npm install` puis `npm run build` dans `_source`. La source reste un seul
  fichier, `chemistry-quest.jsx` ; `split.mjs` fabrique le découpage dans `_source/_gen` à chaque compilation.
- Tableau périodique zoomable (deux doigts, double toucher, mini-carte, filtres familles et blocs),
  nombre de masse entre crochets pour les éléments sans isotope stable, noyau compact.
- Cache : `chemistry-quest-v105`.

## Nouveautés de la version 0.99.5 — « labo lisible, équations en structures »

- Le fichier « Mon laboratoire » est maintenant une page `.html` lisible qui contient aussi les données ;
  l'import accepte ce fichier et les anciens `.json`.
- Équations : panneau « Les molécules de l'équation » (6 représentations).
- Atome : enveloppe colorée du noyau masquée par défaut (option avec explication).
- Cache : `chemistry-quest-v104`.

## Nouveautés de la version 0.99.4 — « nouveau logo et atomes libres »

- Nouveau logo (atome à trois orbites dorées, fiole au centre) : écran de lancement, en-tête,
  icônes et image de partage. Les adresses des icônes portent désormais `?v=3` (dans
  `manifest.json`, `index.html`, `service-worker.js`) : c'est ce qui oblige le téléphone à aller
  chercher les nouvelles images. Remplace bien **tous** les fichiers.
- Sur un téléphone où l'application est déjà installée, Android met à jour l'icône de lui-même
  (en général sous 24 heures, parfois après une demande de confirmation). Pour la voir tout de
  suite : désinstaller l'application, ouvrir le site, puis la réinstaller.
- Atelier des molécules : mode « je place chaque atome » (atomes libres, liaisons simple,
  double, triple) et 17 petites molécules de plus dans la bibliothèque.
- Cache : `chemistry-quest-v103`.

## Nouveautés de la version 0.99.3 — « fiole hexagonale »

- Nouvel emblème (une fiole dont le corps est un hexagone) : écran de lancement, en-tête,
  toutes les icônes et l'image de partage sont remplacés. Remplace bien **tous** les fichiers
  `icon-*.png`, `apple-touch-180.png`, `favicon.*`, `social-preview.png` et `index.html`.
- L'écran de lancement signe « Un produit de KOTCHAMI RUCHE », avec le monogramme K au-dessus.
- L'ancienne identité est conservée dans le dossier `archives/` du paquet d'identité.
- Cache : `chemistry-quest-v102`.

## Nouveautés de la version 0.99.2 — « identité visuelle »

- Écran de lancement refait dans `index.html` : emblème et nom Chemistry Quest au premier plan,
  « Un produit de KOTCHAMI » en bas. Le logo est inséré entre les repères `LOGO-CQ:DEBUT/FIN`
  (régénérable avec `brand/splash_gen.py`).
- Nouvelles icônes (`icon-*.png`, `apple-touch-180.png`, `favicon.*`, `icon-1024-playstore.png`)
  et nouvelle image de partage `social-preview.png`. À publier avec le reste.
- Cache : `chemistry-quest-v101`.

## Nouveautés de la version 0.99.1 — « audit avant la 1.0 »

- `app.js` compilé en UTF-8 (`charset: "utf8"` dans `_source/build.mjs`) : 1,97 Mo au lieu de 2,53 Mo.
- `confidentialite.html` mise à jour (fichier « Mon laboratoire », nouvelles informations locales).
- `manifest.json` : nouvelle description, raccourci « Labo ». `index.html` : bloc SEO marqué `lang="fr"`.
- Cache : `chemistry-quest-v100` (le numéro interne passe à 100 ; la version affichée est 0.99.1).

## Nouveautés de la version 0.99.0 — « enquête : substance inconnue »

- Labo → Chimie → Chimie appliquée → Enquête : 14 substances, 10 tests, 6 missions, journal
  observation / hypothèse / conclusion, dangerosité. Cache : `chemistry-quest-v99`.

## Nouveautés de la version 0.98.0 — « protéines en 3D »

- Labo → Chimie → Vivant → Protéines en 3D : crambine (1CRN) et fibre amyloïde Aβ (2BEG),
  données de la Protein Data Bank (CC0), intégrées à `app.js` (`_source/proteins.json`,
  régénérable avec `python3 scratch/pdb/gen.py`). Rubans calculés par `viewer3d.js`.
- Mentions ajoutées dans `THIRD-PARTY-NOTICES.txt`. Cache : `chemistry-quest-v98`.

## Nouveautés de la version 0.97.0 — « manipuler en 3D »

- Vue 3D des molécules : double toucher pour centrer sur un atome, mode 📏 Mesurer (distances et
  angles), aide 🖐 Gestes, pilotage au clavier (flèches, + et −, 0).
- Atelier des molécules : bouton ↷ Rétablir, Ctrl+Z / Ctrl+Y, molécule en cours gardée (clé `cq:mol:cur`).
- Correction : une étiquette vide dans la vue 3D pouvait faire planter la vue au changement d'étiquettes.
- Cache : `chemistry-quest-v97` (`viewer3d.js` a changé : il est bien dans le zip).

## Nouveautés de la version 0.96.0 — « mon laboratoire et les éléments sur Terre »

- **Bouton 💾 Mon labo** : export et import d'un fichier `chemistry-quest-mon-laboratoire-AAAA-MM-JJ.json`
  (format 1, versionné), sans compte ni serveur, avec retour à l'état d'avant l'import.
- **Reprise** : un bandeau propose de rouvrir le dernier atelier (sauf si l'app est ouverte par un lien précis).
- **Labo → Chimie → Nature et cycles → Les éléments sur Terre** : carte du monde hors connexion,
  12 éléments, sources USGS 2026 et World Nuclear Association. La carte est intégrée à `app.js`
  (aucun nouveau fichier à publier). Pour la régénérer : `node scratch/geo/gen.mjs`.
- Mentions ajoutées dans `THIRD-PARTY-NOTICES.txt` (Natural Earth, world-atlas, i18n-iso-countries).
- Cache : `chemistry-quest-v96`.

## Nouveautés de la version 0.95.0 — « plein écran et électrons en action »

- **Numérotation** : la version affichée devient `0.95.0` (majeur.mineur.correctif). Le cache
  garde un numéro entier interne : `chemistry-quest-v95`.
- **Plein écran** (bouton ⛶) : tous les ateliers de chimie et l'atelier des molécules
  (2D, Lewis, 3D…), téléphone et ordinateur ; option « Masquer les textes ».
- **Labo → Chimie → Transformations → Électrons en action** : 8 réactions animées
  (H₂, NaCl, HCl, MgO, NH₄⁺, chloration du méthane, HCl dans l'eau, NH₃ + BF₃).
- Formule semi-développée de plusieurs molécules séparées (« H₂O + 6 CH₄ »).

## Nouveautés de la version 94 — « identité sonore »

- **Bouton 🎵** : thème de Chemistry Quest (cinq notes) qui ouvre la musique, revient dans les
  ambiances et signe chaque grande étape ; bouton « Écouter le thème » (test du haut-parleur).
- **Ambiance selon l'atelier** (activée par défaut, désactivée dès qu'on choisit une ambiance) :
  la musique change au début d'une mesure, avec un passage doux, sans coupure.
- Arrêt automatique de la musique après 15, 30 ou 60 minutes.
- Nouveau fichier **`AUDIO-CREDITS.md`** à la racine : origine et licences de tous les sons, à
  compléter avant d'ajouter toute musique enregistrée. À publier avec les autres fichiers.
- Cache : `chemistry-quest-v94`.

## Nouveautés de la version 93 — « énergie des réactions »

- **Labo → Chimie → Transformations → 💥 Énergie des réactions** : cinq réactions animées
  (H₂ + O₂, méthane, sodium dans l'eau, thermite, poche de froid), étincelle à doser (énergie
  d'activation), jauge d'énergie, eau chauffée, température ; sons d'explosion et de pétillement ;
  comparaison de l'énergie par kilogramme (batterie → fusion D-T).
- Cache : `chemistry-quest-v93`.

## Nouveautés de la version 92 — « le jeu du champ »

- **Labo → Chimie → Chimie appliquée → 🏠 Au quotidien → 🌾 Jeu : le champ** : 3 saisons de mil,
  9 apports (fumier, compost, urée, NPK, DAP, microdose, phosphate de Tahoua, niébé, paillage),
  pluies aléatoires, croissance animée, tonneau de Liebig, pertes d'azote, santé du sol, score.

## Nouveautés de la version 91 — « musique et sons », audit complet

- **Bouton 🎵 Son** dans la barre d'actions : musique de fond et effets sonores, réglés séparément,
  coupés par défaut, choix gardés sur l'appareil. Six ambiances originales composées en direct par
  l'application (Web Audio, aucun fichier, aucune licence, hors connexion) ; la musique se met en
  pause quand l'application passe en arrière-plan et baisse pendant les sons de réussite.
- Effets : liaison et réaction (atelier des molécules), réussite (défis, équations équilibrées,
  parcours), grande étape (parcours terminé), changement d'atelier, étapes des cycles.
- Audit d'interaction : 79 écrans du Labo, plus de 430 boutons et 57 curseurs actionnés un à un en
  français et en arabe (320 px) : aucune erreur, aucun débordement.
- Cache : `chemistry-quest-v91`.

## Nouveautés de la version 90 — « chimie au quotidien »

- **Labo → Chimie → Chimie appliquée → 🏠 Au quotidien** (nouveau groupe), deux onglets :
  - **Eau potable** : 5 étapes d'une station de traitement (décantation, alun, filtration, chlore,
    contrôle) ; part de HOCl efficace selon le pH ; analyse du fluorure, des nitrates et du chlore
    résiduel comparée aux valeurs guides de l'OMS (fluorose, cas de Tibiri) ; désinfection domestique
    à l'eau de Javel selon les consignes du CDC.
  - **Éléments utiles** : fluor, chlore, iode, fer, calcium, sodium, silicium, aluminium, cuivre,
    zinc, lithium, uranium : usages, pourquoi ça marche, précautions, lien vers la fiche de l'élément.
- Cache : `chemistry-quest-v90`.

## Nouveautés de la version 89 — « thermodynamique »

- **Labo → Chimie → Transformations → 🌡 Thermodynamique**, trois onglets :
  - **Enthalpie** : ΔH calculé avec les énergies de liaison (méthane, HCl, ammoniac, eau) et comparé
    aux valeurs mesurées (−802 / −802, −183 / −185, −93 / −92, −482 / −484 kJ/mol).
  - **Entropie** : particules qui se répartissent, nombre de façons et probabilités (sans
    l'explication simpliste du « désordre ») ; exemples de ΔS.
  - **Énergie libre** : ΔG = ΔH − TΔS selon la température, température de basculement (0 °C,
    100 °C, 191 °C, 837 °C), lien avec K ; diamant et glucose : spontané n'est pas rapide.
- Cache : `chemistry-quest-v89`.

## Nouveautés de la version 88 — « métabolisme »

- **Labo → Chimie → Vivant → 🔥 Métabolisme**, deux onglets :
  - **Respiration** : 5 étapes (glucose, glycolyse, oxydation du pyruvate, cycle de Krebs, chaîne
    respiratoire) avec le lieu dans la cellule, l'équation et les compteurs ATP, NADH, FADH₂, CO₂,
    carbones restants (≈ 32 ATP) ; sans oxygène : fermentations lactique et alcoolique (2 ATP).
  - **Photosynthèse** : phase lumineuse et cycle de Calvin ; facteurs limitants (lumière, CO₂,
    température) pour une plante C3 (blé, riz) et une plante C4 (mil, sorgho, maïs).
- Cache : `chemistry-quest-v88`.

## Nouveautés de la version 87 — « équilibres chimiques »

- **Labo → Chimie → Transformations → ⇌ Équilibres**, trois onglets :
  - **Équilibre dynamique** : A ⇌ B, vitesses aller et retour qui deviennent égales, K = k₁/k₂.
  - **Q et K** : H₂ + I₂ ⇌ 2 HI (K = 54 vers 430 °C), sens d'évolution prévu par Q, calcul exact
    de l'équilibre, couleur violette du diiode.
  - **Le Chatelier** : synthèse de l'ammoniac (température, pression, catalyseur, retrait de NH₃) ;
    % de NH₃ calculé (Gillespie-Beattie) et compromis industriel.
- Cache : `chemistry-quest-v87`.

## Nouveautés de la version 86 — « enzymes »

- **Labo → Chimie → Vivant → 🔑 Enzymes**, trois onglets :
  - **Site actif** : la saccharase coupe le saccharose (forme complémentaire) mais pas le lactose
    ni le maltose (spécificité) ; complexe enzyme-substrat, ajustement induit, enzyme régénérée.
  - **Saturation et inhibition** : courbe de Michaelis-Menten (Vmax, Km), inhibiteurs compétitif
    et non compétitif, exemples (malonate, métaux lourds, aspirine).
  - **Température et pH** : enzyme humaine et Taq polymérase, dénaturation ; pepsine, amylase,
    trypsine et leur pH optimal.
- Cache : `chemistry-quest-v86`.

## Nouveautés de la version 85 — « cinétique chimique »

- **Labo → Chimie → Transformations → ⏱ Cinétique**, trois onglets :
  - **Collisions** : simulation de particules A + B → C + D ; température, nombre de particules,
    barrière d'énergie et catalyseur ; compteur de collisions efficaces et courbe de A restant.
  - **Température et Ea** : loi d'Arrhenius (1 collision sur combien est assez énergétique,
    combien de fois plus vite), répartition des énergies, préréglages réfrigérateur / corps / cuisson,
    profil énergétique avec catalyseur.
  - **Concentration et temps** : ordres 0, 1 et 2, temps de demi-réaction, tangente à l'origine.
- Cache : `chemistry-quest-v85`.

## Nouveautés de la version 84 — « du CO₂ à notre assiette »

- **Quatrième parcours guidé** (Labo → 🧭 Parcours → 🌾), 10 étapes qui relient les cycles,
  les glucides et les protéines : carbone de l'air, photosynthèse, glucose, amidon du mil, ATP,
  azote de l'air, niébé, acides aminés, protéines, retour du CO₂ à l'air.
- Cache : `chemistry-quest-v84`.

## Nouveautés de la version 83 — « eau, phosphore, soufre »

- **Labo → Chimie → Nature et cycles → ♻ Cycles** : trois nouveaux onglets.
- **Eau** : suivre une molécule d'eau (évaporation, condensation, pluie, infiltration,
  transpiration, puits…) avec le temps de séjour dans chaque réservoir ; répartition de l'eau
  de la Terre (Shiklomanov / USGS) ; nappes fossiles du Sahel.
- **Phosphore** : suivre un atome de phosphore (roche, engrais, sol, plante, os, mer, sédiment) ;
  toujours au nombre d'oxydation +5 : le cycle le plus lent.
- **Soufre** : suivre un atome de soufre de −2 à +6 (sulfate, plancton, H₂S, pyrite, combustion,
  pluies acides), avec l'équation de chaque étape.
- Cache : `chemistry-quest-v83`.

## Nouveautés de la version 82 — « nature et cycles »

- **Labo → Chimie → Nature et cycles → ♻ Cycles** (nouveau groupe d'ateliers).
- **Carbone** : 7 réservoirs (GIEC) et 11 échanges, chacun avec son équation chimique ;
  flux humains (moyennes 2014-2023 du Global Carbon Budget 2024) distingués des flux naturels.
- **Bilan du CO₂** : où vont nos 10,8 GtC par an ; scénarios jusqu'en 2100 avec un modèle
  simplifié (réponse impulsionnelle du modèle de Berne, valeurs du GIEC), clairement signalé
  comme hypothétique et non officiel.
- **Azote** : suivre un atome d'azote (fixation par le niébé ou par Haber-Bosch, nitrification,
  assimilation, dénitrification, lessivage…) et son nombre d'oxydation ; qui fixe l'azote
  (Fowler et al., 2013).
- Cache : `chemistry-quest-v82`.

## Nouveautés de la version 81 — « une molécule, plusieurs représentations »

- **Labo → Chimie → Structure → 🔭 Visionneuse** : la même molécule en boules et bâtons,
  bâtonnets, filaire, compact ou **surface de potentiel électrostatique** (charges partielles de
  Gasteiger-Marsili, calculées par l'application ; méthode et limites affichées).
- Changer de représentation garde l'orientation ; **comparaison côte à côte** de deux
  représentations, synchronisées (même orientation, même échelle).
- Hydrogènes masquables, symboles, charges partielles δ, flèche du dipôle (moment mesuré et
  moment estimé), **mesure des distances et des angles** en touchant les atomes.
- **Géométries expérimentales** (eau, ammoniac, méthane, CO₂, HCl, méthanal, éthène, benzène :
  valeurs de référence NIST CCCBDB) distinguées des **géométries idéalisées** (modèle VSEPR).
- **Visite guidée de la molécule d'eau** en 8 étapes (formule, Lewis, géométrie, bâtonnets,
  compact, charges et dipôle, potentiel, interactions).
- La visionneuse 3D garde le zoom quand la forme du cadre change (écran tourné, vue partagée).
- Cache : `chemistry-quest-v81`.

## Nouveautés de la version 80 — « le sel et les ions »

- **Troisième parcours guidé** (Labo → 🧭 Parcours → 🧂) : 9 étapes, de l'atome de sodium
  et de chlore à l'influx nerveux (transfert d'électron, loi de Coulomb, cristal, dissolution,
  conductivité, potentiel de repos, potentiel d'action).
- **Charges et cristaux → Ions dans l'eau** : ampoule et conductivité pour l'eau pure, l'eau
  sucrée, l'eau salée (curseur en g/L, loi de Kohlrausch), le vinaigre, le sel solide et fondu.
- **Lipides → Ions et nerfs** : concentrations Na⁺ / K⁺ / Cl⁻, potentiels de Nernst, tension
  de repos (Goldman-Hodgkin-Katz), influx nerveux, canaux Na⁺ bloqués, pompe Na⁺/K⁺ arrêtée.
- Cache : `chemistry-quest-v80`.

## Nouveautés de la version 79 — « molécules actives »

- Chimie → Vivant → **💊 Molécules actives** : vitamine C, vitamine B3 (niacine), dopamine,
  adrénaline, caféine, acide salicylique, aspirine, paracétamol, ibuprofène. Pour chacune :
  formule topologique, formule brute et masse molaire calculées, groupes fonctionnels, rôle,
  lien avec la solubilité et la chiralité ; bouton vers la 3D. Vitamines hydrosolubles et
  liposolubles ; de l'écorce de saule à l'aspirine (estérification). Mention : informations
  éducatives, aucune dose, ne remplace pas un médecin ou un pharmacien.
- Bibliothèque de l'atelier des molécules : 9 molécules ajoutées.

## Nouveautés de la version 78 — « plus léger à l'affichage »

- Mesures (processeur ralenti ×6) : le temps de démarrage se partage entre le calcul de la
  mise en page (≈ 0,5 s) et le JavaScript (≈ 0,6 s). Découper app.js en morceaux ne ferait
  gagner que quelques pour cent, au prix d'un vrai risque (chargement en modules, cache hors
  connexion) : ce découpage n'est donc pas fait pour l'instant.
- Fait à la place, sans risque : les parties de page hors de l'écran (colonne de droite sur
  téléphone, tableau périodique) ne sont plus calculées avant d'être atteintes
  (content-visibility), ce qui allège le démarrage.
- Sur téléphone, toucher un élément du tableau périodique remonte vers son atome.

## Nouveautés de la version 77 — « du carbone à la vie »

- Expérimenter → 🧭 Parcours : choix entre deux parcours (💧 Le fil de l'eau, 🌱 Du carbone à
  la vie), progression de chacun enregistrée à part.
- Nouveau parcours en 9 étapes : atome de carbone → CH₄ (atelier des liaisons, déjà chargé) →
  tétraèdre (VSEPR) → isomères de C₅H₁₂ → chiralité → acides aminés → protéines et dénaturation
  → ADN (G≡C) → ATP. Chaque étape ouvre le bon atelier sur le bon volet ; bouton de retour.

## Nouveautés de la version 76 — « glucides et ATP »

- Chimie → Vivant → **🍬 Glucides et ATP**, en quatre volets : glucose (chaîne ouverte de
  Fischer, cycles α et β de Haworth, 36 % / 64 %, mutarotation) ; liaison glycosidique
  (maltose, lactose, saccharose, condensation et hydrolyse par l'enzyme) ; polysaccharides
  (amidon en hélice, glycogène ramifié, cellulose en fibres liées par liaisons hydrogène) ;
  ATP (structure, dépense ATP → ADP + Pi ≈ 30,5 kJ/mol, recharge par la respiration, NAD⁺ /
  NADH).

## Nouveautés de la version 75 — « lipides et membrane »

- Chimie → Vivant → **🫧 Lipides**, en trois volets :
  - Molécules : acides palmitique, stéarique, oléique, linoléique (chaîne en zigzag, coude cis,
    fusion mesurée), pourquoi les huiles sont liquides ; triglycéride, phospholipide, cholestérol.
  - Auto-assemblage : savon → micelles, phospholipides → bicouche, savon + huile → l'huile
    au cœur des micelles (lavage) ; effet hydrophobe expliqué (pas une liaison).
  - Membrane : bicouche (≈ 5 nm) avec cholestérol et protéine ; O₂, CO₂, éthanol traversent,
    l'eau lentement (aquaporines), glucose et ions ont besoin d'une protéine.

## Nouveautés de la version 74 — « protéines en 3D »

- Chimie → Vivant → Acides aminés → **Protéines** : hélice α (3,6 résidus par tour, liaisons
  hydrogène i → i+4) et feuillet β (trois brins antiparallèles) en 3D, une sphère par acide
  aminé colorée par classe ; curseur de température (dénaturation vers 60 °C), pH extrême,
  solvant ; compteur de liaisons hydrogène intactes ; ponts disulfure de l'insuline
  (A6–A11, A7–B7, A20–B19) ; blanc d'œuf et repliement.

## Nouveautés de la version 73 — « isomères »

- Labo → Chimie → Structure → **⇄ Isomères**, en trois volets :
  - Constitution : C₄H₁₀, C₅H₁₂, C₂H₆O, C₃H₈O, C₄H₈ ; prédiction du nombre d'isomères, formule
    topologique, formule semi-développée, type (chaîne, position, fonction, cycle),
    température d'ébullition mesurée.
  - Cis / trans : but-2-ène Z / E ; on essaie de tourner une extrémité : courbe d'énergie
    (≈ 265 kJ/mol pour casser la liaison π, ≈ 12 kJ/mol autour d'une liaison simple) ;
    propriétés des deux isomères ; vision (rétinal).
  - Chiralité : CHBrClF et son image miroir en 3D, superposition impossible, règle R / S,
    exemples (acides aminés L, carvone, médicaments).

## Nouveautés de la version 72 — « représentations d'une même molécule »

- Construire → Molécule : six représentations de la même molécule, sans la perdre :
  semi-développée (où l'on construit), développée (tous les H et toutes les liaisons), Lewis,
  topologique (zigzag, carbones et H implicites, hétéroatomes notés), Cram (coins pleins et
  hachurés calculés à partir de la géométrie 3D) et 3D (boules et bâtons, compact…).
- Formule semi-développée écrite en ligne (ex. CH₃–CH(OH)–CH₃) pour les molécules sans cycle.
- Pour chaque représentation : « ce qu'elle montre » et « ce qu'elle simplifie » ; rappel que
  les bâtonnets ne sont pas des objets et que les sphères ne sont pas des frontières rigides.

## Nouveautés de la version 71 — « charges et cristaux »

- Labo → Chimie → Structure → **± Charges et cristaux**, en trois volets :
  - Loi de Coulomb : deux charges (−5 à +5 µC), la seconde se fait glisser au doigt ; force
    calculée, flèches d'attraction ou de répulsion, courbe F(r), milieu vide ou eau (εr ≈ 80),
    ordre de grandeur entre Na⁺ et Cl⁻, limite du modèle (la liaison covalente n'est pas
    une simple attraction de charges).
  - Liaison ionique : bilan d'énergie (496, 349, 787 kJ/mol), cristal de NaCl en 3D (compact ou
    ions séparés), pas de « molécule NaCl », propriétés ; couche décalée (le cristal se fend)
    et dissolution (ions entourés de molécules d'eau orientées).
  - Liaison métallique : mer d'électrons animée, tension (courant), choc (malléabilité),
    alliage (plus dur), tableau de 4 métaux.

## Nouveautés de la version 70 — « ADN et ARN »

- Labo → Chimie → Vivant → **🧬 ADN / ARN**, en quatre volets :
  - Nucléotide : base (A, G, C, T, U), sucre (ribose / désoxyribose), 0 à 3 phosphates ;
    nom (nucléoside, AMP, dATP…), masse molaire, purine / pyrimidine, combinaisons
    inhabituelles signalées sans être interdites, rôle des triphosphates (énergie).
  - Double brin : écrire une séquence ; brin complémentaire antiparallèle, liaisons hydrogène
    (A=T 2, G≡C 3), taux de GC, température de fusion estimée ; brin du bas figé pour voir
    une mutation (mésappariement en rouge) ; liaisons covalentes et liaisons H distinguées.
  - Double hélice : animation schématique de l'ADN-B (10,5 paires par tour, 3,4 nm, 2 nm).
  - ARN et code : ARN messager, lecture par codons, acides aminés (code génétique standard),
    codon stop, ADN / ARN polymérases, hélicase, ribosome.

## Nouveautés de la version 69 — « vivant : acides aminés et peptides »

- Labo → Chimie → **Vivant → 🧬 Acides aminés** (nouveau groupe), en trois volets :
  - Acides aminés : les 20 acides aminés protéinogènes (codes à 1 et 3 lettres, classe
    apolaire / polaire / acide / basique, essentiels, masse molaire, chaîne R, rôle) ;
    curseur de pH qui change les groupes (H₃N⁺ / H₂N, COOH / COO⁻, chaîne latérale), courbe de
    charge nette, point isoélectrique calculé (Henderson-Hasselbalch), charges locales.
  - Peptides : construire une chaîne en touchant les acides aminés ; liaisons peptidiques,
    H₂O libérées, extrémités N et C, masse molaire, cystéines, charge et pI selon le pH ;
    exemples : chaînes A et B de l'insuline humaine.
  - Protéines : structures primaire à quaternaire, dénaturation, covalent ou faible.
- Bibliothèque : alanine ajoutée.

## Nouveautés de la version 68 — « audit général et parcours guidé »

- Audit automatique de 55 écrans × 3 langues à 320 px : aucune erreur JavaScript ni console,
  aucun texte « undefined / NaN », aucun débordement, aucun bouton sans nom ; dictionnaires
  FR / EN / AR complets (982 clés chacun). Mesures de performance (processeur ralenti ×6).
- Expérimenter → **🧭 Parcours** « Le fil de l'eau » : 8 étapes (atome d'oxygène, liaisons,
  forme, polarité, forces, glace, dissolution, réaction). Chaque étape ouvre le bon atelier
  déjà réglé (H₂O, forme AX₂E₂, polarité de H₂O, éthène…), puis pose une question expliquée.
  Un bouton flottant « revenir au parcours » ; progression enregistrée sur l'appareil.
- Chimie : les 10 ateliers sont regroupés en Structure / Transformations / Solutions et
  conditions.
- Atelier des molécules : dessin vide qui indique l'élément à poser ; en mode Sélectionner, le
  glisser au doigt ne fait plus défiler la page.

## Nouveautés de la version 67 — « atelier des molécules : manipuler et faire réagir »

- Corrections : « Ajouter » ajoute vraiment l'élément choisi (à l'atome sélectionné, ou au
  dernier atome libre) ; « Changer » et « Effacer » agissent sur l'atome sélectionné ; nouvel
  outil « Sélectionner » (toucher = sélectionner, glisser = déplacer l'atome sur le dessin) ;
  en 3D, toucher un atome le sélectionne et les outils fonctionnent aussi ; atomes plus faciles
  à attraper du doigt (petites sphères, H, mode filaire), y compris pour « Déplacer les atomes à
  la main » ; vues ramenées à Plan 2D / Lewis / 3D (le style 3D se choisit sous la vue, sans
  contradiction avec l'onglet).
- Groupes à greffer : –CH₃, –OH, –NH₂, –Cl, –CHO, –COOH, –C₆H₅.
- Réactions : addition sur C=C / C≡C (H₂, Br₂, Cl₂, HBr, HCl, H₂O, règle de Markovnikov),
  substitution (alcanes à la lumière, cycle aromatique avec catalyseur, alcool + HBr),
  élimination (déshydratation d'un alcool), oxydation (alcool → aldéhyde / cétone, aldéhyde →
  acide), combustion (équation équilibrée). Équation, conditions, explication, produit reconnu,
  nouveaux atomes mis en évidence ; « ↶ » annule. 13 molécules ajoutées à la bibliothèque.

## Nouveautés de la version 66 — « forces entre molécules »

- Labo → Chimie → **🧲 Forces**, en trois volets :
  - Liquide animé : simulation de particules (attraction de type Lennard-Jones, thermostat)
    pour CH₄, H₂S, éthanol et eau ; curseur de température de −200 à 150 °C ; l'état (solide,
    liquide, gaz) suit les températures de fusion et d'ébullition mesurées ; forces présentes.
  - Ébullition : propane, méthoxyméthane, éthanol (masses presque égales) avec prédiction ;
    série des alcanes CH₄ → C₈H₁₈ (forces de London), pentane / néopentane.
  - La glace flotte : réseau hexagonal ouvert de la glace et eau liquide, masses volumiques,
    92 % immergé, et « et si la glace coulait ? ».

## Nouveautés de la version 65 — « polarité »

- Labo → Chimie → **δ± Polarité**, en trois volets :
  - Liaison : deux atomes au choix (électronégativités de Pauling), Δχ, nuage d'électrons
    déplacé, δ+ / δ−, liaison apolaire, polaire ou ionique (seuils indicatifs).
  - Molécule : 12 molécules (HCl, HF, CO₂, H₂O, BF₃, SO₂, NH₃, CH₄, CCl₄, CH₃Cl, CHCl₃, XeF₄),
    prédiction, flèches de liaison qu'on additionne bout à bout (animation), résultante ou
    Σ = 0, rotation, moment dipolaire mesuré.
  - Expériences : filet d'eau dévié par une règle chargée (et pas le cyclohexane) ; « qui se
    dissout dans quoi » (sel, sucre, huile, diiode × eau, cyclohexane) avec prédiction.

## Nouveautés de la version 64 — « forme des molécules »

- Labo → Chimie → **📐 Formes** (VSEPR) : on règle le nombre d'atomes liés (2 à 6) et de
  doublets non liants ; la molécule apparaît en 3D (rotation, nuages translucides pour les
  doublets non liants, affichables ou non). Les 13 formes AXₙEₘ usuelles, l'angle idéal, un
  exemple réel avec son angle mesuré (CO₂, BF₃, SO₂, CH₄, NH₃, H₂O, PCl₅, SF₄, ClF₃, XeF₂,
  SF₆, BrF₅, XeF₄), pourquoi les doublets non liants resserrent les angles, et un mode défi.
- Depuis l'atelier des liaisons, une molécule terminée propose « Prévoir sa forme », qui
  ouvre directement sa forme VSEPR.

## Nouveautés de la version 63 — « atelier des liaisons »

- Labo → Chimie → **e⁻ Liaisons** : 12 molécules (H₂, Cl₂, HCl, H₂O, NH₃, CH₄, O₂, N₂, CO₂,
  HCN, C₂H₄, C₂H₂). Chaque atome arrive avec ses électrons de valence (points dorés =
  célibataires, gris = doublets) ; on touche deux atomes pour mettre deux électrons en
  commun (doublet liant), jusqu'à la triple liaison ; on touche une liaison pour la retirer.
  Compteur par atome (8 ✓, 2 ✓ pour H), bilan des doublets, détection des impasses,
  vérification « électrons de valence = 2 × doublets », affichage points ou traits, prédiction
  du nombre de liaisons, et bouton vers la molécule en 3D.

## Nouveautés de la version 62 — « Et si… ? »

- Enquêtes → **💭 Et si… ?** : trois expériences de pensée. On prédit d'abord, puis on
  manipule : (1) l'atome agrandi à la taille d'un ballon, d'une salle, d'un stade ou de 1 km
  (H ou Au), puis « et si on supprimait le vide ? » (étoiles à neutrons) ; (2) les
  températures d'ébullition des hydrures (groupes 14 et 16) et l'eau sans liaisons hydrogène
  (≈ −90 °C par extrapolation) ; (3) l'électron classique qui tombe en spirale en 16 ps,
  avec son spectre continu, comparé à l'atome quantique stable et à ses raies. Chaque résultat
  porte une étiquette : mesuré, extrapolation, hypothétique ou calcul classique contredit.
  Enregistrable dans le carnet de laboratoire.

## Nouveautés de la version 61 — « le parcours des modèles »

- Enquêtes → **🕰 Parcours des modèles** (ouvert en premier) : frise Dalton (1808), Thomson
  (1904), Rutherford (1911), Bohr (1913), Sommerfeld (1916), modèle quantique (1926). Pour
  chacun : le modèle, ce qu'il explique, une question à choix (quelle observation l'a mis
  en difficulté ?), puis ses limites ; bouton « Voir ce modèle en 3D » qui ouvre l'atome
  dans l'espace Explorer avec le bon modèle.

## Nouveautés de la version 60 — « l'enquête de Bohr »

- Enquêtes → **1913 · Bohr** : même démarche en 7 étapes. Spectre observé de l'hydrogène ;
  l'élève fait sauter l'électron entre les niveaux n = 1 à 6 (émission : photon coloré,
  ultraviolet ou infrarouge) ou envoie une lumière d'énergie choisie (absorption « tout ou
  rien », ionisation) ; il reconstruit son propre spectre jusqu'à retrouver les 4 raies de
  Balmer (656, 486, 434, 410 nm). Conclusion, limites, carnet de laboratoire.

## Nouveautés de la version 59 — « l'enquête de Rutherford »

- Expérimenter → **🔍 Enquêtes** : l'expérience de la feuille d'or (Geiger et Marsden) menée
  selon les 7 étapes de la démarche scientifique (observer, question, hypothèse, expérience,
  résultats, conclusion, limites). Atome de Thomson ou de Rutherford, métal, énergie,
  largeur du faisceau, épaisseur ; trajectoires animées ; comptages de 1 000 ou 100 000
  particules calculés avec la formule de Rutherford (≈ 1 sur 26 000 renvoyée vers l'arrière
  pour 0,4 µm d'or à 5 MeV).
- **Carnet de laboratoire** : question, hypothèse, résultat et conclusion enregistrés sur
  l'appareil (politique de confidentialité mise à jour).

## Nouveautés de la version 58 — « l'atelier des équations »

- Laboratoire de réactions → **⚖ Équations** (ouvert en premier) : 11 réactions (synthèses,
  combustions, décompositions, substitution). L'élève ajoute ou retire des molécules, voit les
  modèles et le compte des atomes et de la masse des deux côtés ; une fois l'équation
  équilibrée, il regarde les atomes se réarranger (ligne du temps) et retrouve la loi de
  Lavoisier. Indice disponible, compteur de réactions réussies.

## Nouveautés de la version 57 — « de vraies solutions et l'identité des ions »

- Oxydoréduction : la solution se choisit par son nom (sulfate de cuivre(II), sulfate de
  fer(II), chlorure de fer(III), nitrate d'argent, etc.). Nouveau couple **Fe³⁺/Fe²⁺** : le
  cuivre réagit avec le fer(III) sans dépôt de métal.
- **Carte d'identité de l'ion** : couleur en solution et test de reconnaissance à déclencher
  dans un tube à essai (précipité coloré avec la soude, chlorure pour l'argent, BBT pour H⁺).

## Nouveautés de la version 56 — « acides, bases et oxydoréduction »

- **🧪 Acides, bases, pH** : 10 espèces (acides forts et faibles, sel neutre, bases faibles et
  fortes), concentration de 10⁻⁵ à 1 mol/L, bouton « Diluer 10 fois » ; pH, nature, taux de
  dissociation, pKa, couleur des trois indicateurs, comparaison de deux solutions.
- **⚡ Oxydoréduction** : une lame de métal (7 métaux) à plonger dans la solution de son choix
  (8 ions dont H⁺) avec prédiction ; réaction animée (dépôt, changement de couleur, bulles)
  ou « rien ne se passe » avec l'explication ; équation équilibrée, demi-équations, échelle
  des couples. **Pile** à monter : deux électrodes au choix, circuit à fermer, tension,
  anode, cathode, sens des électrons.

## Nouveautés de la version 55 — « température et pression »

- Laboratoire de réactions → **🌡 Température et pression** : deux curseurs (−40 à 200 °C,
  0,1 à 5 atm) et des situations prêtes (conditions normales, laboratoire, Niamey en avril,
  sommet de l'Everest, autocuiseur).
  - **L'eau** : état solide, liquide ou gazeux animé au niveau des molécules, température
    d'ébullition selon la pression.
  - **Le pH** : pKe, pH neutre et pH d'une eau pure, d'un acide fort ou d'une base forte selon
    la température (« pH = 7 » n'est neutre qu'à 25 °C).
  - **Un gaz** : volume et volume molaire (P·V = n·R·T), piston et particules animés.
  - Trois **défis** à réussir en trouvant soi-même les réglages.

## Nouveautés de la version 54 — « explorer sans limite »

- **Carnet de découvertes** (Construire → Molécule et Construire → Noyau) : chaque molécule
  valide et chaque noyau lié construits par l'élève s'ajoutent automatiquement, sans limite
  pratique (300 par liste), avec un message « Nouvelle découverte ». On rouvre une découverte
  d'un toucher. Gardé sur l'appareil uniquement (politique de confidentialité mise à jour).
- **🎲 Découvrir au hasard** : un bouton, sous les espaces, emmène vers un élément, une
  molécule, un noyau ou une expérience tirés au sort.

## Nouveautés de la version 53 — « à toi de verser » (titrage acide-base)

- Laboratoire de réactions → **Titrage acide-base** : l'élève verse lui-même la soude
  (maintenir pour verser, +1 goutte, +1 mL) dans un acide fort ou faible ; la couleur de
  l'indicateur (BBT, phénolphtaléine, hélianthine), le pH-mètre et **sa** courbe de titrage
  réagissent en direct. Prédiction du pH à l'équivalence, verdict sur le choix de l'indicateur,
  calcul de la concentration. **Concentration inconnue** : un défi tiré au hasard, à résoudre
  en lisant Vₑ sur sa propre courbe.
- **Nouveautés** : en bas de page, un journal montre ce que chaque version a apporté.
  À chaque version, ajouter une ligne dans CHANGELOG (fichier source).

## Nouveautés de la version 52 — « la fission en 3D »

- Onglet Fission du réacteur : **animation 3D étape par étape** (modèle de la goutte
  liquide) avec la ligne du temps commune : neutron incident, absorption, allongement du
  noyau, col, scission en deux fragments inégaux, fragments et neutrons qui s'éloignent.
  Chaque nucléon est suivi du début à la fin ; les nombres de protons et de neutrons de
  chaque fragment sont exacts pour les 3 voies proposées. Rotation et zoom à tout moment.
- Étiquetée « animation pédagogique » ; l'ancienne scène 2D et le bilan restent en dessous.

## Nouveautés de la version 51 — « l'estérification en 3D »

- Dans le laboratoire de réactions (Expérimenter → ⚗ Réactions), le bilan des liaisons est
  maintenant une **scène 3D** construite à partir des vraies molécules choisies (les 24
  combinaisons acide × alcool) : les réactifs, l'arrivée de l'alcool par le côté du groupe
  carboxyle, les liaisons qui se rompent (rouge) et se forment (vert), l'eau qui s'éloigne,
  puis l'ester. On fait tourner et zoomer la scène à tout moment.
- **Contrôleur d'animation réutilisable** : lecture, pause, étape précédente / suivante,
  curseur de progression avec repères, 5 étapes nommées, vitesse ×0,5 / ×1 / ×2, lecture en
  boucle. Il servira aux autres animations.
- **Marquage ¹⁸O** visible en 3D (l'oxygène de l'alcool, en orange, reste dans l'ester).
- Étiquette claire : animation pédagogique (bilan des liaisons), et non simulation calculée.
  Sans WebGL, l'animation 2D précédente est utilisée.

## Nouveautés de la version 50 — « le noyau en vraie 3D »

- Le **constructeur de noyaux** (Construire → Noyau, et l'onglet Noyau du réacteur) utilise
  maintenant le moteur 3D : rotation au doigt, zoom par pincement, Recentrer, Réinitialiser,
  rotation automatique.
- **Mouvement des nucléons** : ils frémissent en permanence autour de leur place ; avec les
  quarks affichés, chaque quark bouge à l'intérieur de son nucléon sans pouvoir en sortir
  (confinement).
- **Vue éclatée** : un curseur écarte les nucléons (jusqu'à ×2,4) pour voir l'intérieur du
  noyau et compter protons et neutrons.
- **Sélection** : toucher un nucléon affiche « proton : charge +1, quarks u, u, d » ou
  « neutron : charge 0, quarks u, d, d » ; toucher un quark affiche sa charge (+2/3 ou −1/3)
  et explique sa « couleur » (charge de l'interaction forte).
- Léger désordre dans la position des nucléons : un noyau n'est pas un cristal. Sans WebGL,
  l'ancienne vue reste utilisée.

## Nouveautés de la version 49 — « les molécules en mouvement »

- Dans la vue 3D d'une molécule, un panneau **« Mettre en mouvement »** :
  - **Agitation thermique** : les liaisons s'allongent et se raccourcissent, les angles
    s'ouvrent et se ferment ; un curseur de température (20 à 1 200 K) règle l'intensité
    (mouvement ralenti et agrandi, comme l'écran le précise).
  - **Déplacer les atomes à la main** : on saisit un atome et on le tire ; les liaisons se
    comportent comme des ressorts et entraînent les voisins ; au relâchement, la molécule
    retrouve ses longueurs et ses angles. Les liaisons ne se cassent pas sans réaction.
  - **Tourner autour d'une liaison** : en touchant une liaison simple, un curseur fait tourner
    une partie de la molécule (conformations). Pour une double liaison, la rotation est
    refusée avec l'explication de l'isomérie cis/trans ; dans un cycle, aussi.
  - **Géométrie d'origine** remet la molécule dans sa forme de départ.

## Nouveautés de la version 48 — « les couleurs des atomes »

- Sous la vue 3D d'une molécule, une **légende des couleurs** (code CPK) liste les éléments
  présents et leur nombre d'atomes ; toucher un élément fait ressortir tous ses atomes.
- Explication : un atome n'a pas de couleur ; c'est une convention internationale des modèles
  moléculaires pour reconnaître les éléments.
- La fiche des éléments H, C, N, O, S, P, F, Cl, Br et I indique leur couleur dans les modèles
  moléculaires.

## Nouveautés de la version 47 — « le moteur 3D » (phases 1 et 2 du cahier 3D)

- **Vraie 3D (WebGL, three.js)** dans l'atelier des molécules (Construire → Molécule →
  « Boules et bâtons » ou « Compact ») : la molécule est construite à partir de données
  (atomes, liaisons, coordonnées), pas d'une image. Rotation au doigt ou à la souris, zoom
  (pincement, molette, boutons ＋ / －), déplacement (deux doigts ou clic droit), Recentrer,
  Réinitialiser, Rotation auto.
- **Quatre représentations** du même objet : boules et bâtons, bâtonnets, compact
  (van der Waals), filaire (en plus du plan 2D et de Lewis).
- **Sélection** distincte de la rotation (appui bref) : un atome affiche son élément, ses
  liaisons, ses doublets non liants et sa géométrie, avec un lien vers la fiche de l'élément ;
  une liaison affiche son type et sa longueur de référence.
- **Sobriété** : le moteur (fichier viewer3d.js, ≈ 500 Ko) n'est téléchargé qu'à la première
  ouverture d'une vue 3D, puis gardé pour le hors connexion ; l'image n'est redessinée que
  lorsqu'elle change ; qualité réduite automatiquement sur les appareils modestes ; si le
  navigateur n'a pas WebGL, l'ancien affichage 3D simplifié prend le relais.
- **Licences** : nouveau fichier REGISTRE-LICENCES.md (composants intégrés, données,
  références étudiées non intégrées, séparation des couches) ; three.js ajouté à
  THIRD-PARTY-NOTICES.txt. **Publier aussi viewer3d.js** avec les autres fichiers.

## Nouveautés de la version 46 — « le laboratoire de réactions chimiques » (estérification)

- Nouvel onglet **⚗ Réactions** dans Expérimenter. Première expérience : l'**estérification**
  et l'**hydrolyse** de l'ester. 4 acides carboxyliques × 6 alcools (primaires, secondaire,
  tertiaire) : équation en formules semi-développées, nom de l'ester, odeur quand elle est
  connue (banane, ananas, rhum, poire, pomme…), passerelles vers l'atelier des molécules.
- **Liaisons rompues et formées** animées, avec un curseur pour examiner chaque étape, et
  l'expérience historique du **marquage ¹⁸O** (l'oxygène de l'alcool se retrouve dans l'ester).
- **Conditions** : température (chauffage à reflux), catalyseur H⁺, quantités d'acide et
  d'alcool, élimination de l'eau ; 5 scénarios prêts. **Prédiction** du rendement avant de
  lancer, puis verdict.
- **Vue microscopique** du mélange : les molécules réagissent, et continuent de réagir dans
  les deux sens à l'équilibre (équilibre dynamique). **Courbe** de la quantité d'ester sur
  10 heures avec la ligne d'équilibre, comparaison de 3 courbes, Qr comparé à K, rendement.
- **Profil énergétique** (le catalyseur abaisse l'énergie d'activation, ΔH ≈ 0),
  **mécanisme** en 4 étapes pour aller plus loin, consignes de sécurité, limites du modèle.

## Nouveautés de la version 45 — « la réaction en chaîne »

- Nouvel onglet **« En chaîne »** du réacteur nucléaire (Expérimenter → ☢), aussi accessible
  depuis l'onglet Fission. On règle le matériau fissile (²³⁵U ou ²³⁹Pu), le modérateur (eau,
  graphite, aucun), la taille du cœur et l'enfoncement des barres de contrôle ; l'application
  calcule le **facteur de multiplication k** et le régime (sous-critique, critique,
  surcritique), et montre le devenir d'un neutron (fission, fuite, capture, absorption).
- **Prédiction** avant de lancer (s'éteindre, se maintenir, s'emballer), puis comparaison
  avec le résultat. Démarrer, pause, génération par génération, vitesse ×0,5 / ×1 / ×2,
  nouvel essai.
- **Arbre de propagation** (une chaîne, vue microscopique) : toucher une fission montre la
  lignée de neutrons qui l'a déclenchée. **Courbe** du nombre de fissions par génération
  (vue globale, échelle logarithmique), avec jusqu'à 3 courbes gardées pour comparer.
  Compteurs : générations, fissions, énergie libérée (MeV et joules).
- Explications : conditions d'entretien, masse critique, rôle des neutrons retardés,
  différence entre réacteur et bombe, limites de la simulation.

## Nouveautés de la version 44 — « les espaces et les passerelles »

- **Quatre grands espaces** en haut de l'application : **Explorer** (un élément, son atome,
  ses isotopes, ses ions, sa fiche), **Construire** (sous-onglets **Noyau** et **Molécule**),
  **Expérimenter** (Labo de l'atome, Labo du tableau, réacteur nucléaire) et **Défis**.
  Construire se souvient du dernier constructeur utilisé. Nouveau lien direct : `?mode=nuc`.
- **Passerelles** : sous la fiche de chaque élément, les molécules de la bibliothèque qui le
  contiennent, son noyau à construire et les réactions nucléaires où il intervient ; dans
  l'atelier des molécules, les atomes de la molécule ; dans le constructeur de noyaux, les
  réactions de ce noyau ; dans le réacteur, chaque noyau de l'équation s'ouvre dans le
  constructeur. Un toucher suffit pour passer d'une notion à l'autre.
- Base pour les modules à venir : chaque nouveau module (réactions chimiques, genèse de la
  matière, entropie…) se range dans un espace et se relie aux autres par des passerelles.

## Nouveautés de la version 43 — « laboratoire nucléaire 3D » (1re partie)

- **Constructeur de noyaux en 3D** (Labo → ☢ → onglet « Noyau ») : ajouter ou retirer des
  protons et des neutrons un par un, faire tourner le noyau au doigt, zoomer (×1, ×1,7, ×2,6),
  **voir les quarks** de chaque nucléon (u, u, d pour le proton ; u, d, d pour le neutron, avec
  leurs charges de couleur). L'application identifie l'élément et l'isotope, explique la
  différence « changer de protons = changer d'élément / changer de neutrons = autre isotope »,
  et indique la stabilité (stable, radioactif naturel, radioactif avec α/β⁻/β⁺, non lié).
  Charge, N/Z, énergie de liaison, liaison par nucléon, défaut de masse, masse du noyau, E = Δm·c².
- **Fusion réaliste** : les noyaux ne fusionnent plus automatiquement. Diagramme de la barrière
  électrique (coulombienne) et de l'interaction forte, curseur d'énergie avec la température
  équivalente (cœur du Soleil, étoile géante, ITER, accélérateur), probabilité de franchir la
  barrière par effet tunnel, collisions qui rebondissent ou fusionnent au hasard selon cette
  probabilité, et statistique sur 1 000 collisions dans le gaz. Notes sur p + p (interaction
  faible) et la triple alpha.
- **Explosion** plus visible : onde de choc et étincelles proportionnelles à l'énergie libérée
  (fusion, fission, désintégration). Fission : le noyau composé excité apparaît dans l'équation
  (n + ²³⁵U → ²³⁶U* → …).

## Nouveautés de la version 42 — « soutien discret »

- La section « Soutenir Chemistry Quest » est désormais **repliée** : on voit le cœur, le
  titre et la phrase d'invitation, puis un bouton « Clique ici pour voir comment tu peux
  soutenir ». Les logos Wave, NITA et AMANA et les numéros n'apparaissent qu'après ce clic
  (un second clic les masque). Toujours absente de la version Google Play.

## Nouveautés de la version 41 — « laboratoire numérique et amélioration continue »

- **Quatre représentations** dans l'atelier des molécules : plan 2D, **Lewis** (hydrogènes
  explicites et doublets non liants en paires de points), **boules et bâtons** (3D VSEPR) et
  **modèle compact** (chaque atome à son rayon de van der Waals, pour voir l'encombrement).
- **Statut scientifique** de chaque molécule : « connue et documentée » (bibliothèque),
  « valide dans le modèle — à vérifier dans la littérature », ou « non valide » (valence
  dépassée), avec des **alertes de plausibilité** : petit cycle tendu, liaison O–O (peroxyde),
  triple liaison dans un petit cycle, cumulène, liaison N–N.
- **Bouton « Signaler une erreur ou suggérer »** (atelier et bas de page) : il prépare un
  message (version, écran, molécule) envoyé par le WhatsApp ou l'e-mail de l'utilisateur,
  seulement s'il l'envoie. Aucune collecte automatique ; chaque suggestion est vérifiée avant
  intégration. La politique de confidentialité l'explique (FR/EN/AR).

## Nouveautés de la version 40 — « l'atelier des molécules » (étape C1)

- **Nouvel onglet « Molécules »** : un constructeur atome par atome (C, H, O, N, S, Cl, F, Br,
  I, P) avec quatre outils (ajouter, lier, changer, effacer), annuler, gabarit de cycle à 6.
  Les hydrogènes sont complétés automatiquement ; un atome qui a trop de liaisons est entouré
  en rouge avec l'explication.
- **Analyse en direct** : nom (si la molécule est connue), formule brute, masse molaire,
  insaturations, famille (alcane, alcène, alcyne, cycloalcane, aromatique, alcool
  primaire/secondaire/tertiaire, phénol, éther, aldéhyde, cétone, acide, ester, amine, amide,
  nitrile, dérivé halogéné, thiol, sulfure) et groupes fonctionnels repérés.
- **Forme 3D** (théorie VSEPR) que l'on fait tourner au doigt, avec la forme et l'angle de
  chaque atome central (eau coudée ≈ 104,5°, ammoniac pyramidal, méthane tétraédrique…).
- **Bibliothèque** de 35 molécules et **9 défis** (eau, CO₂, méthane, ammoniac, éthène,
  éthanol, isomère de l'éthanol, acide acétique, benzène).
- Moteur réutilisable pour toute la suite de la chimie organique (étapes C2 à C8).

## Nouveautés de la version 39 — « le réacteur nucléaire »

- **Labo → onglet « Réactions »**, un établi interactif à trois volets :
  - **Fusion** : l'élève choisit lui-même 2 ou 3 noyaux (p, n, ²H, ³H, ³He, ⁴He, ⁶Li, ⁷Li,
    ¹²C, ¹⁴N, ¹⁶O, ⁵⁶Fe) ou une réaction célèbre (chaîne proton-proton du Soleil, D-T d'ITER,
    triple alpha, Cockcroft-Walton…). Animation, énergie libérée Q, défaut de masse Δm et
    E = mc². Une combinaison libre donne le « noyau composé » (estimation signalée) ; au-delà
    du fer, la fusion absorbe de l'énergie.
  - **Fission** : n + ²³⁵U ou ²³⁹Pu → deux fragments + neutrons, énergie (≈), réaction en chaîne.
  - **Désintégration** : 11 noyaux célèbres (¹⁴C, ³H, ⁴⁰K, ⁶⁰Co, ¹³¹I, ¹³⁷Cs, ¹⁸F, ²²²Rn,
    ²²⁶Ra, ²³⁸U, ²³⁹Pu) avec demi-vie, usage réel et bouton « Voir cet atome ».
- Module évolutif : noyaux et réactions sont des listes de données ; ajouter une réaction =
  ajouter une ligne.

## Nouveautés de la version 38 — « l'énergie du noyau »

- **Énergie du noyau** (partie Noyau) : énergie de liaison de l'isotope affiché (valeur
  mesurée pour une vingtaine de noyaux, sinon estimation par la formule de Weizsäcker,
  signalée par « ≈ »), comparaison avec une liaison chimique, et courbe de l'énergie de
  liaison par nucléon (sommet au fer : fusion et fission expliquées).
- **« Former le noyau »** : les nucléons arrivent un à un, éclair, et l'énergie libérée
  s'affiche en MeV.
- **« Observer la désintégration »** (isotopes instables) : β⁻ (neutron → proton, électron
  et antineutrino éjectés), β⁺ (proton → neutron, positon et neutrino) ou α (noyau d'hélium
  éjecté) ; l'atome devient ensuite le noyau « fils » (ex. oxygène 19 → fluor 19,
  uranium 238 → thorium 234). Mode de désintégration simplifié, indiqué comme tel.
- **Labo du tableau périodique** : 8 nouvelles enquêtes (périodes, gaz nobles,
  halogènes, alcalino-terreux, métaux de transition, carbone et silicium, terres rares,
  la case vide de Mendeleïev). La recherche est disponible aussi dans le Labo.

## Nouveautés de la version 37 — « le Labo »

- **Nouvel onglet « Labo »** (entre Explorer et Défi) : 8 activités guidées sur l'atome
  (identité, isotopes, deutérium, ions Na⁺, Cl⁻, Ca²⁺, familles, noyaux instables).
  Chaque activité suit la démarche scientifique : ① prédiction, ② expérience (l'élève
  manipule l'atome avec les commandes habituelles, l'objectif est vérifié en direct),
  ③ observation (avec retour sur la prédiction), ④ « Pourquoi ? ».
- Bandeau de mission en bas de l'écran pendant l'expérience, animation de réussite,
  progression (étoiles) gardée sur l'appareil. Lien direct : `?mode=labo`.
- Politique de confidentialité mise à jour (3 langues) : la liste des activités réussies
  est gardée sur l'appareil, comme la langue et les éléments explorés.

## Nouveautés de la version 36 — « vue pédagogique enrichie »

- **Nucléons en relief** : protons et neutrons dessinés comme de petites sphères éclairées.
- **Vitesse et pause** : un curseur (de 0 à ×3) et un bouton pause sous l'atome, pratiques
  pour expliquer en classe. Au repos et en pause, l'animation ne consomme plus rien.
- **Vraie échelle** : le noyau est réduit 100 fois pour montrer que l'atome est presque vide ;
  en zoomant au maximum, on le retrouve (avec ses quarks). Une phrase rappelle qu'il reste
  encore trop gros par rapport à la réalité.
- **Image** : enregistre l'atome affiché en PNG 1200 × 1200 (nom de l'élément et du modèle,
  adresse de l'application) ; sur téléphone, ouvre le partage (galerie, WhatsApp…).
- **Couches K, L, M… avec leur nombre d'électrons** aussi dans la vue pédagogique.
- Correction : au zoom, le noyau restait légèrement décalé du centre pendant son battement.

## Nouveautés de la version 35 — « les orbitales »

- **Nouveau modèle « Orbitales »** (7e bouton) : la forme réelle de chaque orbitale s, p, d, f,
  calculée pour l'atome d'hydrogène (nuage de points tiré selon |ψ|²). On choisit la
  sous-couche (1s, 2p, 3d…) parmi celles de l'élément, puis l'orbitale (pz, dxy, fz³…).
  Deux couleurs = signe de la fonction d'onde ; les zones vides sont les nœuds. On peut le
  faire tourner au doigt et zoomer.
- Fin de la phase A de la feuille de route.

## Nouveautés de la version 34 — « solidité »

- **Couche externe** : un bouton sous l'atome met en valeur les électrons de la couche la plus
  éloignée du noyau (avec leur nombre et une phrase d'explication).
- **Stabilité du noyau (carte N–Z)** dans la partie « Noyau » : les isotopes présents dans la
  nature, la droite N = Z et l'isotope affiché, avec une phrase qui dit s'il est stable,
  radioactif naturel, ou instable (trop ou trop peu de neutrons).
- **Polices intégrées** : plus aucune requête vers Google. L'application a le même aspect hors
  connexion, se charge mieux sur les réseaux lents, et la politique de confidentialité est mise à
  jour (3 langues). Nouveaux fichiers : `fonts.css`, `OFL-polices.txt` et 22 fichiers `font-….woff2`.
- **`.nojekyll`** : fichier vide (son nom commence par un point) qui garantit que GitHub Pages
  publiera plus tard le dossier `.well-known` (nécessaire à l'application Android). Certains
  téléphones cachent les fichiers dont le nom commence par un point : s'il n'apparaît pas dans
  ton dépôt après l'envoi, crée-le dans GitHub avec « Add file → Create new file », nom
  `.nojekyll`, contenu vide.

## Nouveautés de la version 33 — « les modèles de l'atome »

- **Sélecteur de modèles** au-dessus de l'atome : vue pédagogique (par défaut), Thomson 1904,
  Rutherford 1911, Bohr 1913, Sommerfeld 1916 et quantique 1926. Chaque modèle a son dessin
  et une phrase qui dit ce qu'il explique et ses limites (en français, anglais et arabe).
  Le modèle choisi reste actif quand on change d'élément.
- **Version Play Store** : lancée avec `?source=play`, l'application masque la section
  Soutien (règles de paiement de Google Play). Le site web garde la section.
- **Lien « Confidentialité »** en bas de l'application, vers la politique dans la bonne langue.

## Nouveautés de la version 32 — « fluidité »

- **Atome beaucoup plus fluide sur les téléphones modestes** (mesuré avec un processeur
  ralenti ×4) : zoom jusqu'aux quarks 2 à 3 fois plus fluide (oganesson : 8 → 19 images/s ;
  fer : 12 → 37 images/s ; carbone : 26 → 56 images/s), rotation du doigt sur les gros noyaux
  ≈ 40 % plus fluide, réaction aux boutons de zoom ≈ 2 fois plus rapide.
- Comment : lueurs dessinées en dégradés au lieu de filtres de flou, lettres u/d des quarks
  dessinées en tracés, seuls les éléments visibles et réellement modifiés sont mis à jour,
  cadence de 30 images/s au repos pour les gros atomes (60 pendant un geste), animation en
  pause quand l'atome n'est pas à l'écran (économie de batterie).
- Apparence inchangée.

## Nouveautés de la version 31

- **Section Soutien refaite** : les trois logos tiennent toujours sur une seule ligne
  (même sur un petit téléphone) ; un toucher révèle le numéro dans une carte avec un
  bouton « Copier » (qui fonctionne aussi sur les navigateurs anciens).
- **Partager** (bouton en haut de l'app) : QR code, copie du lien, partage natif du
  téléphone, WhatsApp, Telegram, Facebook, e-mail, et une **affiche PNG** (QR + titre)
  à envoyer ou à imprimer. On peut partager l'application, les défis, ou **l'atome en
  cours** (élément, ion et isotope compris).
- **Installer** (bouton en haut) : une fenêtre détecte l'appareil (Android, iPhone/iPad,
  Windows, Mac, Linux, Chromebook) et le navigateur (Chrome, Edge, Safari, Firefox,
  Samsung Internet…) et affiche le bon mode d'emploi ; sur Chrome/Edge/Android, le
  bouton d'installation natif est utilisé quand le navigateur le propose.
- **Recherche d'un élément** par nom, symbole ou numéro (français, anglais, arabe).
- **Langue** : détectée à la première visite, puis mémorisée ; la progression (éléments
  explorés) est mémorisée aussi, sur l'appareil seulement.
- **Mises à jour fiables** : quand tu publies une nouvelle version, les utilisateurs voient
  un bandeau « Nouvelle version disponible — Actualiser » (le service worker compare les
  fichiers en arrière-plan), ce qui évite de rester sur une ancienne version en cache.
- **Liens profonds** : `https://chimie.kotchami.com/?z=26&q=3&n=31&l=ar` ouvre directement
  le fer, ion Fe³⁺, 31 neutrons, en arabe. `?mode=defi` ouvre les défis. `?l=fr|en|ar`
  fixe la langue. Des raccourcis « Défis » et « Explorer » apparaissent aussi quand on
  appuie longuement sur l'icône installée (Android, Windows).
- **Politique de confidentialité** (`confidentialite.html`) en trois langues, prête pour la
  Play Console. Le service worker la sert telle quelle : elle n'est jamais remplacée par
  l'écran de l'application, même chez quelqu'un qui a déjà installé l'app.

---

## Activer le sous-domaine chimie.kotchami.com (à faire une seule fois)

1. **Sur GitHub** : dépôt Chemistry-Quest → **Settings → Pages** → champ
   « Custom domain » → tape `chimie.kotchami.com` → **Save**. (Le fichier `CNAME`
   fourni dans ce paquet fait déjà cette déclaration côté dépôt — le champ GitHub
   se remplira peut-être tout seul dès l'upload.)
2. **Chez Namecheap** (où est enregistré kotchami.com) : **Domain List → Manage
   → Advanced DNS → Add New Record** :
   - Type : **CNAME Record**
   - Host : **chimie**
   - Value : **kotchamiogougbe-a11y.github.io.** *(avec le point final)*
   - TTL : Automatic
3. Patiente la propagation DNS (quelques minutes à quelques heures).
4. Reviens sur GitHub → Settings → Pages → coche **« Enforce HTTPS »** dès que
   la case devient disponible (le certificat se génère automatiquement).
5. Vérifie en ouvrant `https://chimie.kotchami.com/` en navigation privée.

L'ancien lien `kotchamiogougbe-a11y.github.io/Chemistry-Quest/` continuera de
fonctionner : GitHub le redirige automatiquement vers le nouveau domaine.

## Mettre à jour le site déjà en ligne

1. Ouvre le dépôt **Chemistry-Quest** sur GitHub.
2. Glisse-déposes **tout le contenu** de ce dossier (chaque fichier, à plat — il n'y a plus
   de sous-dossier `icons/` à gérer) à la racine —
   **« Add file » → « Upload files »**.
3. Valide le commit. Attends 1-2 minutes que GitHub Pages republie.
4. Vérifie en **navigation privée** (pour éviter le cache de l'ancienne version).

## Étape 1 — Héberger sur HTTPS (déjà fait)

GitHub Pages sert déjà l'app en HTTPS à l'adresse ci-dessus. Pour un nouveau projet
similaire : crée un dépôt, dépose le contenu à sa racine, active GitHub Pages
(branche `main`, dossier `/root`).

## Étape 2 — Vérifier que la PWA est installable

Sur Chrome (ordinateur), ouvre l'URL → **Outils de développement → Lighthouse →
catégorie PWA**. Tu dois obtenir « installable » (manifeste + service worker +
HTTPS). C'est la condition pour l'emballer en application Android.

## Étape 3 — Emballer en application Android (TWA)

**A. PWABuilder (le plus simple, sans installation)**
1. Va sur `https://www.pwabuilder.com`, colle l'URL ci-dessus.
2. Onglet **Android → Generate Package**. Dans les options, mets **Start URL** :
   `/index.html?source=play` (IMPORTANT : c'est ce qui masque la section Soutien dans
   l'application du Play Store ; le site web, lui, la garde).
3. Tu obtiens un fichier **`.aab`** signé + un fichier **`assetlinks.json`**.

**B. Bubblewrap (en ligne de commande, plus de contrôle)**
```
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://chimie.kotchami.com/manifest.json
bubblewrap build
```
Pendant `bubblewrap init`, réponds `/index.html?source=play` à la question « Start URL ».

## Étape 4 — Digital Asset Links (plein écran sans barre d'URL)

PWABuilder/Bubblewrap te donnent un fichier `assetlinks.json` contenant
l'empreinte **SHA-256** de ta clé de signature. Place-le à :
```
https://chimie.kotchami.com/.well-known/assetlinks.json
```
Sans cela, l'app affichera une barre d'adresse Chrome. **Étape à ne pas oublier.**

*Vérification :* une fois le fichier envoyé sur GitHub, ouvre l'adresse ci-dessus dans ton
navigateur : tu dois voir le contenu du fichier. Si GitHub répond « 404 », ajoute à la racine
du dépôt un fichier **vide** nommé `.nojekyll` (GitHub Pages ignore parfois les dossiers dont
le nom commence par un point), puis attends 1-2 minutes.

## Étape 5 — Google Play Console

1. Connecte-toi avec ton compte développeur **« Les Passeurs »**.
2. **Créer une application** → titre (« Chemistry Quest »), description, captures d'écran.
3. **Téléverse le `.aab`** — d'abord en test fermé (12 testeurs, 14 jours).
4. Remplis : classification du contenu, pays, prix (gratuit), sécurité des données.

## Étape 6 — Public et sécurité des enfants (IMPORTANT)

L'app s'adresse à des élèves : la déclaration du public cible est donc importante.

- **Public cible** : coche uniquement **13-15 ans, 16-17 ans et 18 ans et plus**. Dès qu'une
  tranche de moins de 13 ans (5 ans et moins, 6-8 ans, 9-12 ans) est cochée, l'app entre
  dans le programme **« Conçu pour les familles »** (règles renforcées). Ne cible donc pas
  les moins de 13 ans, ni dans la fiche ni dans la promotion.
- **Politique de confidentialité** : une URL est **obligatoire**. Elle est déjà prête dans ce
  paquet : **https://chimie.kotchami.com/confidentialite.html** (français, anglais, arabe).
  Une fois le site mis à jour, colle cette adresse dans la Play Console (Contenu de
  l'application → Politique de confidentialité). L'app ne collecte aucune donnée
  personnelle (tout est local, pas de compte, pas de traçage) ; la page le déclare.
- **Section « Sécurité des données »** : déclare « aucune donnée collectée ».

---

## Pour mettre à jour l'app plus tard (modifier le code)

Le code source est un seul composant React (`_source/chemistry-quest.jsx`). Il utilise
désormais une bibliothèque libre pour le QR code (`qrcode-generator`) : il faut donc
installer les dépendances avant de compiler (Node.js 18 ou plus récent). Dans le dossier
`_source` :
```
npm install
npm run build
```
La compilation produit `../app.js` (réglée pour les navigateurs d'environ 2018 et plus
récents : Android 6+, iOS 12+, Windows 7+ avec un Chrome récent).

Puis **incrémente le numéro de version** du cache dans `service-worker.js`
(ex. `chemistry-quest-v95` → `v96`) et la constante `APP_VERSION` (numéro de construction
interne, toujours un entier qui augmente) dans le fichier source, pour forcer la mise à jour
chez les utilisateurs — sinon leur navigateur continue d'afficher l'ancienne version en cache.

Mets aussi à jour `APP_SEMVER`, la version affichée en bas de l'app, au format
MAJEUR.MINEUR.CORRECTIF : nouvelle fonctionnalité → 0.96.0 ; simple correction → 0.95.1 ;
première version stable → 1.0.0. Les anciennes entrées du journal (« 94 ») s'affichent
automatiquement « 0.94.0 ».

### Pour changer un numéro de soutien (Wave / NITA / AMANA)

Dans `_source/chemistry-quest.jsx`, cherche `const SUPPORT = [` et modifie les champs
`value` (numéro sans espaces) et `display` (numéro affiché). Recompile ensuite avec les
commandes ci-dessus.

### Compatibilité : ce qui est garanti, ce qui dépend du navigateur

- **S'ouvre et fonctionne** dans tout navigateur récent : Chrome, Edge, Firefox, Safari,
  Samsung Internet, Opera — sur Android, iPhone/iPad, Windows, Mac, Linux, Chromebook.
- **S'installe comme une application** : Chrome/Edge (Android, Windows, Mac, Linux,
  Chromebook), Safari (iPhone/iPad : « Sur l'écran d'accueil » ; Mac Safari 17+ :
  « Ajouter au Dock »), Samsung Internet, Firefox sur Android, Firefox sur Windows (à partir
  de la version 143). **Firefox sur Mac et Linux ne sait pas encore installer** une
  application web : l'app s'y utilise normalement dans le navigateur.
- Sur un navigateur trop ancien, un message bilingue explique de le mettre à jour.
- **Honnêteté sur les tests** : les vérifications automatiques ont été faites avec
  Chromium (émulation de téléphones, tablettes et ordinateurs, FR/EN/AR, hors connexion,
  décodage des QR codes). Safari/iOS, Firefox et Windows réels n'ont pas pu être essayés
  ici : fais un tour rapide sur un iPhone et sur un ordinateur Windows après publication.

---

*Construire sur du roc, pas sur du sable.*

## Noms des découvreurs en arabe (version 0.99.25)

Dans la fiche de chaque élément, quand la langue est l'arabe, le nom du découvreur s'affiche en écriture arabe (table `ELDISC_AR` dans la source).

**Orthographe reprise telle quelle des articles de Wikipédia en arabe (vérifiée en décembre 2026) :** Cavendish, Ramsay, Cleve, Langlet, Arfwedson, Vauquelin, Davy, Gay-Lussac, Thénard, Daniel Rutherford, Priestley, Scheele, Moissan, Travers, Ørsted, Berzelius, Brand, Rayleigh, Nilson, Gregor, Sefström, Gahn, Brandt, Cronstedt, Lecoq de Boisbaudran, Winkler, Balard, Bunsen, Kirchhoff, Crawford, Gadolin, Klaproth, Segrè, Claus, Wollaston, Stromeyer, Reich, Müller von Reichenstein, Courtois, Mosander, Auer von Welsbach, Marignac, Urbain, Hevesy, Coster, Ekeberg, Elhuyar, Noddack, Berg, Tennant, Collet-Descotils, Ulloa, Crookes, Pierre et Marie Curie, Corson, MacKenzie, Ernest Rutherford, Perey, Debierne, Fajans, McMillan, Abelson, Seaborg, Wahl, Kennedy, Ghiorso, Oganessian, Armbruster.

**Transcription phonétique faite selon les mêmes conventions, sans article arabe pour la confirmer** (à faire relire par un arabophone si possible) : Hisinger, Hatchett, Perrier, H. T. Richter, Marinsky, Glendenin, Coryell, Demarçay, Soret, Ida Tacke, Owens, Göhring, R. A. James, L. O. Morgan, S. G. Thompson, K. Street, B. G. Harvey, G. R. Choppin, Sikkeland, Larsh, Latimer, Donets, Zvara, Druin, Münzenberg, S. Hofmann, K. Morita, et les noms des laboratoires.

Note : Wikipédia en arabe n'est pas toujours cohérente d'un article à l'autre (par exemple « كيرشوف » et « كيرشهوف »). Dans ces cas, c'est le titre de l'article consacré à la personne qui a été retenu.

## Constructeur : plusieurs molécules dans le même espace (version 0.99.29-dev.3)

- Choisir une molécule dans la bibliothèque **l'ajoute** à l'espace de travail ; ce qui était déjà construit est gardé. Le bouton « remplacer tout » rétablit l'ancien comportement quand on le souhaite.
- « Nombre d'exemplaires » permet d'en poser jusqu'à 10 d'un coup (limite de l'appareil : 400 atomes dans l'espace).
- Le cadre « Espèces dans l'espace de travail » liste ce qui est posé (par exemple « 5 × méthane CH₄ »). Toucher une espèce la sélectionne ; « Dupliquer » et « Retirer » agissent sur elle.
- Les propriétés (nom, formule, masse, familles, réactions) concernent toujours **l'espèce sélectionnée**, jamais l'ensemble. Des espèces côte à côte forment un mélange : elles ne réagissent pas entre elles.
- « Tout effacer » demande une confirmation dès qu'il y a plusieurs espèces. « ↶ » annule chaque ajout.
- Dans la recherche (🔍), un résultat de molécule porte un bouton « ＋ Labo » qui l'ajoute à l'espace sans rien effacer.

## Recherche : pays et « élément au pays » (version 0.99.29-dev.4)

- La recherche (🔍) connaît les 176 pays de la carte. « Niger » ouvre « Les éléments sur Terre » avec le Niger sélectionné et la carte centrée sur lui.
- Une requête qui nomme un élément de la carte et un pays (« Uranium au Niger », « uranium in Niger », « اليورانيوم في النيجر ») donne en premier un résultat 🗺 qui ouvre la carte sur cet élément, avec ce pays sélectionné et cadré.
- La carte retrouve son état (élément, comparaison, région, pays) quand on y revient pendant la même visite, et le plein écran ne change rien à ces choix.
- En arabe, un mot cherché sans article trouve aussi le nom avec article (« حديد » trouve « الحديد »).

## Carte du monde : tous les pays (version 0.99.29-dev.5)

- Tout pays de la carte (173 pays nommés) se trouve par son nom en français, anglais ou arabe, s'ouvre sélectionné et cadré. Un pays en plusieurs morceaux est cadré sur sa partie principale (les États-Unis sans Hawaï, la France sans la Guyane), les archipels restent entiers.
- En s'approchant, les noms des pays apparaissent partout, à taille lisible.
- « ⌖ Cadrer sur ce pays » recadre la carte sur le pays sélectionné. On peut s'approcher jusqu'aux plus petits pays de la carte.

## Capitales et villes du monde (version 0.99.29-dev.6)

- En s'approchant de n'importe quel pays, sa capitale apparaît (cercle creux), puis les autres capitales, puis les grandes villes et, plus près encore, d'autres villes.
- Source : Natural Earth 1:10m « Populated Places », version 5.1.2, domaine public (dépôt GitHub officiel nvkelso/natural-earth-vector). Le fichier d'origine est gardé dans data2/ne/ ; scratch/geo/towns.mjs le transforme en world_towns.json. Mentionnée dans THIRD-PARTY-NOTICES.txt et sous la carte.
- Pour mettre à jour : télécharger la nouvelle version du fichier geojson/ne_10m_populated_places.geojson depuis ce dépôt, le placer dans data2/ne/, relancer scratch/geo/towns.mjs et relire scratch/geo/towns-report.txt (incohérences écartées).

## Constructeur : sélection multiple, points d'attache, vérification (version 0.99.29-dev.7)

- « Sélection multiple » (dans le cadre des espèces, dès qu'il y en a plusieurs) : on coche des espèces, puis « Dupliquer la sélection » ou « Retirer la sélection ».
- L'atome sélectionné montre ses points d'attache : des « + » dorés autour de lui (liaisons libres) ou un cercle pointillé sur chaque hydrogène remplaçable ; une ligne dit combien il y en a.
- En mode « je place chaque atome », un groupe (–CH₃, –OH…) remplace un hydrogène de l'atome choisi ; on peut aussi toucher directement l'hydrogène à remplacer.
- « Vérification à plusieurs niveaux » : valence, électrons (appariés ou non), charge, octet, fragilité, identité (répertoriée ou non). Ces niveaux appliquent les règles du modèle de l'application et le disent à l'écran.

## Dictionnaire et fiches de savoir (version 0.99.29-dev.8)

- 📖 dans l'en-tête ouvre le dictionnaire par-dessus l'écran en cours : rien n'est perdu à la fermeture. On y cherche une notion, on choisit le niveau d'explication, on passe d'une notion liée à l'autre (← Retour), on ouvre l'atelier correspondant.
- La recherche (🔍) trouve aussi les notions ; dans le constructeur, les niveaux de vérification et la famille de la molécule ont un lien 📖 vers leur fiche.
- Les fiches sont des données, dans _source/knowledge/chimie-fondamentaux.json (60 notions). Chaque fiche a son statut, sa version, son historique et ses relectures. Pour enregistrer une relecture : ajouter dans « reviews » une entrée { by, date, version, scope, status } et mettre le même « status » à la fiche ; le contrôle automatique (npm test) refuse un statut de relecture sans relecture enregistrée.
- Niveaux rédigés pour l'instant : Découverte et Lycée. Les autres niveaux affichent le plus proche, en le disant.

## Biochimie dans le constructeur (version 0.99.29-dev.9)

- La bibliothèque contient maintenant les 20 acides aminés standard (forme neutre).
- « ⚗ Liaisons du vivant » (dès qu'il y a au moins deux espèces) : on choisit la liaison (peptidique ou ester), l'espèce A qui apporte –COOH et l'espèce B qui apporte –NH₂ ou –OH, puis « Former la liaison ». La nouvelle molécule apparaît avec l'eau libérée, qui reste dans l'espace : le bilan est affiché et rien ne disparaît. On peut recommencer pour allonger une chaîne, et ↶ annule.
- Les liaisons glycosidique et phosphodiester sont annoncées mais pas encore actives : l'écran explique ce qui manque.
- Recherche : « Ajouter un méthyle » (ou –OH, –NH₂…) propose l'action ; le constructeur s'ouvre et le groupe se pose sur l'atome que l'on touche.

## Profils d'expérience et récompenses (version 0.99.29-dev.10)

- Bouton « 🎛 Profil » parmi les actions : Scientifique (sobre, sans récompense), Pédagogique (par défaut, comme avant), Quest (avec des gemmes de savoir), Enseignant (sans récompense, avec la vue classe et le studio). Immersive est annoncé comme une application à part.
- La case « Récompenses facultatives » l'emporte sur le profil. Désactivées, les récompenses ne s'affichent plus, mais les progrès restent enregistrés.
- Gemmes : une par palier d'exploit atteint. Elles ne récompensent jamais le temps passé ni les clics, ne s'achètent pas et ne bloquent rien.

## Liaison glycosidique (version 0.99.29-dev.11)

- Bibliothèque : glucose et fructose sous forme cyclique, maltose (ou cellobiose) et saccharose.
- « ⚗ Liaisons du vivant » › glycosidique : l'espèce A apporte son –OH anomérique, l'espèce B un –OH (par défaut celui du carbone 4, ou le carbone anomérique du fructose ; on peut toucher un autre –OH sur le dessin avant de former la liaison). Deux glucoses donnent le maltose ou le cellobiose, glucose + fructose donne le saccharose, avec l'eau libérée.
- Limite affichée à l'écran : la stéréochimie (α/β, glucose/galactose/mannose) n'est pas représentée dans les dessins.

## Acides nucléiques (version 0.99.29-dev.12)

- Bibliothèque : les cinq bases azotées, le ribose et le désoxyribose (forme cyclique), et huit nucléotides (AMP, GMP, CMP, UMP, dAMP, dGMP, dCMP, dTMP).
- « ⚗ Liaisons du vivant » › phosphodiester : l'espèce A apporte le –OH de son phosphate, l'espèce B le –OH en 3′ de son sucre. Deux nucléotides donnent un dinucléotide et de l'eau ; on peut continuer pour allonger le brin. L'écran précise que, dans la cellule, la liaison se forme à partir de nucléotides triphosphates avec une enzyme.

## Missions du mode Quest (version 0.99.30-dev.1)

- En profil Quest, le passeport (🏅) montre « 🧭 Missions » : cinq missions (Du noyau aux quarks, Chimiste du vivant, Ressources du monde, Bâtisseur de molécules, Explorateur du dictionnaire), chacune de trois ou quatre étapes. Chaque étape se coche par une vraie action dans l'application ; « Y aller » mène au bon endroit.
- Une mission terminée donne une gemme de savoir et un message discret.
- Défi du jour (facultatif) : une étape pas encore faite, choisie à partir de la date. Pas de série de jours à tenir, aucune pénalité.

## Dictionnaire : niveau Collège (version 0.99.30-dev.2)

- Les 60 fiches ont maintenant un niveau Collège en français, anglais et arabe, entre Découverte et Lycée : vocabulaire exact, phrases courtes, un exemple concret (souvent du quotidien : eau salée, mil, niébé, bouteille de gaz). Chaque fiche passe en version 0.2.0, avec une ligne d'historique. Restent à rédiger : Université, Enseignant, Exploration avancée.

## Dictionnaire : niveau Enseignant (version 0.99.30-dev.3)

- Les 60 fiches ont un niveau Enseignant en trois lignes : **erreur fréquente** des élèves, **question** pour vérifier la compréhension, **activité de classe** avec du matériel courant et sans danger (vinaigre, bicarbonate, chou rouge, sel, sucre, bougie sous surveillance). Aucune manipulation d'acide ou de base concentrés n'est proposée. Fiches en version 0.3.0.
- Restent à rédiger : Université et Exploration avancée.

## Dictionnaire : niveau Université (version 0.99.30-dev.4)

- Les 60 fiches ont un niveau Université : définitions rigoureuses, équations (Nernst, Arrhenius, van 't Hoff, Henderson-Hasselbalch, Michaelis-Menten, Carothers…) et ordres de grandeur arrondis, tirés des références usuelles (CODATA, IUPAC, Particle Data Group). Fiches et paquet en version 0.4.0.
- Correction d'affichage en arabe, à tous les niveaux : une parenthèse ouverte dans le texte arabe et fermée dans une formule (par exemple « (البُعد N) ») s'affichait à l'envers. Repérée sur 89 passages ; 0 après correction.
- Reste à rédiger : Exploration avancée.

## Dictionnaire : niveau Exploration avancée (version 0.99.30-dev.5)

- Les 60 fiches ont un niveau Exploration avancée : questions ouvertes et recherches actuelles (matière noire, durée de vie du neutron, éléments 119 et 120, structure de l'eau, homochiralité du vivant, fixation de l'azote, recyclage des plastiques…). Seuls des faits publiés sont cités ; ce qui est débattu est présenté comme tel. Fiches et paquet en version 0.5.0.
- Les six niveaux sont désormais rédigés pour les 60 notions, en français, anglais et arabe. Le repli vers un niveau voisin reste en place (et testé) pour les futures fiches.

## Explorer la matière : le granite (version 0.99.31-dev.1)

- Nouvel atelier « Explorer la matière » (Laboratoire de chimie → Nature et cycles → 🪨 ; ou recherche « granite », « quartz », « mica »…). Un échantillon de granite illustré de 70 grains : toucher un grain ouvre le minéral ; fil d'Ariane, retour, et le grain exploré reste repéré au retour à la roche.
- Navigation descendante (roche → famille → minéral → unité structurale ou élément → atome), latérale (« autres constituants »), transversale (le silicium du quartz, puis celui du zircon, des micas…), comparaison de deux minéraux, analyse quantitative pour un volume choisi.
- Données : 18 nœuds (quartz, feldspaths, plagioclase, albite, anorthite, micas, muscovite, biotite, zircon, apatite, magnétite, tourmaline, unités SiO₄, AlO₄, feuillet, PO₄), chacun sourcé (Handbook of Mineralogy ; Deer, Howie et Zussman ; IUGS ; USGS 84-173). Proportions : moyenne publiée de granites à deux micas, présentée comme un exemple. Rédaction par une IA, vérification automatisée.
- Limites assumées : pas de quantité de matière pour les minéraux de composition variable ; les schémas sont des schémas de principe ; la transition grain → atomes est représentative, pas une continuité spatiale mesurée.

## Explorer la matière : le grain de sel et la paillasse (version 0.99.31-dev.2)

- Sélecteur d'objet en haut de l'atelier : 🪨 Granite ou 🧂 Grain de sel.
- Grain de sel → halite (cristal ionique : pas de molécule NaCl) → maille élémentaire (564 pm, 4 Na⁺ et 4 Cl⁻, six voisins) → ions Na⁺ et Cl⁻ (charge, configuration, rayon) → atome.
- Navigation transversale entre objets : le sodium du sel mène à l'albite, au plagioclase et à la tourmaline du granite.
- Paillasse en 5 étapes, avec un échantillon persistant (gardé sur l'appareil, avec son historique) : prélever, peser (bécher, tare, résolution 0,01 g ; n = m/M), dissoudre (fraction massique, molalité, masse volumique, volume réel de la solution, concentrations), évaporer (recristallisation dès la saturation), bilan de matière.
- Données sourcées (CRC Handbook, 86e éd.) : 20 °C ; solubilité 35,89 g pour 100 g d'eau ; masses volumiques des solutions jusqu'à 22 % en masse. Au-delà, la concentration molaire n'est pas calculée (pas de donnée), et les volumes ne sont jamais supposés additifs.
- Limites : modèle idéal pour la récupération (pertes réelles non simulées, et c'est écrit) ; dessin et figures d'hydratation illustratifs.

## Cristal de sel en vraie 3D (version 0.99.31-dev.3)

- Dans « Explorer la matière » → Grain de sel → Halite → 🧊 Modèle 3D du cristal (ou la maille élémentaire). Les positions des ions sont calculées à partir du paramètre de maille (564 pm) et du motif du groupe Fm-3m ; l'affichage utilise le moteur 3D déjà présent (three.js).
- Rotation libre dans toutes les directions (y compris au-delà des pôles), boutons de rotation autour de x, y, z, zoom, recentrer, entrer à l'intérieur ; toucher un ion affiche sa position, sa part dans la maille et ses six voisins à 282 pm.
- Maille isolée, 2 × 2 × 2 ou 3 × 3 × 3 ; mode boules ou compact (rayons ioniques de Shannon) ; transparence ; coupe selon x, y ou z ; coordinence octaédrique ; « parts dans la maille » (sphères coupées aux faces : 1/8, 1/4, 1/2, 1).
- Grandeurs : Z = 4 Na⁺ + 4 Cl⁻, masse volumique calculée 2,164 g/cm³ (mesurée 2,165–2,17).
- Le schéma 2D reste, sous le titre « Schéma plan (2D) d'une couche ». Sans WebGL, l'application le dit et montre le schéma plan.

## Laboratoire des états de l'hydrogène (version 0.99.31-dev.5)

- Laboratoire → Histoire de l'atome → ⚡ États de l'hydrogène (ou recherche « Rydberg », « état excité », « photoionisation »…).
- Un seul état (1s, 2p, 50p, ou atome ionisé) partagé par le diagramme des niveaux, la fiche de l'état et le journal.
- Six manières d'agir : photon d'énergie choisie (absorption résonante, émission stimulée, photoionisation, ou transparence), émission spontanée (seulement les transitions Δl = ±1), collision avec un électron (peut atteindre 2s), recombinaison radiative, chaleur (loi de Boltzmann), états de Rydberg jusqu'à n = 100.
- Chaque événement inscrit son bilan d'énergie ; « État précédent » revient en arrière ; « Voir l'orbitale » ouvre l'orbitale correspondante (n ≤ 4) dans le laboratoire de Schrödinger.
- Modèle annoncé à l'écran : hydrogène non relativiste (énergies de Bohr avec masse réduite = Schrödinger), structure fine négligée, niveaux non applicables aux autres atomes ; tolérance de l'expérience ±0,005 eV ; durées de vie usuelles (2p ≈ 1,6 ns ; 2s ≈ 0,12 s par émission à deux photons).

## Fusion corrigée (version 0.99.31-dev.6)

- Laboratoire → Noyau → Réacteur nucléaire → Fusion (ou recherche « réacteur »).
- Les bilans utilisent désormais les énergies de liaison mesurées de l'évaluation AME2020 pour tous les noyaux de A = 2 à 20 (101 valeurs). 19 réactions documentées, dont n + p → d + γ (auparavant présentée à tort comme « imaginée »).
- Chaque résultat dit « Pourquoi ? » : réaction documentée ; noyau formé non lié qui se brise aussitôt (p + ⁴He → ⁵Li → ⁴He + p ; ⁴He + ⁴He → ⁸Be, non lié de 0,092 MeV) ; noyau absent des données (l'application ne calcule rien plutôt que d'inventer) ; aucun noyau sans proton ; noyau composé lié avec bilan mesuré, ou estimé (≈) au-delà de A = 20.
- Pour deux noyaux chargés : un rebond signifie une faible probabilité à l'énergie choisie, pas une impossibilité.
- Courbe d'Aston sous le bilan : réactifs en bleu, produits en or ; toucher un point affiche le noyau et permet de le construire.

## Hypothèse facultative (version 0.99.31-dev.7)

- Dans trois laboratoires, une carte repliée « 🤔 Ton hypothèse (facultatif) » propose de prévoir le résultat avant l'expérience :
  - Réacteur nucléaire → Fusion : « Que va-t-il se passer quand ces noyaux se rencontreront ? » ; tant que la prédiction attend, le bilan est masqué (sinon il serait visible d'avance) ; « Voir le résultat » ou l'expérience elle-même le révèle ;
  - États de l'hydrogène → Photon : « Que va faire l'atome quand ce photon l'atteindra ? » ;
  - Grain de sel → Paillasse : dissolution (« tout se dissout » ou « une partie reste au fond ») et évaporation (masse totale de sel la même, plus petite ou plus grande).
- On peut ignorer la carte : l'expérience marche exactement comme avant.
- Après l'expérience : « Tu avais prévu… / Résultat… », sans note. Une prédiction qui ne se vérifie pas est présentée comme un indice. « Garder dans mon carnet » ajoute la comparaison aux notes d'expériences (sur l'appareil).
- Pas encore fait : le réglage de l'enseignant (hypothèse obligatoire pour une séance).

## Bibliothèque de cristaux (version 0.99.31-dev.8)

- Explorer la matière → bouton « 💎 Bibliothèque de cristaux » (ou recherche « diamant », « graphite », « quartz »).
- Trois cristaux en 3D, construits à partir de leur maille mesurée et des positions publiées des atomes : diamant, graphite, quartz α. Chaque fiche cite l'article d'origine.
- Grandeurs calculées à partir de la structure : plus courte distance (C–C 154,4 pm dans le diamant, 142,3 pm dans le graphite ; Si–O ≈ 160 pm dans le quartz), nombre de voisins, contenu de la maille, masse volumique (3,517 ; 2,261 ; 2,65 g/cm³), distance entre feuillets du graphite (335,6 pm).
- Toucher un atome surligne ses voisins. Deux représentations : boules et bâtons, ou sphères en contact (pour le quartz : rayons ioniques de Shannon, dont la somme donne la longueur Si–O).
- Diamant et graphite : même élément, arrangement différent. Quartz : lien vers le quartz du granite.

## Chemistry Quest Game (version 0.99.31-dev.9)

- Nouveau bouton « 🎮 Jeu » dans la barre des espaces, ou recherche « jeu ». Adresse directe : `index.html?mode=jeu`.
- Campagne 1, dix missions : H₂, H₂O, CO₂, CH₄, NH₃, N₂, réparer un méthane faux, isomère de C₂H₆O, éthène, acide acétique.
- Outils : Ajouter, Lier, Déplacer, Effacer, Annuler, Recommencer. « Vérifier » donne soit la victoire, soit la raison précise du refus.
- XP (première réussite, +5 sans indice), 5 niveaux, 6 trophées, une gemme par trophée, inventaire. Tout reste sur l'appareil et voyage avec « Mon labo ».
- Rapport complet et procédure de test : `strategie/GAME-001-RAPPORT.md`.

## Atlas des substances et tranche P1 (version 0.99.31-dev.10)

- Nouveau : « 📖 Atlas des substances » (recherche « atlas », ou bouton « Fiche dans l'atlas » à la fin d'une mission du jeu). 141 fiches : noms en trois langues, formule, masse molaire calculée, insaturations, cycles, carbones asymétriques ; missions du jeu liées ; liens vers l'atelier (Lab) et vers les éléments (Explorer).
- Éditeur de molécules utilisable au clavier (Tab, Entrée, flèches avec l'outil « Déplacer ») ; bouton « Poser » dans le jeu.
- Liaisons plus faciles à toucher sur téléphone.
- État complet et blocage déclaré (dossier des prototypes non reçu) : `strategie/GRAND-MASTER-001-ETAT.md`.

## Campagne « Les cristaux » et moteur audio (version 0.99.31-dev.11)

- Jeu → « Campagne 2 · Les cristaux », ouverte d'emblée, 10 missions :
  - placer les ions du sel ;
  - compter le contenu d'une maille ;
  - compter les voisins ;
  - calculer la masse volumique du sel ;
  - diamant, graphite, quartz.
- Chaque réponse est vérifiée par le calcul à partir de la structure publiée. Les erreurs courantes sont expliquées : compter tous les atomes visibles, oublier Z, se tromper d'unités.
- Son :
  - le panneau « Son » propose des profils (Immersion, Concentration, Cinématique, Classe, Détente, Silence), un volume général, l'ambiance, la musique adaptative, ainsi que la narration et la sonification (réglages prêts, aucun contenu encore) ;
  - nouvelle ambiance « Royaume des cristaux » dans les missions cristallines ;
  - dans le jeu, la musique s'allège pendant la construction et s'enrichit à la réussite.
- Tout est coupé par défaut, comme avant.

## Métaux (version 0.99.31-dev.12)

- Bibliothèque de cristaux : trois métaux en plus (fer α, cuivre, magnésium), avec leur compacité calculée (0,68 ; 0,74 ; 0,736) et leur masse volumique (7,874 ; 8,935 ; 1,737 g/cm³).
- Jeu → « Campagne 3 · Les métaux », ouverte d'emblée, 8 missions :
  - compter les atomes d'une maille ;
  - compter les voisins (8 ou 12) ;
  - calculer la compacité du cuivre, en fraction ou en pourcentage ;
  - dire quel métal est le plus compact, du fer ou du cuivre ;
  - compter les voisins dans le magnésium ;
  - calculer la masse volumique du cuivre.

## Cristaux ioniques (version 0.99.31-dev.13)

- Bibliothèque de cristaux : trois cristaux ioniques en plus, avec leurs voisins, leur formule et leur masse volumique calculés :
  - chlorure de césium (CsCl) ;
  - blende (ZnS) ;
  - fluorine (CaF₂).
- En mode « sphères en contact », les ions ont leur rayon ionique de Shannon.
- Le calcium est affiché en bleu : dans la palette CPK, il est vert pâle comme le fluor. La note des couleurs le précise.
- Le paramètre de maille du chlorure de césium est signalé comme « à confirmer » dans l'application (deux valeurs publiées, article d'origine non consulté). Aucune mission n'en dépend.
- Jeu → « Campagne 4 · Les cristaux ioniques », ouverte d'emblée, 9 missions :
  - compter les ions d'une maille (CsCl, ZnS, CaF₂) ;
  - compter les voisins (8, 4, 8 et 4) ;
  - dire quel cristal donne le plus de voisins à chaque cation (règle des rayons, présentée comme une simple tendance) ;
  - calculer la masse volumique de la fluorine.
- Nouveau niveau 9 « Cristallochimiste » (600 XP) et deux trophées (« Rapport 8/4 compris », « Campagne 4 terminée »).

## Réactions (version 0.99.31-dev.14)

- Jeu → « Campagne 5 · Les réactions », ouverte d'emblée, 10 missions :
  - équilibrer cinq équations (eau, méthane, ammoniac, rouille, propane) en changeant seulement les coefficients, avec un bilan des atomes mis à jour en direct (« conservé » ou « pas conservé », en toutes lettres) ;
  - calculer la masse molaire du glucose, puis une quantité de matière ;
  - calculer la masse de CO₂ produite et la masse de O₂ nécessaire pour brûler 16,0 g de méthane ;
  - trouver le réactif limitant.
- Erreurs reconnues et expliquées : atomes non conservés (avec l'élément en cause), coefficients non simplifiés, indices oubliés dans la masse molaire, n = m × M au lieu de m / M, coefficients oubliés, masse recopiée d'une espèce à l'autre.
- Après une équation réussie, un bouton ouvre l'atelier des équations (26 réactions), qui reste inchangé.
- Nouveau niveau 10 « Maître des réactions » (800 XP) et deux trophées (« Rien ne se perd », « Campagne 5 terminée »).

## Acides et bases (version 0.99.31-dev.15)

- Jeu → « Campagne 6 · Acides et bases », ouverte d'emblée, 10 missions. Domaine annoncé dans les textes : acides et bases forts, solutions diluées, 25 °C.
  - pH d'un acide fort, concentration en ions H₃O⁺ à partir du pH (saisie acceptée en écriture scientifique : 1,0 × 10⁻³ ou 1e-3) ;
  - pH d'une base forte avec le produit ionique de l'eau ;
  - acide, neutre ou basique ;
  - effet d'une dilution sur le pH ;
  - équilibrer deux neutralisations (HCl, puis H₂SO₄) ;
  - trois dosages : volume à l'équivalence (monoacide, diacide), puis concentration inconnue.
- Erreurs reconnues : signe du pH, pOH pris pour le pH, pH donné à la place de [H₃O⁺], pH inchangé après dilution, nombre de H⁺ de l'acide oublié, volume donné en litres.
- En arabe, les formules et les nombres avec leur unité restent d'un seul tenant dans les énoncés, les données et les indices des missions de réactions.
- Nouveau niveau 11 « Chimiste des solutions » (1 050 XP) et deux trophées (« Neutralisation maîtrisée », « Campagne 6 terminée »).

## Oxydoréduction (version 0.99.31-dev.16)

- Jeu → « Campagne 7 · Oxydoréduction », ouverte d'emblée, 10 missions :
  - équilibrer trois réactions avec des ions (cuivre et ions argent, aluminium et ions cuivre, magnésium dans un acide). Le bilan des atomes a maintenant une ligne « Charge » : la charge électrique totale doit aussi être conservée ;
  - compter les électrons perdus (Cu → Cu²⁺, Al → Al³⁺) ;
  - reconnaître l'oxydant ;
  - prévoir si un métal réagit avec une solution d'ions, à partir des potentiels standard affichés ;
  - calculer la force électromotrice de la pile Daniell ;
  - calculer la masse de cuivre déposée par électrolyse.
- Potentiels standard : CRC Handbook of Chemistry and Physics (Ag⁺/Ag, Cu²⁺/Cu, H⁺/H₂, Fe²⁺/Fe, Zn²⁺/Zn). Le potentiel de l'aluminium n'est pas utilisé : je n'ai pas pu le vérifier dans la même source (une autre table donne −1,676 V).
- Nouveau niveau 12 « Électrochimiste » (1 300 XP) et deux trophées (« Pile Daniell calculée », « Campagne 7 terminée »).

## Chimie organique (version 0.99.31-dev.17)

- Jeu → « Campagne 8 · Chimie organique », ouverte d'emblée, 10 missions dans l'établi de construction de la campagne 1.
- On ne demande plus une molécule précise mais une famille : un alcool à 2 carbones, un aldéhyde, une cétone, un acide carboxylique, un ester, une amine, un alcool secondaire, un alcool tertiaire, un alcène, puis un acide aminé (groupes amine et acide à la fois).
- Toute molécule valide de la bonne famille est acceptée, même si elle n'est pas dans la bibliothèque. La famille est reconnue par le moteur de molécules existant.
- Refus expliqués : mauvaise famille (avec la famille reconnue), mauvais nombre de carbones, mauvaise classe d'alcool, groupe manquant. Les règles habituelles (valences, liaisons libres, élément interdit) s'appliquent avant.
- Si la molécule construite est dans la bibliothèque, la victoire la nomme et propose sa fiche de l'atlas et l'atelier 3D.
- Les missions de molécules sont numérotées dans leur campagne (1 à 10), et non plus dans la liste générale.
- Nouveau niveau 13 « Chimiste organicien » (1 550 XP) et deux trophées (« Trois classes d'alcools », « Campagne 8 terminée »).

## Les gaz (version 0.99.31-dev.18)

- Jeu → « Campagne 9 · Les gaz », ouverte d'emblée, 10 missions sur le modèle du gaz parfait :
  - convertir une température en kelvins ;
  - volume molaire à 0 °C et 101,325 kPa ;
  - quantité de gaz dans un flacon (PV = nRT) ;
  - lois de Boyle-Mariotte, de Charles et de Gay-Lussac ;
  - masse d'un volume de gaz, volume de dioxygène nécessaire à une combustion ;
  - pression partielle du dioxygène dans l'air ;
  - masse volumique du dioxyde de carbone.
- Toutes les réponses sont calculées à partir de R = 8,314462618 J·mol⁻¹·K⁻¹, valeur exacte du SI depuis 2019.
- Erreurs reconnues : température laissée en °C, volume en m³ au lieu de L, loi de Boyle appliquée à l'envers, 22,4 L/mol utilisé hors de ses conditions, coefficient de l'équation oublié, pourcentage non converti.
- En arabe, les unités composées (J·mol⁻¹·K⁻¹) restent d'un seul tenant.
- Nouveau niveau 14 « Maître des gaz » (1 800 XP) et deux trophées (« Toujours en kelvins », « Campagne 9 terminée »).

## Les solutions (version 0.99.31-dev.19)

- Jeu → « Campagne 10 · Les solutions », ouverte d'emblée, 10 missions :
  - concentrations massique et molaire ;
  - masse à peser pour préparer une solution ;
  - dilution : volume de solution mère à prélever, concentration après dilution ;
  - passage d'une concentration à l'autre ;
  - concentration des ions (CaCl₂ libère deux ions chlorure) ;
  - mélange de deux solutions ;
  - sérum physiologique à 9,0 g/L : masse de sel dans un flacon, concentration molaire.
- Erreurs reconnues : volume en mL au lieu de L, volume oublié, dilution inversée, division au lieu de multiplication par la masse molaire (et l'inverse), ions comptés une seule fois, moyenne simple pour un mélange.
- Nouveau niveau 15 « Préparateur de solutions » (2 050 XP) et deux trophées (« Dilution maîtrisée », « Campagne 10 terminée »).
- Recherche : le mot-clé « solution mère » n'a pas été ajouté, car il détournait la recherche approximative « Tere » (faute de frappe pour « Terre »).

## Carte repliable et cibles des atomes (version 0.99.31-dev.20)

- Jeu : chaque campagne de la carte peut se replier ou s'ouvrir d'un toucher sur son titre, qui affiche aussi la progression (par exemple « 3/10 », avec ✓ quand la campagne est terminée). La touche Entrée ou Espace fait de même au clavier.
- Par défaut, seules les campagnes en cours sont ouvertes (ou, au tout début, la première à faire). Après une mission, sa campagne reste ouverte au retour. Le choix est gardé sur l'appareil.
- Atelier de molécules et jeu : quand une grande molécule est réduite pour tenir à l'écran, chaque atome garde une zone de toucher d'au moins 25 px, grâce à un disque invisible. Le dessin ne change pas. Corrige le défaut GM-A11Y-1 (ibuprofène sur un écran de 390 px : 22 px auparavant).

## Hypothèse demandée par l'enseignant (version 0.99.32-dev.1)

- Profil Enseignant → panneau des profils → « Hypothèse avant l'expérience » : l'enseignant coche les activités où il demande une hypothèse pour la séance (fusion nucléaire, états de l'hydrogène, dissolution et évaporation du sel), ou « Toutes », ou « Aucune ». Facultative par défaut.
- Dans ces activités, l'encart d'hypothèse s'ouvre avec le message « Ton enseignant demande une hypothèse pour cette activité. « Je ne sais pas » est une réponse acceptée. » Le résultat (ou le bouton qui lance l'expérience) reste masqué tant que l'élève n'a pas formulé d'hypothèse ; une fois formulée, l'activité redevient libre.
- Le réglage ne vaut que sur l'appareil où il est fait (par exemple l'écran projeté en vue classe) et s'efface quand l'application est fermée. Il n'atteint pas les téléphones des élèves : rien n'est envoyé.

## Signalement en contexte (version 0.99.32-dev.2)

- Le bouton « 💬 Signaler une erreur ou suggérer » apparaît maintenant aussi sous chaque mission du jeu, dans la bibliothèque de cristaux, dans l'atlas (index et fiches), sur la paillasse du sel et dans les états de l'hydrogène.
- Le message préparé indique la version, l'activité, l'identifiant (par exemple « Jeu · c5.m01 · 1, 1, 1 · atoms · fr » : mission, dernière réponse, erreur reconnue, langue). On sait ainsi exactement où regarder.
- Rien ne part sans geste : le message s'ouvre dans WhatsApp ou dans la messagerie de l'utilisateur, qui peut le relire et le modifier. Une hypothèse ou une note écrite par l'élève n'y figure jamais.
- Correction : « 1 vérification » au singulier (au lieu de « 1 vérifications »), dans les trois langues.

## Signalement dans tous les laboratoires (version 0.99.32-dev.3)

- Le bouton « 💬 Signaler une erreur ou suggérer » est maintenant présent dans tous les laboratoires du mode Expérimenter (une seule fois par écran), avec l'onglet ouvert :
  - laboratoire de chimie : l'expérience ouverte (par exemple « Labo chimie · tit ») ;
  - réacteur : l'onglet et les noyaux choisis (par exemple « Réacteur · fusion · 2H+3H ») ;
  - autres laboratoires : le laboratoire et le numéro de l'activité ;
  - Explorer la matière : l'objet et l'élément affichés.

## Cinétique (version 0.99.32-dev.4)

- Jeu → « Campagne 11 · Cinétique », ouverte d'emblée, 10 missions :
  - vitesse moyenne ; vitesses liées par les coefficients (2 N₂O₅ → 4 NO₂ + O₂) ; effet de l'ordre ;
  - temps de demi-réaction, masse restante après trois demi-vies, temps pour atteindre un seizième, constante de vitesse ;
  - loi exponentielle de l'ordre 1 ;
  - datation au carbone 14 (demi-vie 5 700 ± 30 ans, valeur recommandée par le Decay Data Evaluation Project) ;
  - loi d'Arrhenius (de 25 °C à 35 °C).
- Erreurs reconnues : durée oubliée, coefficients oubliés ou inversés, ordre ignoré, ln 2 oublié, m₀ / (2n), fraction lue de façon linéaire, décroissance supposée linéaire, rapport des températures absolues au lieu de la loi d'Arrhenius.
- Moteur : `engines/kinetics-game.js`, qui réutilise le moteur de cinétique existant (`engines/kinetics.js`, inchangé).
- Nouveau niveau 16 « Maître du temps chimique » (2 300 XP) et deux trophées (« Demi-vie maîtrisée », « Campagne 11 terminée »).

## Thermochimie (version 0.99.32-dev.5)

- Jeu → « Campagne 12 · Thermochimie », 10 missions :
  - ΔH estimé avec les énergies de liaison (H₂ + Cl₂, combustion du méthane) ;
  - calorimétrie (q = m·c·ΔT) et enthalpie molaire d'une neutralisation ;
  - loi de Hess (C + ½ O₂ → CO, valeurs CODATA lues dans le NIST Chemistry WebBook) et inversion d'une réaction ;
  - ΔG = ΔH − TΔS (ammoniac, calcaire) et température de basculement (ébullition de l'eau, four à chaux).
- Données : celles du laboratoire « Thermodynamique », déplacées sans changement dans `engines/thermo-game.js` (THERMO ENGINE 001), qui devient leur source unique ; un test vérifie que le laboratoire n'en garde pas de copie.
- Bouton « ± » à côté du champ de réponse quand la réponse peut être négative : le clavier numérique des téléphones (notamment l'iPhone) n'a pas de touche « moins ».
- Arabe : Δ, Σ, ½, ≈ et le tiret des liaisons (H–Cl) restent dans les blocs écrits de gauche à droite.
- Nouveau niveau 17 « Maître de l'énergie chimique » (2 550 XP) et deux trophées (« Loi de Hess maîtrisée », « Campagne 12 terminée »).
- Carbone 14 : la fiche nucléaire affiche maintenant ≈ 5 700 ans (valeur recommandée, Decay Data Evaluation Project), comme la campagne 11.

## Équilibres chimiques (version 0.99.32-dev.6)

- Jeu → « Campagne 13 · Équilibres chimiques », 10 missions :
  - constante d'équilibre K et quotient de réaction Q de H₂ + I₂ ⇌ 2 HI ;
  - sens d'évolution (comparer Q et K) ;
  - concentration de HI à l'équilibre (calcul exact, la réaction n'est pas totale) ;
  - principe de Le Chatelier : ajout d'un réactif, chauffage et compression de la synthèse de l'ammoniac, compression sans effet (autant de molécules de gaz de chaque côté), catalyseur ;
  - constante de la réaction inverse.
- Les questions de Le Chatelier sont des missions à choix : « Sens direct (→) », « Aucun déplacement », « Sens inverse (←) ».
- Données : K = 54 vers 430 °C et ΔH = −92 kJ/mol pour l'ammoniac, les mêmes valeurs que le laboratoire « Équilibres ». K et le calcul exact de l'équilibre sont déplacés sans changement dans `engines/equilibrium-game.js` (EQUILIBRIUM ENGINE 001), désormais leur source unique.
- Nouveau niveau 18 « Maître des équilibres » (2 800 XP) et deux trophées (« Principe de Le Chatelier maîtrisé », « Campagne 13 terminée »).

## L'atome et le noyau (version 0.99.32-dev.7)

- Jeu → « Campagne 14 · L'atome et le noyau », 10 missions :
  - neutrons d'un noyau, électrons d'un ion ;
  - masse atomique moyenne du chlore (35,5 accepté, comme la valeur du tableau, 35,45) ;
  - électrons de valence, charge des ions chlorure et magnésium (bouton « ± ») ;
  - désintégrations α (uranium-238 → thorium-234) et β⁻ (carbone-14 → azote-14) ;
  - énergie de liaison par nucléon du fer-56.
- Données : les abondances isotopiques (NIST/IUPAC) et les énergies de liaison mesurées (AME) déjà présentes dans l'application, déplacées sans changement dans `data/isotopes.js`. Un test vérifie qu'elles sont identiques à la 0.99.32-dev.6 et que l'application n'en garde pas de copie.
- Arabe : α, β, γ et les exposants en tête (²⁷Al, ⁴He) restent dans les blocs écrits de gauche à droite ; les titres des missions passent aussi par ce traitement.
- Nouveau niveau 19 « Maître de l'atome » (3 050 XP) et deux trophées (« Désintégrations maîtrisées », « Campagne 14 terminée »).

## Géométrie des molécules (version 0.99.33-dev.1)

- Jeu → « Campagne 15 · Géométrie des molécules », 10 missions :
  - doublet non liant de l'ammoniac ;
  - formes de CH₄, NH₃, H₂O et CO₂, en missions à choix : tétraédrique, pyramidale, coudée, trigonale plane, linéaire ;
  - angles de l'eau (104,5°) et de l'ammoniac (107°) ;
  - nombre stérique du carbone du méthanal ;
  - polarité de l'eau et du dioxyde de carbone (choix « Polaire » ou « Apolaire »).
- Moteur : `engines/geometry-game.js` (GEOMETRY ENGINE 001). Il ne contient ni forme ni angle écrits à la main : tout vient du modèle VSEPR déjà présent dans le moteur de molécules (`molGeometry`, `SHAPE`, `ANGLE`), celui de l'atelier en 3D. Les noms des formes sont ceux de l'atelier, dans les trois langues.
- Règle de polarité utilisée : une molécule est apolaire si sa forme est symétrique (tétraédrique, trigonale plane, linéaire) et si tous les atomes liés à l'atome central sont identiques ; sinon elle est polaire. Elle suffit pour les molécules de la campagne ; elle ne remplace pas un calcul de moment dipolaire.
- Nouveau niveau 20 « Architecte des molécules » (3 300 XP) et deux trophées (« Modèle VSEPR maîtrisé », « Campagne 15 terminée »).

## Outil de test : fiches d'élément réellement explorées (22 décembre 2026)

- Défaut corrigé dans `strategie/flows.js` (outil de test, l'application n'est pas modifiée) : les passes « fiche » chargeaient la page avec `&el=Z`, un paramètre que l'application ignore ; elles explorèrent donc cinq fois la page d'accueil, sans jamais ouvrir de fiche.
- Désormais, chaque fiche (Z = 1, 6, 26, 92, 118) est ouverte par un clic sur sa case ; seuls ses boutons sont actionnés ; elle est rouverte si un clic la ferme ; un échec d'ouverture est compté comme une erreur au lieu de passer inaperçu.
- Le résumé affiche le nombre de fiches ouvertes et le nombre d'états par zone. Le total d'états baisse (environ 400 au lieu de 550 à 700) : c'est attendu, les cinq passes ne répètent plus la page d'accueil.

## Le tableau périodique (version 0.99.33-dev.2)

- Jeu → « Campagne 16 · Le tableau périodique », 10 missions :
  - période du silicium ; groupe du chlore et du calcium (numérotation IUPAC, de 1 à 18) ;
  - tendances, en missions à choix entre symboles : l'élément le plus électronégatif, le plus gros atome, l'ionisation la plus facile, puis la plus difficile ;
  - différences d'électronégativité Δχ de Na–Cl et de H–Cl ;
  - nombre d'éléments de la période 4.
- Données : électronégativités de Pauling, premières énergies d'ionisation (NIST) et rayons de van der Waals déjà présents dans `data/elements.js` ; aucune nouvelle valeur. Moteur : `engines/periodic-game.js` (PERIODIC ENGINE 001). Le calcul du groupe est limité aux périodes 1 à 5 (les lanthanides et actinides ne sont pas traités) ; un test vérifie le groupe des 54 premiers éléments.
- Nouveau niveau 21 « Maître du tableau périodique » (3 550 XP) et deux trophées (« Tendances maîtrisées », « Campagne 16 terminée »).

## La lumière et l'atome (version 0.99.33-dev.3)

- Jeu → « Campagne 17 · La lumière et l'atome », 10 missions :
  - énergie et fréquence d'un photon de 500 nm ;
  - niveau n = 2 de l'hydrogène (modèle de Bohr, bouton « ± ») et énergie d'ionisation ;
  - raie rouge Hα : énergie du photon, puis longueur d'onde (656,5 nm dans le vide ; 656,3 nm, la valeur mesurée dans l'air, est aussi acceptée) ;
  - série de raies et domaine du spectre, en missions à choix ;
  - limite de la série de Balmer ;
  - retrouver le niveau de départ à partir d'une raie mesurée par le NIST (486,14 nm → n = 4).
- Données : aucune nouvelle valeur. Le moteur `engines/light-game.js` (LIGHT ENGINE 001) s'appuie sur `engines/hydrogen.js` (énergies de Bohr avec masse réduite, passage vide → air de l'IAU) et sur les raies mesurées de `data/hlines.js` (NIST). Un test vérifie que les quatre premières raies de Balmer calculées concordent avec les mesures du NIST à mieux que 2 × 10⁻⁵ près.
- Repère « visible = 400 à 700 nm » : c'est un repère scolaire courant ; les limites réelles de la vision varient (≈ 380 à 780 nm). Seule la raie Lyman α (122 nm, sans ambiguïté) l'utilise.
- Arabe, correction générale : un bloc écrit de gauche à droite ne garde une parenthèse que si sa jumelle est dans le même bloc. Avant, dans « (بالـ eV) » ou « (بالـ kJ/mol) », la parenthèse fermante passait du mauvais côté (défaut présent depuis plusieurs campagnes). Les indices ₙ, ₐ… et ∞ (Eₙ, Eₐ, E∞) restent aussi dans le bloc. Vérifié par mesure de position des parenthèses (`strategie/arparens-check.js`).
- Nouveau niveau 22 « Maître de la lumière » (3 800 XP) et deux trophées (« Série de Balmer maîtrisée », « Campagne 17 terminée »).

## Corrections de l'audit du 22 décembre (version 0.99.33-dev.4)

- Barre de progression du jeu : elle a maintenant un nom accessible (niveau et titre) et une valeur lisible (XP et XP restants), dans les trois langues. axe-core ne la signale plus.
- Pluriel arabe des compteurs : une seule fonction, `engines/plural.js`, applique les règles du pluriel arabe (Unicode CLDR : 1, 2, de 3 à 10, de 11 à 99, puis 100, 101…). Un texte arabe écrit son compteur ainsi : `{n:شاشة واحدة|شاشتان|# شاشات|# شاشة|# شاشة}`. Les textes français et anglais ne changent pas.
- 30 compteurs arabes réécrits avec leurs cinq formes (écrans du studio, résultats de recherche, éléments explorés, molécules construites, liaisons et doublets, joyaux, vérification à plusieurs niveaux…). Avant, on lisait par exemple « 1 شاشات » ou « 5 عنصرًا ».
- Les 57 remplacements de `{n}` de l'interface et les 3 du moteur de molécules passent par cette fonction. Le compteur `cellN` (trois `{n}`) et la phrase `elCount` (découpée en morceaux) gardent leur forme actuelle.
- Sonde d'affichage : elle signale désormais toute forme `{n:…}` restée brute à l'écran. Tests unitaires : `tests/plural.test.mjs`.
- Restent à votre décision (rapport d'audit) : passage des constantes à CODATA 2022 ; cases du tableau périodique (17,4 px à 390 px de large).

## Audit du 22 décembre : tout ce qui restait ouvert (version 0.99.33-dev.5)

- Constantes physiques : passage à CODATA 2022 (NIST SP 961, mai 2024) pour l'énergie de Rydberg (13,605693122990 eV), le rapport mp/me (1836,152673426), le rayon de Bohr (52,9177210544 pm) et l'énergie de l'unité de masse atomique (931,49410372 MeV). Les masses et énergies du proton, du neutron et de l'électron étaient déjà les valeurs 2022. Aucune valeur affichée ne change (écarts de l'ordre du milliardième) ; un test vérifie les dix constantes.
- Tableau périodique : sur téléphone, les cases font 16 à 17 px en vue d'ensemble. Un seul appui sur « + » les porte à 25,5 px (360 px de large) et 27,9 px (390 px), au-dessus du minimum de 24 px ; la fiche s'ouvre ensuite normalement. C'est l'exception « équivalent » de la norme WCAG 2.5.8. L'aide du tableau commence désormais par « Touche + pour agrandir les cases » (fr, en, ar). Le test axe-core vérifie ce chemin à chaque passe.
- Nom des boutons conforme au texte affiché (WCAG 2.5.3) : cases du tableau (le nom vient du contenu, plus le nom de l'élément en texte masqué), étapes numérotées (« 1. Formule »), réservoirs de carbone (nom et valeur), résidus des protéines (« V15 (Val 15) »).
- Clavier : les réservoirs du cycle du carbone et les nœuds de l'arbre des filiations s'atteignent avec Tab et s'activent avec Entrée ou Espace ; les dessins qui les contiennent sont des « groupes » et non plus des « images ». La mini-carte du tableau, raccourci au pointeur, est masquée aux lecteurs d'écran (les boutons + − ⌖ font la même chose). Les tableaux de comparaison qui défilent sont atteignables au clavier.
- Contraste : les éléments « connus » de la frise historique passent à un bleu plus foncé (#285fbd) et gardent leur texte clair dans le thème clair (5,3:1 au lieu de 3,8:1).
- Nouveau test permanent `axaudit.js` (axe-core, WCAG 2.0 à 2.2 AA) dans la batterie : 57 écrans par configuration (modes, fiche, mission, chaque laboratoire / groupe / onglet), dans les 5 configurations ; résultat : 0 règle en défaut. Nouveau test unitaire `tests/a11y-static.test.mjs` (boutons atteignables au clavier, dessins sans éléments focalisables cachés, nom des cases).
- Faux positif écarté : un chevauchement signalé sur l'écran Explorer venait du rendu différé (`content-visibility`) ; une fois la page affichée, rien ne se chevauche. Le test fait désormais défiler toute la page avant de mesurer.
