# CVC Exécution Academy

Application web française de révision et de calcul pédagogique pour les études d’exécution CVC et plomberie. Version 1.0.1, revue le 21 décembre 2026.

L’application fonctionne sans compte, sans backend et sans télémétrie. Elle ne valide ni une installation, ni un dossier réglementaire, ni une conformité contractuelle. Ne pas y saisir de données confidentielles de projet.

## Contenus

- 23 modules M00 à M22 et 48 calculateurs CALC-01 à CALC-48.
- 333 questions corrigées, 6 études de cas synthétiques de 20 situations et 150 cartes de révision.
- 296 entrées d’inventaire reliées à un manifeste : 197 `approfondi`, 68 `essentiel`, 26 `repere` et 5 `hors_perimetre`.
- Diagnostic de prérequis adaptatif avec option « pas encore étudié », variantes à graine reproductible, XP, badges et révision espacée locale.
- Exports JSON, CSV, SVG et PNG, impression avec pied de version, thème clair ou sombre.
- PWA installable selon le navigateur et noyau précaché après une première visite réussie.

Les valeurs par défaut sont pédagogiques, pas normatives. Les données fabricant, les courbes propriétaires et les valeurs non relues restent en mode `user_data` ou sont explicitement marquées comme non confirmées.

## Démarrage local

Prérequis : Node.js 22.24.0 et npm.

```bash
npm ci
npm run dev
```

Commandes principales :

```bash
npm run generate:content   # régénère les JSON depuis les scripts sources
npm run generate:icons     # régénère les PNG 192 et 512 depuis icon.svg
npm run validate:content   # contrôle les liens, volumes, sources et versions
npm run validate:calculators
npm run typecheck
npm run lint
npm test
npm run test:coverage
npm run build
npm run test:e2e           # build puis Chromium, Firefox et WebKit
npm audit --audit-level=high
```

Pour les tests navigateur locaux :

```bash
npx playwright install --with-deps chromium firefox webkit
npm run test:e2e
```

## Utilisation hors ligne et données personnelles

Ouvrir l’application en ligne une première fois et attendre la fin de l’installation du service worker. Les fragments applicatifs, les contenus et les six schémas sont alors précachés. Les navigations ultérieures utilisent le réseau si possible puis le cache en secours. Les ressources jamais mises en cache ne sont pas garanties hors ligne.

La progression et les scénarios sont stockés dans `localStorage`, jamais dans le Cache API. Les boutons de la page `Données locales` permettent l’export, l’import validé et l’effacement. L’effacement du navigateur ne supprime pas les fichiers déjà exportés.

## Déploiement

Le workflow GitHub Actions produit un site avec la base `/Base-CVC/` et des routes par hash. Après fusion sur `main`, il faut activer GitHub Pages avec la source `GitHub Actions` dans les paramètres du dépôt. L’URL prévue est alors :

[https://xianos51.github.io/Base-CVC/](https://xianos51.github.io/Base-CVC/)

Le déploiement n’est pas déclaré actif tant que cette activation et le workflow n’ont pas été vérifiés. Voir [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Documentation

- [Revue réglementaire et documentaire](docs/REGULATORY_REVIEW.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Méthodes de calcul et validation](docs/CALCULATION_METHODS.md)
- [Rapport de validation](docs/VALIDATION.md)
- [Accessibilité](docs/ACCESSIBILITY.md)
- [Performance](docs/PERFORMANCE.md)
- [Sécurité et confidentialité](docs/SECURITY.md)
- [Versionnement](docs/VERSIONING.md)
- [Déploiement](docs/DEPLOYMENT.md)
- [Notices tierces](docs/THIRD_PARTY_NOTICES.md)
- [Couverture des contenus](docs/COVERAGE.md)
- [Validation des 48 calculateurs](docs/CALCULATION_VALIDATION.md)

## Structure

- `scripts/` : sources des contenus, génération et validateurs.
- `content/` : JSON générés, à ne pas modifier manuellement.
- `src/domain/` : calculs purs, psychrométrie, hydraulique et PID.
- `src/app/` : routeur, état React et stockage validé.
- `src/features/` et `src/components/` : interface.
- `tests/` : tests Vitest unitaires et de domaine.
- `e2e/` : tests Playwright, axe, exports, mobile et hors ligne.
- `public/` : manifeste, icône, schémas, service worker et notices distribuées.
