# Accessibilité

Cible : WCAG 2.2 niveau AA. Cette cible ne signifie pas que tous les critères sont prouvés par les tests automatisés.

## Mesures implémentées

- Structure avec en-tête, navigation, contenu principal et pied de page.
- Lien d’évitement qui focus le contenu sans casser le routeur par hash.
- Focus visible, navigation clavier et comportement natif des liens modifiés.
- Libellés de formulaires, fieldsets et légendes pour les questions.
- Nom accessible aligné sur le texte visible du logo et du bouton de thème.
- Liens de listes avec cible d’au moins 24 px de haut.
- Contrastes de texte vérifiés par axe sur les pages testées, thèmes clair et sombre disponibles.
- Respect de `prefers-reduced-motion` et absence d’animation indispensable.
- Tableaux avec en-têtes portées et conteneur à défilement horizontal plutôt que débordement de page.
- Mise en page testée à 390 × 844 px sans débordement horizontal sur cinq routes.
- Pied de version à l’écran et dans les styles d’impression.
- Messages d’erreur et avertissements en texte, sans communication par la seule couleur.

## Vérifications automatisées

`e2e/app.spec.ts` exécute axe avec les tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` et `wcag22aa` sur :

- le tableau de bord ;
- le diagnostic de prérequis ;
- M00 avec son calculateur intégré ;
- M06 avec son diagramme intégré ;
- un calculateur ;
- une étude de cas ;
- la page de données locales.

Les 7 pages passent sans violation détectée sur Chromium, Firefox et WebKit au 22 décembre 2026. Le résultat détaillé du quiz M00 est également analysé. Le test clavier vérifie aussi le lien d’évitement et la conservation de la route.

## Contrôles manuels encore requis

- Parcours complet avec NVDA, JAWS et VoiceOver, y compris tableaux, graphiques SVG et quiz.
- Zoom à 200 % et 400 %, mode texte espacé et orientation paysage sur appareil réel.
- Vérification des contrastes dans tous les états, y compris succès, erreur, désactivé et impression.
- Revue des diagrammes interactifs avec clavier et technologie d’assistance. Les SVG possèdent des alternatives textuelles de contexte mais pas encore une table de données équivalente pour chaque courbe.
- Test des cibles tactiles et de l’espacement sur petit écran réel.
- Revue humaine de la langue, des titres de pages et des annonces de changements dynamiques.

Toute affirmation de conformité complète devra attendre ces contrôles et la correction des problèmes trouvés.
