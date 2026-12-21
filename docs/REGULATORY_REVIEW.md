# Revue réglementaire et documentaire

Revue datée du 21 décembre 2026. Prochaine revue prévue le 21 juin 2027, ou plus tôt après un texte nouveau ou une correction signalée.

Cette revue trace les lectures et les limites. Elle ne constitue pas une consultation juridique, une certification de conformité ou une validation de chaque leçon par un organisme officiel.

## Règles appliquées

- Distinguer texte officiel, fiche de certification, support universitaire, bibliothèque logicielle, hypothèse pédagogique et donnée utilisateur.
- Enregistrer la version, les dates de publication ou consolidation, la date de consultation, le localisateur, la juridiction et le statut d’accès dans `content/sources.json`.
- Ne pas transformer un extrait indexé en lecture intégrale.
- Ne pas inventer une clause DTU, un débit réglementaire, une courbe fabricant, un PRP ou une valeur manquante.
- Conserver les conflits apparents comme `non confirmé` au lieu de choisir silencieusement une date.
- Faire prévaloir le dossier contractuel, les textes applicables confirmés, les notices fabricant et la validation professionnelle.

## Référentiels et certifications

| Sujet | Source principale | Lecture et usage |
|---|---|---|
| BTS FED initial | `fed-initial`, mars 2014 | PDF intégral de 123 pages, utilisé pour comparer les nomenclatures |
| BTS FED consolidé | `fed-consolide`, consolidation du 27 octobre 2023 | PDF intégral de 127 pages, base de l’inventaire consolidé |
| RNCP38361 FED | Fiche France compétences consultée le 21 décembre 2026 | Échéance d’enregistrement au 31 décembre 2028 et correspondances lues |
| RNCP37292 TP études CVC | Fiche France compétences | Activités et blocs BC01 à BC03 |
| RNCP43120 GCB | Fiche France compétences | Nouveau référentiel applicable à partir du 1er septembre 2027 selon la fiche |
| RNCP43163 PiBC | Fiche France compétences | Correspondance et blocs lus sur la fiche |
| RNCP43165 FCTE | Fiche France compétences | Correspondance et blocs lus sur la fiche |

Les correspondances entre certifications ne sont pas déduites des seuls titres. Elles reprennent les rubriques de correspondance des fiches consultées. L’échéance d’enregistrement RNCP n’est pas présentée comme la dernière session d’examen.

## Reconciliation de l’inventaire FED

- `S8.A-A6` et `S10.4` ne sont pas créés, car ils sont absents du PDF consolidé consulté.
- `S8.A-A8`, Combustion appliquée, est présent et couvert par M04.
- `S10.7`, Maintenance, est présent et couvert par M18.
- Les nomenclatures initiales et consolidées ne sont pas mélangées sans correspondance explicite.
- L’inventaire et le manifeste contiennent chacun 296 entrées avec les mêmes identifiants. Le validateur contrôle cette égalité et les liens vers les leçons, exercices, calculateurs et cas.

## Calendrier FED : non confirmé

Deux lectures restent en conflit :

- l’extrait indexé de l’arrêté du 9 novembre 2026 associé à `legifrance-gcb` indique une dernière session FED en 2028 et une première session GCB en 2029 ;
- la liste éduscol de décembre 2026 associée à `eduscol-bts` affiche FED 2029.

La page intégrale de l’arrêté n’a pas pu être lue par l’outil. Le statut affiché dans l’application et dans `content/official-inventory.json` est donc `non confirmé`. Aucune année n’est présentée comme arbitrée.

## Valeurs normatives effectivement enregistrées

Seulement trois valeurs sont inscrites dans `content/regulatory-values.json` :

1. calendrier RE2020 pour les périmètres listés par la page officielle, avec effet au 1er mai 2026 ;
2. objectifs EET affichés de -40 % en 2030, -50 % en 2040 et -60 % en 2050 par rapport à 2010 ;
3. échéance de l’enregistrement RNCP38361 au 31 décembre 2028.

Chacune possède une source datée, un localisateur, un périmètre et une date de revue. Ces valeurs ne sont pas utilisées comme des constantes universelles dans les calculateurs.

## Lectures bloquées ou partielles

| Domaine | Statut | Conséquence dans l’application |
|---|---|---|
| BACS, `bacs` | Texte consolidé bloqué | Aucune valeur BACS normative intégrée |
| DTU CVPB, `dtu-cvpb-library` | Métadonnées et résumés seulement | Aucune clause précise citée sans texte intégral |
| Ventilation des logements, `ventilation-logements` | Extraits indexés | Aucun tableau de débit présenté comme validé |
| ASHRAE Handbook, `ashrae` | Page directe bloquée | PsychroLib et vecteurs accessibles utilisés, sans miroir de la page |
| Arrêté GCB, `legifrance-gcb` | Extrait indexé | Conflit de calendrier maintenu ouvert |

La liste CSTB de février 2026 identifie les DTU publiés, mais ne remplace pas leur contenu normatif. Les DTU ne sont pas reproduits.

## Revue des méthodes techniques

PsychroLib 2.5.0 est utilisé en SI via le paquet npm `psychrolib` 1.1.1. Les tests reprennent des vecteurs du dépôt PsychroLib, du support MIT et du support PSU. L’exemple MIT utilise des approximations et des références d’enthalpie propres au document : ses valeurs ne sont pas confondues avec les résultats PsychroLib.

Les propriétés de fluides frigorigènes, les facteurs PRP, les coefficients fabricant et les courbes propriétaires restent à fournir et à documenter par l’utilisateur. Le mode `user_data` ne simule pas ces données.

## Procedure de prochaine revue

1. Réouvrir les sources officielles, pas seulement les extraits indexés.
2. Comparer les versions et consigner toute nouvelle date de consolidation.
3. Résoudre le calendrier FED uniquement sur preuve localisée.
4. Revérifier les entrées modifiées et leurs liens dans le manifeste.
5. Régénérer les contenus, exécuter les validateurs et tous les tests.
6. Mettre à jour les versions et le cache selon `VERSIONING.md`.
