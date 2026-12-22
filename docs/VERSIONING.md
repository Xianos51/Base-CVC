# Versionnement et mise à jour

## Règles

Le projet utilise une présentation Semantic Versioning :

- majeur : changement incompatible de sauvegarde, de routes ou d’usage ;
- mineur : contenus ou fonctionnalités compatibles ;
- correctif : correction sans changement d’interface attendue.

La version 1.0.0 correspond au premier noyau complet validé le 21 décembre 2026. La version 1.0.1 corrige le diagnostic avec des prérequis dédiés et une option « pas encore étudié ». La version 1.1.0 ajoute les résultats détaillés, les parcours guidés, les calculateurs intégrés et les leçons alimentées par les méthodes des calculateurs. Elles ne certifient pas les référentiels réglementaires.

Trois versions sont suivies :

1. `package.json` et `package-lock.json` pour l’application ;
2. `content/meta.json` pour les métadonnées et contenus ;
3. `CACHE_NAME` dans `public/sw.js` pour les ressources précachées.

Le validateur exige `meta.app_version === package.version` et la présence de la version package dans le service worker. Toute mise à jour doit aussi revoir `content_version`, `official_inventory_version` et `calculator_registry_version` selon la nature du changement.

## Contenus générés

Ne pas éditer les JSON de `content/` ni les rapports générés à la main. Modifier les scripts sources puis exécuter :

```bash
npm run generate:content
npm run validate:content
npm run validate:calculators
```

`generated_at` est l’horodatage réel de génération. `reviewed_at` est la date de revue humaine et ne change pas automatiquement. `next_review_at` est fixé au 22 juin 2027 pour cette version.

## Sauvegardes

`STORAGE_VERSION` reste à 1 tant que la forme est compatible. Tout changement de structure exige :

- soit un validateur capable de lire l’ancienne version et une migration explicite ;
- soit un refus clair avec export préalable, sans écrasement silencieux.

Les dates acceptées sont ISO UTC avec `Z`, avec ou sans millisecondes. Les routes sont locales et ne sont jamais parsées comme des dates. Les intervalles de révision sont limités à 3650 jours.

## Cache et déploiements

À chaque version dont les ressources changent, mettre à jour le suffixe de `CACHE_NAME`, par exemple `v1-0-1`. L’activation supprime les anciens caches du préfixe. Tester une mise à jour avec un ancien cache présent, pas seulement dans un profil neuf.

Le pied de page affiche version package, date de revue, date de build et commit court. En CI, `VITE_COMMIT` peut être fourni par le workflow ; à défaut, la configuration lit le commit Git local.

## Checklist de release

1. Revue réglementaire et manuelle des contenus modifiés.
2. Mettre à jour package, métadonnées, journal et cache.
3. Régénérer et vérifier qu’aucun changement involontaire n’apparaît.
4. Exécuter typage, lint, validateurs, couverture, audit, build et les 30 tests E2E.
5. Vérifier les licences, l’absence de secrets et le diff.
6. Régénérer les icônes avec `npm run generate:icons` si le SVG change, puis tester la mise à jour PWA depuis la version précédente.
7. Fusionner sur `main`, vérifier le workflow Pages et faire une revue sur le site déployé.

## Journal 1.1.0

- Diagnostic avec niveau global, niveaux par domaine, corrections et parcours personnalisé conservés localement.
- Modules en trois étapes avec leçons repliables, exemples résolus, calculateurs et diagrammes intégrés.
- M00 entièrement rédigé ; autres modules structurés à partir des méthodes et vecteurs des calculateurs, avec revue humaine continue requise.
- 333 questions sans anciens distracteurs génériques, quiz avec niveau et reprise des erreurs ; 243 tests unitaires et 30 tests E2E.

## Journal 1.0.1

- Douze situations de diagnostic dédiées aux prérequis, avec propositions variées et bonnes réponses distribuées.
- Option « pas encore étudié » compatible avec les exports, imports et recommandations.
- Contrôles axe et mobile étendus au diagnostic ; 234 tests unitaires et 27 tests E2E.

## Journal 1.0.0

- Noyau des 23 modules, 48 calculateurs, 333 questions, 6 cas et 150 cartes.
- Inventaire et manifeste de 296 entrées avec statuts et sources.
- Diagnostic, quiz, révision espacée, XP, badges, exports et stockage local validé.
- PsychroLib SI, vecteurs externes, tests unitaires et couverture seuillée.
- PWA, fragments précachés, routes par hash, accessibilité automatisée et tests sur trois moteurs.
- Workflows CI et GitHub Pages avec actions épinglées.
