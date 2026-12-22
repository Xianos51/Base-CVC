# Rapport de validation

Exécution locale du 22 décembre 2026 sur Node.js 22.24.0, version applicative 1.1.0.

## Résultat

| Contrôle | Résultat |
|---|---|
| Génération des contenus | 296 entrées, 23 modules, 48 calculateurs, 333 questions, 6 cas, 150 cartes |
| Validateur de contenus | Réussi, avec exemples de leçon et distracteurs génériques interdits |
| Validateur statique des calculateurs | 48 registres et vecteurs validés |
| Typage TypeScript | Réussi en mode strict |
| ESLint | Aucune erreur ni avertissement |
| Tests Vitest | 243 tests réussis dans 7 fichiers |
| Couverture du domaine critique et du stockage | 97,49 % instructions, 92,21 % branches, 98,98 % fonctions, 99,36 % lignes |
| Tests Playwright | 30 tests réussis : 10 scénarios sur Chromium, Firefox et WebKit |
| axe WCAG A et AA | Aucune violation sur 7 pages représentatives dans chacun des 3 moteurs |
| Build de production | Réussi, fragments tous sous 500 ko brut |
| Audit npm | 0 vulnérabilité |

Les seuils de couverture configurés sont de 90 % pour chaque métrique globale incluse. Le périmètre est `src/domain/**/*.ts` et `src/app/storage.ts`, hors types et JSON. Les composants sont exercés par Playwright plutôt que dilués dans ce ratio.

## Scénarios E2E exécutés sur chaque moteur

1. Lien profond CALC-24, altitude 500 m, rechargement, pied de version, icônes PWA 192 et 512, lien d’évitement et absence de requête externe.
2. Sauvegarde d’un scénario, persistance après rechargement et lecture des exports JSON et CSV.
3. Mode examen sans classe de correction ni progression enregistrée avant le résultat final.
4. Installation du service worker, présence des icônes et du fragment de questions dans le cache, puis rechargement du tableau de bord et d’un lien profond hors ligne.
5. Diagnostic adaptatif avec niveau global, niveaux par domaine, correction détaillée, parcours personnalisé et unicité des 20 XP après un nouveau départ.
6. Export complet avec réponses et positions du brouillon, effacement des deux clés, import du fichier et reprise à la deuxième situation.
7. Parcours M00 : leçon, calculateur intégré avec résultat 2,5, cinq erreurs volontaires, niveau du quiz, cinq corrections, analyse axe et reprise des erreurs.
8. Exports SVG, PNG et CSV du diagramme, signature PNG, dimensions 1200 × 664 et conservation du ratio.
9. Analyse axe des routes `/`, `/diagnostic`, `/modules/M00` en pratique, `/modules/M06` avec diagramme, `/calculateurs/CALC-24`, `/cas/CASE-01` et `/donnees`.
10. Absence de débordement horizontal à 390 × 844 px sur le tableau de bord, le diagnostic, M00 en pratique, CALC-24 et CASE-01.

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

Les tests démontrent les comportements automatisés et la présence des contenus à la date indiquée. Ils ne certifient ni la progression réelle de chaque apprenant, ni la conformité réglementaire, ni tous les critères WCAG, ni les performances sur un appareil réel. Les séquences autres que M00 sont générées à partir des méthodes et limites des calculateurs ; elles nécessitent une revue pédagogique humaine continue avant enrichment.
