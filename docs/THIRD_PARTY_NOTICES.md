# Notices tierces

Le fichier [public/THIRD_PARTY_NOTICES.txt](../public/THIRD_PARTY_NOTICES.txt) est copié dans `dist/THIRD_PARTY_NOTICES.txt` à chaque build. Il contient les textes de licence des bibliothèques distribuées avec l’application. La page `Sources` de l’application y donne accès.

## Bibliothèques runtime

| Composant | Version | Licence | Notice |
|---|---|---|---|
| React et React DOM | 19.3.1 | MIT | Copyright Meta Platforms, Inc. and affiliates |
| Scheduler, si inclus par React | Version verrouillée | MIT | Copyright Meta Platforms, Inc. and affiliates |
| PsychroLib, paquet npm | 1.1.1, bibliothèque 2.5.0 | MIT | Copyright 2018-2020 The PsychroLib Contributors |
| Équations et coefficients PsychroLib | ASHRAE Handbook 2017 chapitre 1 | Notice MIT de PsychroLib | Copyright 2017 ASHRAE Handbook Fundamentals |
| Runtime Rolldown généré par Vite | Version verrouillée | MIT | Copyright 2024-present VoidZero Inc. and Contributors |
| Vite, outil de build | 8.4.5 | MIT | Copyright 2019-present VoidZero Inc. and Vite contributors |

La notice Rolldown renvoie également à sa liste de licences tierces pour les parties dérivées de bibliothèques externes. Aucun code Rolldown n’est modifié manuellement dans le dépôt.

## Outillage de développement

Ces paquets servent aux tests et au build ; ils ne sont pas regroupés comme bibliothèques runtime dans l’application :

| Outil | Licence du paquet |
|---|---|
| Playwright | Apache-2.0 |
| axe-core/playwright | MPL-2.0 |
| TypeScript | Apache-2.0 |
| Vitest et couverture V8 | MIT |
| ESLint et plugins | MIT pour les paquets directs concernés |
| Définitions de types | Généralement MIT, vérifier chaque paquet verrouillé |

Les versions exactes et les dépendances transitives sont dans `package-lock.json`. Les licences doivent être revérifiées lors d’une mise à jour, pas supposées identiques pour toujours.

## Contenus et documents

- Les schémas `CASE-01.svg` à `CASE-06.svg` sont des créations synthétiques du projet, sans logo ni plan réel.
- L’icône `public/icon.svg` est originale. Les PNG 192 et 512 sont générés depuis ce SVG par `npm run generate:icons`, sans image tierce.
- Aucune police externe n’est téléchargée : la pile de polices système est utilisée.
- Les PDF officielles, DTU, supports ASHRAE, MIT et PSU ne sont pas redistribués dans `public/`.
- Les courtes valeurs de validation et références sont citées avec leur source. Les droits des tables et documents restent ceux de leurs ayants droit.
- Le nom MIT dans `MIT OpenCourseWare` désigne l’institut et non la licence MIT du logiciel. Toute redistribution future d’un support de cours exige la vérification de sa licence Creative Commons propre.

## Mise à jour

À chaque changement de dépendance runtime, mettre à jour les notices, reconstruire et vérifier le fichier publié. Ne pas supprimer une notice au motif qu’un bundler a supprimé les commentaires.
