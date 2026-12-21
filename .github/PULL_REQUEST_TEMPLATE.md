## Résumé

- Objectif et périmètre du changement :
- Contenus, calculateurs ou interfaces concernés :

## Références et réglementaires

- Sources modifiées avec version, date et localisateur :
- Valeurs normatives ajoutées ou modifiées :
- Points restant `non confirmé` ou en `user_data` :

## Vérification

- [ ] `npm run generate:content` puis revue du diff généré
- [ ] `npm run validate:content`
- [ ] `npm run validate:calculators`
- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm run test:coverage` avec seuils de 90 % respectés
- [ ] `npm audit --audit-level=high`
- [ ] `npm run test:e2e` sur Chromium, Firefox et WebKit

Résultats et éventuels échecs non liés :

## Accessibilité, confidentialité et hors ligne

- [ ] Clavier, libellés, focus, cibles et responsive vérifiés
- [ ] Axe exécuté sur les pages modifiées
- [ ] Aucun compte, secret, télémétrie ou donnée confidentielle ajouté
- [ ] Cache PWA versionné et rechargement hors ligne testé si les ressources changent
- [ ] Notices tierces mises à jour si une dépendance change

## Déploiement

- Version package, métadonnées et cache alignés :
- Actions manuelles requises après fusion :
