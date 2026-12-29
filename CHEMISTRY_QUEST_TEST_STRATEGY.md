# Chemistry Quest — Stratégie de test

Créé le 29 décembre 2026 (directive maîtresse 001, § 27). Ce document dit quels tests existent, comment les lancer, et ce qu'ils prouvent ou ne prouvent pas.

Règle : un résultat n'est écrit que s'il vient d'une exécution réelle, sur l'état du code indiqué. Un contrôle de syntaxe n'est jamais une validation scientifique, une validation d'interface ou une validation par des utilisateurs.

## Commandes

Toutes se lancent depuis `_source/`, à l'intérieur du site (le dossier parent doit contenir `index.html`, `service-worker.js` et les fichiers construits).

| Commande | Ce qu'elle vérifie |
| --- | --- |
| `npm test` | tests unitaires et scientifiques des moteurs (`tests/*.test.mjs`) |
| `npm run build` | construction de `app.js`, `labs*.js`, `i18n-*.js`, `viewer3d.js` |
| `npm run qa:h2o` | parcours H₂O de bout en bout dans Chrome, 15 étapes, 3 configurations |
| `npm run qa:saves` | protection de 7 sauvegardes d'élèves (jeu, carnet, défis, notes, 2 parcours, révisions), chacune abîmée puis de forme inattendue : une copie exacte doit exister après le parcours de l'application |
| `npm run qa:a11y` | accessibilité axe-core (WCAG 2.0 à 2.2 AA) et affichage (débordement horizontal, images cassées, écran presque vide) de 85 écrans, 3 configurations, plus les erreurs JavaScript et de console |
| `npm run qa:offline` | chaque fichier de la liste du service worker existe et est mis en cache ; rechargement sans réseau |
| `npm run qa` | les quatre contrôles en navigateur à la suite |

Les contrôles en navigateur utilisent Chrome (chemin par défaut `/usr/bin/google-chrome`, sinon variable `CQ_CHROME`) et les dépendances de développement `playwright-core` et `axe-core`. Ils écrivent leurs résultats exacts dans `_source/qa/resultats/`, qui n'est jamais envoyé sur GitHub.

Configurations : français thème sombre 390 × 844 ; arabe (droite à gauche) thème clair 360 × 780 ; anglais thème clair 1 280 × 800.

## Le parcours H₂O (P1)

1. Accueil (5 modes). 2. Mode Jeu. 3. Mission 1 (H₂) réussie, ce qui ouvre « L'eau ». 4. « L'eau » accessible. 5. Construction fausse (O–H) refusée, avec explication. 6. H₂O validée par le moteur scientifique. 7. Deuxième réussite sans XP en plus. 8. Fiche de l'eau dans l'atlas. 9. L'eau ouverte dans l'atelier des molécules. 10. Sauvegarde sur l'appareil. 11. Progression retrouvée après redémarrage. 12. Export du fichier « Mon laboratoire ». 13. Import sur un appareil vierge. 14. Une sauvegarde de version future est gardée en copie exacte, avec un message. 15. Aucune erreur JavaScript.

Chaque étape est vérifiée à l'écran et dans la sauvegarde (`cq:game`).

## Sauvegardes

`tests/safestore.test.mjs` couvre les sauvegardes absentes, valides, abîmées (JSON illisible, autre chose qu'un objet), de version inconnue (absente, 0, négative, décimale, en texte), de version future, incomplètes (champs manquants) et en partie illisibles. Il couvre aussi le stockage plein (aucune écriture par-dessus l'original) et la conservation des missions inconnues après une réussite.

## Ce qui n'est pas couvert

- Vrais téléphones, tablettes, écrans tactiles, stylets : à faire par le fondateur ou des testeurs.
- Temps de chargement sur un vrai réseau mobile.
- Gestes tactiles (pincer, glisser) : seuls la souris et le clavier sont simulés.
- Lecteurs d'écran réels (TalkBack, VoiceOver) : axe-core contrôle des règles, pas l'expérience d'écoute.
- Relecture humaine des textes, dont l'arabe.

## Historique des exécutions

| Date | Version | Tests unitaires | H₂O | Accessibilité | Hors connexion |
| --- | --- | --- | --- | --- | --- |
| 29 déc. 2026 | 0.99.45 + contrôles (branche dev) | 360 / 360 | — | 85 écrans × 3 : 0 défaut d'accessibilité, 0 problème d'affichage, 0 erreur de console ; sauvegardes : 14 cas sur 14 protégés (0.99.44 : 0 sur 14) | — |
| 29 déc. 2026 | 0.99.45 (branche pilote) | 360 / 360 | 15 / 15 étapes × 3 | 85 écrans × 3, 0 défaut | 25 / 25 fichiers, rechargement réussi |
| 29 déc. 2026 | 0.99.44 (en ligne) | 349 / 349 | non exécuté (outil créé ensuite) | 5 modes × 3, 0 défaut | 24 / 25 (icône iPhone absente) |
