# Chemistry Quest — Application autonome

Module **Science Quest** · KOTCHAMI — *L'empreinte des passeurs* · **Soli Deo Gloria**

Ce dossier est une **application web autonome (PWA)**, déjà en ligne et prête à
être transformée en application Android pour le Play Store.

**URL actuelle :** https://chimie.kotchami.com/ *(sous-domaine personnalisé, hébergé sur GitHub Pages — l'ancien lien `kotchamiogougbe-a11y.github.io/Chemistry-Quest/` redirige automatiquement vers celui-ci)*

## Contenu du paquet

- `index.html` — la page de l'application (splash « La Traversée », référencement FR/EN/AR)
- `app.js` — l'application entière, déjà compilée (React inclus, aucun CDN requis)
- `manifest.json` — manifeste PWA (nom, icônes, couleurs, mode plein écran)
- `service-worker.js` — fonctionnement **hors-ligne** après la première ouverture (numéro de cache à incrémenter à chaque mise à jour)
- Icônes de marque KOTCHAMI directement à la racine (`icon-*.png`, `favicon.*`, `apple-touch-180.png`) — **volontairement sans sous-dossier**, pour éviter tout risque d'oubli lors d'un glisser-déposer sur GitHub
- `social-preview.png` — image affichée quand le lien est partagé (WhatsApp, Facebook, etc.)
- `robots.txt`, `sitemap.xml` — référencement
- `CNAME` — sous-domaine personnalisé (voir section dédiée ci-dessous)
- `_source/chemistry-quest.jsx`, `_source/entry.jsx` — le code source, pour les futures évolutions

Tout est en local : l'app fonctionne sans connexion une fois chargée (seules les
polices Google se chargent en ligne, avec repli si hors-ligne). Les logos des moyens
de soutien (Wave, NITA, AMANA) sont intégrés directement dans `app.js` — aucun fichier
externe à gérer pour eux.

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
2. Onglet **Android → Generate Package**.
3. Tu obtiens un fichier **`.aab`** signé + un fichier **`assetlinks.json`**.

**B. Bubblewrap (en ligne de commande, plus de contrôle)**
```
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://chimie.kotchami.com/manifest.json
bubblewrap build
```

## Étape 4 — Digital Asset Links (plein écran sans barre d'URL)

PWABuilder/Bubblewrap te donnent un fichier `assetlinks.json` contenant
l'empreinte **SHA-256** de ta clé de signature. Place-le à :
```
https://chimie.kotchami.com/.well-known/assetlinks.json
```
Sans cela, l'app affichera une barre d'adresse Chrome. **Étape à ne pas oublier.**

## Étape 5 — Google Play Console

1. Connecte-toi avec ton compte développeur **« Les Passeurs »**.
2. **Créer une application** → titre (« Chemistry Quest »), description, captures d'écran.
3. **Téléverse le `.aab`** — d'abord en test fermé (12 testeurs, 14 jours).
4. Remplis : classification du contenu, pays, prix (gratuit), sécurité des données.

## Étape 6 — Public et sécurité des enfants (IMPORTANT)

L'app vise des **élèves** : Google la traitera comme destinée aux enfants.

- **Public cible** : déclare la tranche d'âge réelle. Si elle inclut des mineurs,
  l'app entre dans le programme **« Conçu pour les familles »** (règles renforcées).
- **Politique de confidentialité** : une URL est **obligatoire**. L'app ne collecte
  aucune donnée personnelle (tout est local, pas de compte, pas de traçage) —
  une page simple le déclarant suffit.
- **Section « Sécurité des données »** : déclare « aucune donnée collectée ».

---

## Pour mettre à jour l'app plus tard (modifier le code)

Le code source est un seul composant React (`_source/chemistry-quest.jsx`). Pour
régénérer `app.js` après modification :
```
npx esbuild _source/entry.jsx --bundle --minify --format=iife \
  --define:process.env.NODE_ENV='"production"' --loader:.jsx=jsx --outfile=app.js
```
Puis **incrémente le numéro de version** du cache dans `service-worker.js`
(ex. `chemistry-quest-v25` → `v26`) pour forcer la mise à jour chez les
utilisateurs — sinon leur navigateur continue d'afficher l'ancienne version en cache.

### Pour changer un numéro de soutien (Wave / NITA / AMANA)

Dans `_source/chemistry-quest.jsx`, cherche `const SUPPORT = [` (tout en haut du
fichier) et modifie les champs `value` (numéro sans espaces) et `display`
(numéro affiché). Recompile ensuite avec la commande ci-dessus.

---

*Construire sur du roc, pas sur du sable.*
