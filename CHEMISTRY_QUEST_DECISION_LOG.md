# Chemistry Quest — Journal des décisions

Créé le 29 décembre 2026 (directive maîtresse 001, § 30). Une ligne par décision, la plus récente en haut. « Fondateur » = décision du fondateur ; « Pilote » = choix technique de la session pilote, réversible, signalé au fondateur.

| Date | N° | Décision | Par | Conséquence |
| --- | --- | --- | --- | --- |
| 29 déc. 2026 | D-006 | Contrôles en navigateur versionnés dans `_source/qa/`, avec `playwright-core` 1.66.1 et `axe-core` 4.14.1 en dépendances de développement (aucune n'entre dans l'application publiée). | Pilote | Les contrôles ne dépendent plus d'une machine de travail. |
| 29 déc. 2026 | D-005 | Sauvegardes : une sauvegarde abîmée, de version inconnue ou future, ou en partie illisible, est gardée en copie exacte (`cq:quarantaine:…`) avant toute écriture, et l'élève est prévenu. Si la copie échoue, rien n'est écrit par-dessus l'original. Les copies ne sont jamais effacées automatiquement ; elles font partie de « Mon laboratoire ». Les missions inconnues d'une version sont gardées (`keep`). | Fondateur (principe), Pilote (mise en œuvre) | Aucune perte silencieuse ; voir `engines/safestore.js`. |
| 29 déc. 2026 | D-004 | Les quatre autres points de l'audit P0 (branche `dev`, rangement des fichiers historiques, licence, documents R1/R2) attendent une analyse détaillée ; aucune opération irréversible d'ici là. | Fondateur | En attente. |
| 29 déc. 2026 | D-003 | Une seule session pilote intègre, teste, prépare et publie sur `main`. Les autres sessions travaillent isolées (branches ou espaces séparés) et ne publient jamais sur `main` sans coordination ni autorisation. | Fondateur | La session pilote tient la cohérence d'ensemble. |
| 29 déc. 2026 | D-002 | Publication sur `main` : la session pilote publie elle-même une version stable, seulement après les vérifications et l'accord explicite du fondateur pour cette version précise. Un accord ne vaut pas pour les versions suivantes. | Fondateur | Remplace la règle du 28 déc. qui prévoyait une publication automatique. |
| 29 déc. 2026 | D-001 | Conserver les acquis de la 0.99.44 : ni reprise de zéro, ni architectures concurrentes, ni reconstruction de ce qui existe ; fiabiliser, vérifier les parcours réels, puis avancer pas à pas. | Fondateur | Cadre de toutes les interventions. |
