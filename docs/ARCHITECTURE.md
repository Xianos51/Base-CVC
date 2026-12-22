# Architecture

## Principe

Application statique React 19 et TypeScript en mode strict, construite avec Vite 8. Aucun backend, compte, service de télémétrie ou appel API métier n’est requis. Les calculs s’exécutent dans le navigateur.

## Couches

### Contenus et génération

`scripts/content-data.mjs` définit les modules et cas. `scripts/calculator-data.mjs` définit les champs, unités, origines, formules, limites et vecteurs des 48 outils. `scripts/learning-data.mjs` contient les introductions, objectifs et les six leçons rédigées de M00. `scripts/generate-content.mjs` produit les JSON de `content/` en reliant chaque thème à un calculateur par mots-clés. `scripts/generate-sources.mjs` produit le registre des sources.

Les JSON générés ne sont pas édités manuellement. Les validateurs contrôlent identifiants uniques, liens, volumes, statuts, sources, versions, pied de page et absence de tiret cadratin dans les contenus visibles.

### Domaine

- `src/domain/calculators/` : validation commune des entrées et dispatch des calculs.
- `src/domain/common/math.ts` : assertions, nombres finis, Colebrook, graine et formatage.
- `src/domain/psychrometrics/moistAir.ts` : états d’air humide et processus, avec PsychroLib en SI.
- `src/domain/controls/pid.ts` : simulation déterministe bornée.
- `src/domain/diagnostic.ts` : adaptation, niveaux, corrections et parcours du diagnostic de prérequis.
- `src/domain/types.ts` : contrats partagés.

Les fonctions de calcul ne modifient pas le stockage et ne dépendent pas du DOM. Elles rejettent les entrées hors bornes, les divisions impossibles et les résultats non finis. Certains résultats indéfinis sont des textes explicites plutôt que `NaN` ou `Infinity`.

### Application

`src/App.tsx` compose le fournisseur d’état, le layout et le routeur. Les routes utilisent le hash, par exemple `#/calculateurs/CALC-24`, pour fonctionner sur GitHub Pages sans réécriture serveur. Les liens natifs conservent les ouvertures modifiées et les nouveaux onglets.

`src/app/state.tsx` fournit l’état React, `src/app/state-context.ts` expose le contexte et son hook, et `src/app/navigation.ts` gère les routes par hash séparément des composants. `src/app/storage.ts` gère la version, la validation, les imports et exports, les scénarios, les XP, les badges et la révision espacée. Les écritures `localStorage` sont temporisées après les changements d’état. Le brouillon de diagnostic possède une clé dédiée, incluse dans la sauvegarde complète et restauré à l’import. Une corruption ou un échec de lecture revient à l’état initial sans bloquer les calculs.

### Interface

Les pages sont dans `src/features/`, les composants communs dans `src/components/`. `Modules.tsx` organise chaque module en trois onglets : leçon repliable, exemple avec `CalculatorPanel`, puis quiz. Les calculateurs et diagrammes associés sont réutilisés dans la page au lieu de seulement être liés. Le CSS responsive inclut navigation clavier, focus visible, thèmes, réduction de mouvement, cibles de 24 px minimum pour les liens de listes et impression. Le pied de page est présent sur toutes les routes et à l’impression.

## Build et fragments

Vite injecte la date de build et le commit court. La base par défaut est `/Base-CVC/` ; `VITE_BASE` peut la remplacer et `VITE_PAGES_ROOT=true` sélectionne `/`.

Les fragments séparent React, PsychroLib, questions, modules, cas, inventaire et registres. Ils restent des imports statiques afin que le noyau complet puisse être précaché. Le HTML de production contient les `modulepreload` correspondants.

## Service worker

`public/sw.js` utilise un cache nommé avec la version applicative. À l’installation :

1. lire `index.html` et exiger une réponse réussie ;
2. repérer les scripts, feuilles de style, `modulepreload`, icônes et manifeste ;
3. ajouter les PNG 192 et 512 ainsi que les six schémas ;
4. exiger le succès de tous les ajouts essentiels avant `skipWaiting`.

À l’activation, les anciens caches du préfixe applicatif sont supprimés. Pour une navigation, le réseau est tenté puis `index.html` en cache sert de secours. Pour les autres GET de même origine, le cache est consulté puis le réseau. Les requêtes non GET et externes ne sont pas interceptées.

Les données utilisateur ne sont jamais écrites dans ce cache.

## Stockage versionné

La version 1 de sauvegarde contient XP, thème, diagnostic, recommandations, scénarios, progression, cas terminés, badges et dernière route. La sauvegarde complète ajoute le brouillon de diagnostic, validé avec son étape, ses questions, ses réponses booléennes ou « not_studied », les positions choisies et son indicateur d’adaptation. Le brouillon terminé est conservé pour afficher les corrections après rechargement ; seuls le redémarrage et l’effacement explicite le suppriment. L’import est limité à 2 Mo et 50 scénarios. Il vérifie les nombres finis, résultats, compteurs, facilités, intervalles, niveaux de maîtrise, dates ISO UTC et routes locales. Les propriétés inconnues sont retirées lors de la reconstruction de l’état. L’effacement tente de retirer les deux clés et signale tout échec dans l’interface.
