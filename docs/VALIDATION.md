# Rapport de validation

Exécution locale du 21 décembre 2026 sur Node.js 22.24.0, version applicative 1.0.1.

## Résultat

| Contrôle | Résultat |
|---|---|
| Génération des contenus | 296 entrées, 23 modules, 48 calculateurs, 333 questions, 6 cas, 150 cartes |
| Validateur de contenus | Réussi |
| Validateur statique des calculateurs | 48 registres et vecteurs validés |
| Typage TypeScript | Réussi en mode strict |
| ESLint | Aucune erreur ni avertissement |
| Tests Vitest | 234 tests réussis dans 6 fichiers |
| Couverture du domaine critique et du stockage | 97,46 % instructions, 92,99 % branches, 98,71 % fonctions, 99,32 % lignes |
| Tests Playwright | 27 tests réussis : 9 scénarios sur Chromium, Firefox et WebKit |
| axe WCAG A et AA | Aucune violation sur 6 pages représentatives dans chacun des 3 moteurs |
| Build de production | Réussi, fragments tous sous 500 ko brut |
| Audit npm | 0 vulnérabilité |

Les seuils de couverture configurés sont de 90 % pour chaque métrique globale incluse. Le périmètre est `src/domain/**/*.ts` et `src/app/storage.ts`, hors types et JSON. Les composants sont exercés par Playwright plutôt que dilués dans ce ratio.

## Scénarios E2E exécutés sur chaque moteur

1. Lien profond CALC-24, altitude 500 m, rechargement, pied de version, icônes PWA 192 et 512, lien d’évitement et absence de requête externe.
2. Sauvegarde d’un scénario, persistance après rechargement et lecture des exports JSON et CSV.
3. Mode examen sans classe de correction ni progression enregistrée avant le résultat final.
4. Installation du service worker, présence des icônes et du fragment de questions dans le cache, puis rechargement du tableau de bord et d’un lien profond hors ligne.
5. Diagnostic de prérequis avec cinq options, notions non étudiées, second bloc de remédiation puis de synthèse, recommandations et unicité des 20 XP après un nouveau départ.
6. Export complet avec brouillon et mention « pas encore étudié », effacement des deux clés, import du fichier et reprise à la deuxième situation.
7. Exports SVG, PNG et CSV du diagramme, signature PNG, dimensions 1200 × 664 et conservation du ratio.
8. Analyse axe des routes `/`, `/diagnostic`, `/modules/M06`, `/calculateurs/CALC-24`, `/cas/CASE-01` et `/donnees`.
9. Absence de débordement horizontal à 390 × 844 px sur le tableau de bord, le diagnostic, CALC-24 et CASE-01.

## Commandes

```bash
npm run generate:content
npm run validate:content
npm run validate:calculators
npm run typecheck
npm run lint
npm run test:coverage
npm audit --audit-level=high
npm run test:e2e
```

## Limites de cette preuve

Les tests démontrent les comportements automatisés à la date indiquée. Ils ne certifient ni les contenus pédagogiques, ni la conformité réglementaire, ni tous les critères WCAG, ni les performances sur un appareil réel. Les lectures manuelles et mesures de terrain restant à faire sont listées dans les documents/accessibilité et performance.
