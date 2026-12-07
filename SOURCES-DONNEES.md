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
