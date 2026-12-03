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
- `THIRD-PARTY-NOTICES.txt` — mentions de licence des deux bibliothèques libres embarquées (React et qrcode-generator, toutes deux MIT) : à laisser dans le dépôt
- `_source/` — le code source pour les futures évolutions : `chemistry-quest.jsx` (l'application), `entry.jsx` (démarrage + service worker), `build.mjs` et `package.json` (compilation)

Tout est en local : l'app fonctionne sans connexion une fois chargée (seules les
polices Google se chargent en ligne, avec repli si hors-ligne). Les logos des moyens
de soutien (Wave, NITA, AMANA) sont intégrés directement dans `app.js` — aucun fichier
externe à gérer pour eux. Le QR code de partage est lui aussi généré **dans l'app**,
sans aucun service externe : il fonctionne hors connexion.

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
(ex. `chemistry-quest-v40` → `v41`) et la constante `APP_VERSION` dans le fichier source
(affichée en bas de l'app) pour forcer la mise à jour chez les utilisateurs — sinon leur
navigateur continue d'afficher l'ancienne version en cache.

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
