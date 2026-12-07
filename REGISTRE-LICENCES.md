# Chemistry Quest — Registre des licences

Mis à jour le 3 décembre 2026 (version 47). Ce registre recense tout ce qui est intégré à
l'application, et ce qui a seulement été étudié comme référence. Les cas ambigus doivent être
vérifiés par un juriste avant toute utilisation commerciale.

## 1. Composants intégrés

| Composant | Version | Site officiel | Licence | Où | Obligations | Modifications |
|---|---|---|---|---|---|---|
| React, React DOM | 19.2.8 | react.dev | MIT | app.js | conserver la mention de droits et la licence (THIRD-PARTY-NOTICES.txt) | aucune |
| qrcode-generator | 1.4.4 | github.com/kazuhikoarase/qrcode-generator | MIT | app.js | idem ; « QR Code » est une marque de DENSO WAVE | aucune |
| Données PubChem (ionisation, rayon de van der Waals) | periodic-table-data 1.1.1 (données du 25/09/2023) | pubchem.ncbi.nlm.nih.gov/periodic-table | données publiques (NIH) ; paquet sous MIT | app.js (IE1, RVDW) | citer la source à l'écran et dans THIRD-PARTY-NOTICES.txt | valeurs seules, mises en tableaux |
| Raies spectrales (atomes neutres, 380–750 nm) | NIST Handbook of Basic Atomic Spectroscopic Data (SRD 108), tableaux « Strong Lines », consultés en décembre 2026 | physics.nist.gov/PhysRefData/Handbook | valeurs mesurées (faits) reprises avec attribution ; base de données de référence NIST | labs.js (SPC_LINES) | citer la source à l'écran et dans THIRD-PARTY-NOTICES.txt | environ 300 valeurs (longueur d'onde, intensité relative), sans le texte des tableaux |
| three.js (+ OrbitControls) | 0.170.0 | threejs.org | MIT | viewer3d.js | idem | aucune (seules les parties utilisées sont incluses) |
| Polices Cormorant Garamond, Space Grotesk, Space Mono | @fontsource 5.3.0 | fonts.google.com | SIL OFL 1.1 | font-*.woff2 | fournir la licence (OFL-polices.txt) ; ne pas vendre les polices seules | aucune |
| Police Poppins 700 italique (logo uniquement, convertie en tracés) | @fontsource/poppins 5.0.14 | fonts.google.com | SIL OFL 1.1 | aucun fichier de police livré : lettres du logo dessinées en vectoriel (index.html, app.js, icônes) | l'OFL autorise l'usage de la police dans un logo | aucune |

Les trois bibliothèques MIT sont compatibles avec une diffusion gratuite ou payante de
Chemistry Quest, à condition de conserver leurs mentions de droits.

## 2. Données scientifiques

| Données | Source | Usage | Remarque |
|---|---|---|---|
| Abondances isotopiques | NIST, via la bibliothèque Python « periodictable » | fiches des éléments | données factuelles, recoupées avant intégration |
| Périodes radioactives | ICRP 107, via « radioactivedecay » | fiches, réacteur | idem |
| Énergies de liaison mesurées | évaluation des masses atomiques (AME) | noyaux légers et quelques noyaux de référence | valeurs factuelles ; les autres sont calculées (formule de Weizsäcker) et marquées « ≈ » |
| Longueurs de liaison, angles VSEPR, constantes d'équilibre d'estérification | valeurs d'enseignement usuelles | molécules, laboratoire de réactions | valeurs moyennes, signalées comme approchées |

Tous les textes, exercices, simulations et illustrations de l'application sont originaux.
La musique et les effets sonores sont originaux et générés par le code ; leur origine et leurs licences sont tenues dans AUDIO-CREDITS.md.

## 3. Étudiés comme références, non intégrés

| Outil | Licence | Décision |
|---|---|---|
| 3Dmol.js | BSD-3-Clause | non intégré pour l'instant ; utilisable plus tard (surfaces, orbitales) en conservant copyright, conditions et clause de non-responsabilité |
| JSmol | LGPL | non intégré : bibliothèque lourde ; l'intégration imposerait de respecter les obligations LGPL (redistribution et modifications de la bibliothèque) |
| Avogadro | à vérifier composant par composant | référence de conception seulement ; aucun code repris |
| PhET (simulations HTML) | CC BY-NC 4.0, licence commerciale à part | référence pédagogique seulement ; rien n'est copié ni redistribué |
| ChemCollective | CC BY-NC-ND | référence pédagogique seulement ; rien n'est copié ni redistribué |
| Manuels (dont OpenStax) | licences variées | aucun contenu copié ; contenus rédigés de façon originale |

## 4. Architecture (séparation des couches)

- Couche scientifique : moteur des molécules (valences, formule, familles, géométrie VSEPR), données des éléments et des noyaux, dans chemistry-quest.jsx.
- Couche de simulation : réacteur (fusion, fission, chaîne), cinétique et équilibre de l'estérification, dans chemistry-quest.jsx.
- Couche de visualisation : viewer3d.js (three.js) reçoit seulement un modèle (atomes, liaisons, couleurs, rayons) et renvoie les sélections ; il ne contient aucune règle chimique. Si WebGL est absent, l'application revient à l'affichage 3D simplifié intégré.

## 5. Règle pour la suite

Avant d'ajouter une bibliothèque ou une ressource : noter ici son nom, sa version, son site, sa
licence, ses dépendances, les obligations d'attribution, les restrictions, les modifications
apportées et la compatibilité avec une diffusion commerciale ; ajouter sa mention dans
THIRD-PARTY-NOTICES.txt ; préférer les licences MIT, BSD ou Apache-2.0.
