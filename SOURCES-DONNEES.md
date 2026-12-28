# Sources et vérification des données des fiches d'éléments

Contrôle complet réalisé le 7 décembre 2026 (version 0.99.26). Chaque valeur des 118 fiches a été comparée à des références indépendantes, par un script (`audit/data/compare.py`).

## Références utilisées
- **Base `mendeleev`** (Python, version de 2026) : données compilées avec leurs sources (NIST Atomic Spectra Database pour les énergies d'ionisation, masses atomiques UICPA, températures et masses volumiques du Handbook CRC, électronégativités de Pauling, isotopes et demi-vies issus de NUBASE/ENSDF).
- **Données de Wikipédia** (fichier `PeriodicTableJSON`, dépôt GitHub Bowserinator), pour un second avis.
- **Paquet `periodictable`** (masses atomiques NIST), pour un troisième avis sur les masses.
- **PubChem** pour les rayons de van der Waals (valeur vérifiée sur le titane : 187 pm).

## Résultat par type de donnée
| Donnée | Résultat |
|---|---|
| Masses atomiques (118) | conformes |
| Températures de fusion et d'ébullition | conformes (tolérance 15 °C / 25 °C) ; carbone et arsenic corrigés (sublimation) |
| Masses volumiques des solides et liquides | conformes (tolérance 5 %) ; radium 5 → 5,5 g/cm³ |
| Masses volumiques des gaz | **corrigées** : l'ancienne table les arrondissait au millième de g/cm³ (hydrogène et hélium affichaient 0 g/L). Valeurs à 0 °C et 1 atm. |
| Électronégativités (Pauling) | conformes ; laissées vides là où aucune valeur mesurée n'existe |
| Énergies de première ionisation | **15 mises à jour** vers les valeurs du NIST : Tc, Pm, Ta, W, Re, Os, Ir, At (mesure de 2013), Fr, Ac, Th, Pu, Bk, Es, et Lr ajouté (mesure de 2015) |
| Rayons de van der Waals | conformes à PubChem (source unique et cohérente) |
| États physiques | conformes ; francium passé de « liquide » à « indéterminé » (jamais observé en quantité visible) |
| Configurations électroniques | conformes ; Ds et Rg suivent les calculs relativistes récents (marquées « prédites » dans l'application) |
| Isotope de référence (nombre de masse) | conforme à l'isotope le plus abondant |
| Abondances isotopiques (84 éléments) | conformes (écart < 0,5 point) |
| Demi-vies (31 isotopes) | conformes |
| Découvreurs et dates | 70 fiches corrigées en 0.99.24 (voir le journal des nouveautés) |

## Valeurs marquées « estimé » dans l'application
Valeurs jamais mesurées sur un échantillon visible : température de fusion et masse volumique de l'astate et des éléments 100 à 103, masse volumique de l'einsteinium et du radium, masse volumique des éléments 104 à 118. Elles restent affichées avec « ≈ » et la mention « estimé », parce qu'elles donnent un ordre de grandeur utile, mais elles ne doivent pas être présentées comme des mesures.

## Désaccords entre sources (non corrigés, dans la marge d'incertitude)
- Demi-vie du protactinium-231 : 32 800 ans affiché ; les évaluations récentes vont de 32 570 à 32 760 ans.
- Demi-vie de l'américium-243 : 7 370 ans affiché ; NUBASE 2020 donne 7 350 ans.

## Constantes et calculs (à partir de 0.99.28-dev.1)

Les calculs scientifiques sont regroupés dans `_source/engines/` et vérifiés par `_source/tests/engines.test.mjs` (`npm test`).

- Constantes : CODATA 2022 (NIST SP 961, mai 2024) — h, c et e exacts depuis la redéfinition du SI (2019) ; énergie de Rydberg 13,605693122990 eV ; rapport m_p/m_e = 1836,152673426 ; u = 931,49410372 MeV ; a0 = 52,9177210544 pm. (Valeurs CODATA 2018 jusqu'à la version 0.99.33-dev.4.)
- Valeurs de référence des tests : énergies d'ionisation de H (13,598434 eV) et He⁺ (54,417760 eV, *Handbook*), Lyman α (121,567 nm, vide) : NIST ASD ; raies de Balmer dans l'air : NIST, *Handbook of Basic Atomic Spectroscopic Data* (mêmes valeurs que le labo Spectres) ; raie D2 du sodium (589,1583 nm vide, 588,9950 nm air) : NIST.
- Passage vide → air : formule de l'IAU (Morton 2000, d'après Ciddor 1996), celle qu'utilise le NIST.
- Statut des données affichées : « mesuré » (sans mention), « estimé », « prédit » (Z ≥ 104), « modèle » (électronégativité de Pauling, rayon de van der Waals) — voir `dataStatus` dans `chemistry-quest.jsx`.

## Fiche de métadonnées par valeur (validée le 7 décembre 2026)

Fichier `_source/data/metadata.js`. Pour chaque propriété : unité, définition, conditions, méthode (en français, anglais et arabe), source avec date de consultation. Pour chaque valeur :

- **origine** : expérimentale, calculée, estimée, prédite, inconnue, contestée ou documentaire ;
- **confiance** (champ séparé) : élevée si la valeur est mesurée, ou calculée à partir de mesures, et vérifiée sur au moins deux sources ; moyenne si une seule source (rayon de van der Waals : PubChem seul) ; faible pour une estimation ou une prédiction ;
- **incertitude** : vide tant que la source utilisée ne la fournit pas (aucune n'est inventée) ;
- **historique** : modifications relevées entre la version 0.99.3, plus ancienne copie conservée, et 0.99.27, avec leur raison.

Limite connue : pour la masse, la fusion, l'ébullition, la densité et l'électronégativité, la source d'origine de la table n'a pas été conservée ; la fiche indique donc la vérification faite (base mendeleev, qui cite le CRC Handbook, et PeriodicTableJSON) plutôt qu'une source primaire valeur par valeur.

## Données étendues (0.99.28-dev.4, vérifiées le 8 décembre 2026)

Fichier `_source/data/extended.js` ; scripts de vérification livrés dans `audit/data2/`.

- **Affinité électronique** : compilation « Electron affinity (data page) » de Wikipédia (consultée le 8 décembre 2026 ; chaque valeur y renvoie à sa publication), comparée à mendeleev 1.4.0, PeriodicTableJSON et PubChem (paquet periodic-table-data 1.1.1). Une valeur est « mesurée et confirmée » si au moins une autre source concorde à 1 % près. Gallium (0,301 166 eV : Tang et al., J. Chem. Phys. 152, 114303, 2020 ; Gibson et al., Phys. Rev. A 100, 052512, 2019) et thallium (0,320 053 eV : Walter et al., Phys. Rev. A 101, 052511, 2020) vérifiés sur la publication primaire. Treize mesures récentes (Sc, Y, La, Ce, Pr, Nd, Gd, Tb, Dy, Lu, Ta, Th, U) ne sont confirmées par aucune autre source : statut « contestée ». Les valeurs marquées † dans la compilation (imagerie de vitesse) ont une confiance moyenne, une révision de cette méthode ayant été annoncée en 2025. Les affinités négatives ne sont pas affichées : l'élément est signalé « sans anion stable ».
- **Rayon covalent** : Cordero et al., Dalton Trans. 2008, 2832–2838, transcrit par mendeleev 1.4.0 et periodictable 2.1.0 (92 valeurs identiques). Carbone : valeur sp³ (76 pm) ; Mn, Fe, Co : spin faible. He, Ne, Ar, Fr : estimées.
- **Énergies d'ionisation successives** : NIST ASD (via mendeleev), comparées à PeriodicTableJSON ; éléments 1 à 36, au plus 8 valeurs ; une valeur n'est retenue que si les deux concordent à 0,5 % près.
- **Charge nucléaire effective** : calculée (règles de Slater, 1930), non stockée.

## Points triples et critiques (0.99.28-dev.7, vérifiés le 8 décembre 2026)

Fichier `_source/data/phase.js`, 11 corps simples. Sources comparées : bibliothèque « chemicals » 1.5.2 (C. Bell, licence MIT ; pour les fluides, valeurs des équations d'état de référence du NIST), page Wikipédia « Triple point » et page « Critical points of the elements (data page) » (valeurs du CRC Handbook of Chemistry and Physics). Concordance à 1 % près pour l'azote, l'oxygène, l'argon, le krypton, le xénon ; hydrogène « normal » (13,957 K) ; points de désaccord conservés et affichés : pression critique du néon (2,66 ou 2,76 MPa), pression du point triple du mercure (1,65 × 10⁻⁴ ou 2,67 × 10⁻⁴ Pa) et sa pression critique (172 ou 161 MPa). Pression du point triple de l'arsenic, de l'iode et du radon : une seule source. La bibliothèque « chemicals » donne pour le soufre et le phosphore des points triples manifestement erronés (187,6 K et 139,4 K) : ces éléments ne sont pas retenus. Hélium exclu : pas de point triple solide-liquide-gaz.

## Ions à un seul électron (0.99.28-dev.16)

- Raies de He⁺ : NIST, Handbook of Basic Atomic Spectroscopic Data, « Strong Lines of Helium », lignes He II, https://physics.nist.gov/PhysRefData/Handbook/Tables/heliumtable2.htm (38 raies ; références GM65 et MK00b ; consulté le 8 décembre 2026).
- Masse de la particule α : CODATA 2022 (Mohr et al., Rev. Mod. Phys. 97, 025002, 2025), mα/mₑ = 7294,299 541 71.
- Masse atomique du lithium 7 : 7,016 003 4366(45) u, NIST, Atomic Weights and Isotopic Compositions.
- Histoire de la série de Pickering : AIP, « Williamina Fleming and the peculiar spectrum of ζ Puppis » (https://www.aip.org/spectrum-zeta-puppis) ; AIP, « The He⁺ spectrum as proving ground » (https://www.aip.org/he-spectrum-as-proving-ground) ; arXiv:2402.14734.

## Raies de l'hydrogène, toutes séries (0.99.28-dev.14)

NIST, Handbook of Basic Atomic Spectroscopic Data (J. E. Sansonetti, W. C. Martin), « Strong Lines of Hydrogen », https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable2.htm, consulté le 8 décembre 2026. 30 raies : 8 dans le vide (Lyman), 22 dans l'air (Balmer à Humphreys). Références citées par le NIST : MK00a (Mohr et Kotochigova, 2000) et RCWM80 (Reader, Corliss, Wiese, Martin, 1980).

## Particules (0.99.28-dev.11)

Masses au repos du proton, du neutron et de l'électron (en u et en MeV/c²) : CODATA 2022, NIST, reprises par le Particle Data Group, « Physical constants », Review of Particle Physics 2025 (https://pdg.lbl.gov/2025/reviews/rpp2025-rev-phys-constants.pdf). Charge élémentaire : valeur exacte du SI (2019).

## Voyage historique (0.99.28-dev.8, vérifié le 8 décembre 2026)

Les textes des jalons et les valeurs prédites sont dans `chemistry-quest.jsx` (`HI_MS`, `HI_SRC` et `MEN_T`). Chaque jalon affiche ses sources.

| Jalon | Fait retenu | Sources |
|---|---|---|
| 1669 | Brand, phosphore, premier découvreur connu d'un élément | Wikipedia « History of the periodic table » |
| 1789 | Lavoisier : 33 substances simples, dont 23 éléments au sens actuel | Traité élémentaire de chimie (Gutenberg n° 52489) ; table traduite (Le Moyne College) |
| 1829 | Triades de Döbereiner | RSC « Table formation » ; RSC 2019 |
| 1858 | Cannizzaro : ensemble cohérent de masses atomiques | RSC 2019 |
| 1862 | Vis tellurique, un tour = 16 unités | RSC « Table formation » |
| 1863–1866 | Newlands, loi des octaves | RSC 2019 ; Britannica |
| 1869–1871 | Tableau ; cases vides ; prédictions détaillées de 1871 (44, 68, 72) ; inversion Te/I | Lente 2019 ; Foundations of Chemistry 2018 ; Purdue |
| 1875 | Lecoq de Boisbaudran : gallium par spectroscopie, isolé la même année | Britannica ; Linda Hall Library |
| 1879 | Nilson : scandium ; Cleve reconnaît l'éka-bore et prévient Mendeleïev | Wikipedia « Mendeleev's predicted elements » |
| 1886 | Winkler : germanium ; mesures publiées en 1887 | Wikipedia « Germanium » (J. prakt. Chem. 36, 1887) |
| 1894–1898 | Argon (1894), hélium (1895), néon, krypton, xénon (1898) | Davies, Science Progress 2012 ; Science History Institute |
| 1913 | Moseley : spectres X, numéro atomique ; Co (27) avant Ni (28) | Linda Hall Library ; NIST |
| 2016 | UICPA, 28 novembre : Nh, Mc, Ts, Og | IUPAC ; Pure Appl. Chem. 88 (2016) 1225 |

Points non retenus faute de source vérifiée : l'histoire de la masse volumique du gallium corrigée sur l'indication de Mendeleïev ; la masse volumique prédite pour l'éka-bore. Les masses volumiques prédites pour l'éka-aluminium (6,0) et l'éka-silicium (5,5) sont de seconde main et restent à confirmer sur l'article de 1871.

## Journal des modifications des données

Les données des éléments sont dans `_source/data/elements.js`. Le test `tests/data.test.mjs` en calcule l'empreinte : il échoue dès qu'une valeur change. Chaque modification doit être consignée ici (date, élément, propriété, ancienne et nouvelle valeur, source), puis l'empreinte mise à jour dans le test.

| Date | Version | Modification | Source |
| --- | --- | --- | --- |
| 2026-12-08 | 0.99.28-dev.4 | Ajout des données étendues (affinité électronique, rayon covalent, ionisations successives) dans `data/extended.js`, avec leur propre empreinte. | Voir « Données étendues » |
| 2026-12-07 | 0.99.28-dev.2 | Données déplacées du fichier de l'application vers `data/elements.js`, sans aucun changement de valeur (empreinte de référence : `8972c2b4236ba0b5`). | — |
