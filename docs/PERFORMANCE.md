# Performance

## Build mesuré le 21 décembre 2026

Build Vite de production avec la base `/Base-CVC/`. Les tailles ci-dessous sont celles affichées par Vite, arrondies.

| Fragment | Brut | gzip |
|---|---:|---:|
| HTML | 1,56 ko | 0,59 ko |
| CSS principal | 16,08 ko | 4,28 ko |
| Runtime | 0,59 ko | 0,35 ko |
| Application | 102,84 ko | 31,28 ko |
| React | 217,87 ko | 67,92 ko |
| PsychroLib | 9,63 ko | 2,56 ko |
| Questions | 450,59 ko | 17,49 ko |
| Modules | 178,32 ko | 10,24 ko |
| Cas | 70,52 ko | 5,52 ko |
| Inventaire | 304,52 ko | 22,44 ko |
| Registres | 179,22 ko | 27,76 ko |

Le JavaScript des fragments listés représente environ 185,56 ko gzip, hors schémas, icônes et en-têtes HTTP. Tous les fragments sont sous le seuil d’avertissement Vite de 500 ko brut. Les source maps sont générées pour la traçabilité et ne contiennent pas de données utilisateur.

Les contenus sont des imports statiques et les `modulepreload` sont présents dans le HTML. Ce choix favorise le fonctionnement hors ligne complet plutôt que le chargement différé de routes jamais visitées.

## Service worker et réseau

Le premier chargement en ligne précache le HTML, les fragments détectés, le manifeste, les deux icônes et les six schémas. Une ressource essentielle en échec fait échouer l’installation au lieu de laisser un faux sentiment de disponibilité hors ligne. Les navigations suivantes privilégient le réseau puis le cache. Les autres ressources de même origine utilisent le cache puis le réseau.

Aucun test ne mesure actuellement le temps réel de première installation du cache sur mobile. Cette métrique doit être relevée avant optimisation ou affirmation.

## Mesures restant à effectuer

- Lighthouse mobile et profil Performance sur appareil représentatif, avec cache vide puis cache installé.
- LCP, CLS et INP sur un appareil mobile milieu de gamme et un réseau lent.
- Poids transféré réel avec les en-têtes GitHub Pages, compression Brotli éventuelle et mise en cache HTTP.
- Coût mémoire du parsing des 333 questions et des 296 entrées.
- Temps d’installation initial du service worker et comportement à la mise à jour.
- Vérification que les source maps publiées sont bien nécessaires en production.

Aucune valeur LCP, CLS ou INP n’est affirmée sans ces mesures. Les tailles de build ne sont pas des Core Web Vitals.
