# Déploiement GitHub Pages

## Configuration du dépôt

Dans `Settings > Pages`, choisir `Source : GitHub Actions`. Ne pas sélectionner le déploiement depuis une branche si le workflow personnalisé est utilisé.

Le dépôt prévu est `Xianos51/Base-CVC`, donc le site sera disponible sous :

[https://xianos51.github.io/Base-CVC/](https://xianos51.github.io/Base-CVC/)

Cette URL est une cible de déploiement, pas une affirmation que la publication est déjà active.

## Workflow

`.github/workflows/ci.yml` vérifie les pull requests :

- installation avec `npm ci` ;
- lint, typage et validateurs ;
- 225 tests et seuils de couverture ;
- audit npm ;
- build et 27 tests Playwright sur Chromium, Firefox et WebKit.

`.github/workflows/deploy.yml` répète les contrôles sur `main` et sur déclenchement manuel, puis utilise `configure-pages`, `upload-pages-artifact` et `deploy-pages`. Les actions sont épinglées par SHA complet. Les permissions sont `contents: read`, `pages: write` et `id-token: write`.

Le répertoire publié est `dist`. `public/.nojekyll` est copié dans le build pour éviter le traitement Jekyll.

## Base et routes

La configuration Vite utilise `/Base-CVC/` par défaut. Pour un autre sous-chemin :

```bash
VITE_BASE=/autre-chemin/ npm run build
```

Pour publier à la racine d’un domaine :

```bash
VITE_PAGES_ROOT=true npm run build
```

Les routes sont des hashes, par exemple `/Base-CVC/#/calculateurs/CALC-24`. Elles ne nécessitent pas de règle de réécriture 404 vers `index.html`. Le service worker est enregistré avec `import.meta.env.BASE_URL` et sa portée découle de l’URL du script.

## Vérification après publication

1. Ouvrir la racine et un lien profond dans un profil neuf.
2. Contrôler que les fragments et schémas répondent avec le bon sous-chemin.
3. Attendre `navigator.serviceWorker.ready`, recharger une fois en ligne puis tester hors ligne.
4. Vérifier une mise à jour depuis la version précédente et la suppression de l’ancien cache.
5. Contrôler les en-têtes HTTP, la compression, le manifeste, les icônes et l’installation PWA.
6. Répéter le parcours clavier, axe, les exports et l’affichage à 390 px.
7. Vérifier le pied de version, le commit et la date de build.
8. Confirmer qu’aucune requête métier ou télémétrie externe n’apparaît.

## Retour arrière

Publier à nouveau un commit précédent validé avec un nom de cache compatible ou supérieur. Ne pas supprimer les anciens caches manuellement chez les utilisateurs. Tester le retour arrière avec un profil ayant déjà installé la version retraitée.
