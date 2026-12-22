# Sécurité et confidentialité

## Modèle de confiance

- Aucun compte, backend métier, cookie publicitaire ou télémétrie.
- Aucun envoi des saisies à un serveur applicatif.
- Recherche et calculs exécutés localement.
- Liens externes uniquement lorsque l’utilisateur choisit de consulter une source, avec `target="_blank"` et `rel="noreferrer"`.
- Consigne visible : ne pas saisir de données confidentielles de projet.

L’hébergement GitHub Pages reçoit néanmoins les requêtes HTTP normales, dont l’adresse IP et les journaux techniques propres au fournisseur. « Hors ligne » et « local » ne signifient pas anonymat réseau.

## Stockage et imports

Les données restent dans `localStorage` sous une clé versionnée, avec une seconde clé pour le brouillon de diagnostic, y compris terminé afin de conserver les corrections. Le Cache API contient uniquement les ressources applicatives, pas la progression ou les scénarios.

L’import est limité à 2 Mo et 50 scénarios. Il vérifie la version, la structure, le brouillon de diagnostic, ses réponses booléennes ou « not_studied » et les positions choisies bornées, les nombres finis, les résultats, les compteurs, les dates ISO UTC, les intervalles et les routes locales. Les champs inconnus ne sont pas recopiés. Un import invalide ne remplace pas l’état courant.

Les contenus importés sont rendus comme texte React. Aucune API `dangerouslySetInnerHTML` n’est utilisée. Le validateur recherche aussi cette API dans `App.tsx` et `Footer.tsx`.

Les exports JSON et CSV sont générés localement. La sauvegarde JSON complète inclut le brouillon de diagnostic. Le CSV commence par un BOM et échappe guillemets, séparateurs et retours à ligne. L’utilisateur doit protéger les fichiers exportés et vérifier leur destination avant partage. La fonction CSV ne prétend pas neutraliser les formules de tableur : ne pas exporter de valeurs non fiables dans un tableur sans contrôle.

## Service worker

Seuls les GET de même origine sont interceptés. Les anciennes versions du cache applicatif sont supprimées à l’activation. Une réponse de navigation non réussie n’écrase pas le HTML précaché. Le nom du cache suit la version package et le validateur contrôle cette correspondance.

## Chaîne de construction

- Dépendances directes à version exacte et `package-lock.json` commuté.
- `npm ci` en intégration continue.
- `npm audit --audit-level=high` : 0 vulnérabilité lors de la revue du 21 décembre 2026.
- Actions GitHub épinglées par SHA complet et permissions limitées.
- Dependabot hebdomadaire pour npm et GitHub Actions, avec revue humaine avant fusion.
- Aucun secret nécessaire au build ou à l’exécution.

GitHub Pages ne permet pas ici de définir un en-tête Content-Security-Policy personnalisé dans le dépôt. Aucune protection CSP n’est donc déclarée. Les en-têtes réellement servis devront être vérifiés lors du déploiement.

## Signalement et effacement

Signaler un problème sans joindre de secret, de donnée personnelle ou de dossier confidentiel. Pour effacer les données locales, utiliser la page `Données locales` : l’action tente de retirer la sauvegarde et le brouillon, puis signale un effacement incomplet. Utiliser ensuite les réglages du navigateur si nécessaire. Cette action ne supprime pas les exports déjà téléchargés ni les journaux du fournisseur d’hébergement.
