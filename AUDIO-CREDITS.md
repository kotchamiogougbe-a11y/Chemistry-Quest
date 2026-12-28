# Chemistry Quest — Origine et licences des sons

Mis à jour le 19 décembre 2026 (version 0.99.31-dev.11). Ce fichier recense chaque musique, ambiance et effet
sonore de l'application : qui l'a créé, avec quel outil, sous quelle licence. Toute nouvelle
ressource sonore y est ajoutée **avant** d'être intégrée.

## 1. Ce qui est intégré aujourd'hui

| Élément | Nature | Auteur | Outil | Licence | Fichier |
|---|---|---|---|---|---|
| Thème de Chemistry Quest (5 notes : degrés 1-5-3-6-8) | mélodie originale | KOTCHAMI (Chemistry Quest) | code Web Audio, dans app.js | propriété de KOTCHAMI | aucun : généré en direct |
| Six ambiances (exploration moléculaire, voyage dans l'univers, chimie du vivant, concentration, émerveillement, aventure scientifique) | musique générative originale : enchaînements d'accords, arpèges et clochettes tirés au hasard à chaque écoute | KOTCHAMI (Chemistry Quest) | code Web Audio, dans app.js | propriété de KOTCHAMI | aucun |
| Passages entre univers | balayage ascendant original | KOTCHAMI | code Web Audio | propriété de KOTCHAMI | aucun |
| Effets sonores (liaison, réaction, réussite, découverte, grande étape, explosion, pétillement) | sons synthétisés originaux | KOTCHAMI | code Web Audio | propriété de KOTCHAMI | aucun |
| Ambiance « Royaume des cristaux » (direction artistique « Crystal Kingdom » du cahier GRAND MASTER 001 ; morceau non composé, ambiance générative) | musique générative originale : cloches claires, nappes sinusoïdales, accords majeurs et lydiens | KOTCHAMI (Chemistry Quest) | code Web Audio | propriété de KOTCHAMI | aucun : généré en direct |
| Couches de la musique (atmosphère, harmonie, rythme, orchestration) | même musique, répartie en quatre couches réglables | KOTCHAMI | code Web Audio | propriété de KOTCHAMI | aucun |

Aucun échantillon, aucun enregistrement et aucune musique d'un tiers ne sont utilisés. Les
enchaînements d'accords sont des formules harmoniques courantes, libres de droits ; les mélodies
et les arrangements sont originaux. L'inspiration recherchée (douceur, magie, curiosité) est une
direction d'ambiance : aucune œuvre existante n'est copiée ni imitée note pour note.

## 2. Comment ajouter une musique plus tard

Pour chaque nouvelle composition (enregistrement, musicien, outil de génération), ajouter une
ligne avec : titre, auteur ou outil (et version), date, licence exacte, preuve conservée (contrat,
facture, capture des conditions d'utilisation), droit d'usage commercial (oui ou non), et fichier.

Points à vérifier avant d'intégrer un morceau produit par un outil de génération musicale :
- les conditions de l'outil autorisent-elles l'usage commercial, et pour quel abonnement ?
- qui détient les droits du morceau produit ?
- le morceau ne reprend-il pas une mélodie existante reconnaissable ?

En cas de doute, demander l'avis d'un juriste avant la publication.

## 3. Choix techniques

- Musique coupée par défaut ; l'application est entièrement utilisable en silence.
- Aucun fichier audio à télécharger : la musique fonctionne hors connexion et ne pèse rien.
- La musique se met en pause quand l'application passe en arrière-plan, et peut s'arrêter
  automatiquement après 15, 30 ou 60 minutes.

## 4. Moteur audio du jeu (AUDIO ENGINE 001, 19 décembre 2026)

- Logique pure dans `_source/engines/audio.js` (testée par `tests/audio.test.mjs`) ; le lecteur Web Audio de l'application exécute ses décisions.
- Bus distincts : général, musique, ambiance, effets, narration, sonification. La narration et la sonification n'ont **aucun contenu** pour l'instant : leurs réglages existent, le son non.
- Profils : immersion, concentration, cinématique, classe, relaxation, silence ; préférences gardées sur l'appareil (`cq:audio`).
- Aucune information n'est donnée seulement par le son ; un refus de lecture (navigateur, lecture automatique) ne bloque jamais une mission.
- Les douze titres proposés par le cahier (Origins of Matter, Atomic Symphony, Crystal Kingdom…) sont des **directions artistiques** : aucun de ces morceaux n'est composé ni intégré.

### Matrice événement → état audio → ressource → test

| Événement du jeu | Effet sonore | Couches musicales | Ressource | Intervalle minimal | Test |
|---|---|---|---|---|---|
| mission.start | transition (une note) | atmosphère et harmonie ; rythme et orchestration retirés | synthèse | 400 ms | auaudit : « construction : rythme retiré » |
| build.add (atome posé) | step | — | synthèse | 120 ms | audio.test « événements rapides » ; auaudit (12 atomes → regroupés) |
| build.bond (liaison) | bond | — | synthèse | 120 ms | audio.test |
| build.remove | soft | — | synthèse | 160 ms | audio.test |
| check.error | soft (signal doux) | rythme retiré | synthèse | 300 ms | auaudit « erreur : signal doux » |
| hint | discover | — | synthèse | 400 ms | audio.test |
| success | milestone (thème) + atténuation de la musique | orchestration ajoutée | synthèse | 800 ms | auaudit « thème joué une seule fois » |
| mission.exit | — | quatre couches | — | — | audio.test |
| entrée dans une mission cristalline | — | ambiance « Royaume des cristaux » (au début d'une mesure) | synthèse | — | auaudit « monde des cristaux » |
| narration (API prête, aucun contenu) | — | musique et ambiance à 25 % | — | — | audio.test, auaudit « narration » |
