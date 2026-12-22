# Méthodes de calcul et validation

Le registre faisant autorité est `content/calculators.json`, généré depuis `scripts/calculator-data.mjs`. Chaque outil affiche méthode, formule, unités, origines, domaine de validité, limites, sources et vecteurs. Le rapport détaillé est `docs/CALCULATION_VALIDATION.md`.

## Familles de modèles

- Conversions, résistances, déperditions, apports, DJU et puissances : bilans statiques en régime permanent avec unités explicites.
- Hydraulique et aéraulique : débits, Reynolds, Darcy-Colebrook, pertes singulières, HMT, NPSH et similitude. Le régime transitionnel n’utilise pas une corrélation unique improvisée.
- Psychrométrie : PsychroLib 2.5.0 en SI, pression manuelle ou atmosphère standard selon altitude, mélange, batterie froide, batterie chaude et récupération.
- Froid : cycles à enthalpies fournies par l’utilisateur. Aucune table de fluide ou isoligne propriétaire n’est inventée.
- Plomberie : ECS, bouclage, évacuation avec rayon hydraulique fourni et méthode rationnelle pour eaux pluviales.
- Environnement : équivalent CO2 et TEWI simplifiés avec PRP et facteur réseau datés à fournir.
- Acoustique, électricité, régulation, économie, essais et pilotage : formules explicites et limites pédagogique affichées.

Les valeurs `assumption` et `educational_default` sont modifiables et non normatives. Le mode `user_data` exige une donnée identifiée et vérifiée par l’utilisateur.

## Cas limites explicites

- CALC-24 utilise la pression saisie si l’altitude vaut 0, sinon `GetStandardAtmPressure` et affiche la pression calculée.
- CALC-27 retourne `Indéfinie : puissance nulle` pour l’écart relatif si le débit théorique est nul, au lieu de diviser par zéro.
- CALC-38 retourne `Indéfinie : niveaux égaux` pour une soustraction de niveaux égaux.
- Colebrook refuse le régime transitionnel sans méthode spécifique et impose 100 itérations maximum avec tolérance de solveur 1e-12.
- Le PID borne commande, intégrale, pas de temps et nombre de pas, puis signale la saturation.
- Tout nombre non fini produit une erreur au lieu d’être exporté comme résultat valide.

## Vecteurs externes et invariants

- PSU ME320 Lecture 21 : Reynolds 194770, rugosité relative 0,001, facteur de Darcy proche de 0,02107 ; conduite lisse proche de 0,0157.
- Tests PsychroLib SI : pressions de saturation, rapport de saturation, propriétés d’air humide et pressions d’atmosphère standard.
- Cas ASHRAE example 1 cité par ces tests : 40 °C sec, 20 °C humide, 101325 Pa.
- README PsychroLib : point de rosée 21,3094 °C à 25 °C et 80 % HR.
- Support MIT pages 4 et 5 : approximations propres à l’exemple, distinguées des équations et références PsychroLib.
- Invariants de mélange : conservation de la masse sèche, de l’eau et de l’énergie.
- Batterie froide : comportements aux facteurs de contournement 0 et 1 et détection de condensation.

## Tolérances réelles

Pour les vecteurs génériques de `tests/calculators.test.ts`, l’écart maximal accepté est :

```text
max(1e-6, abs(valeur attendue) × 1e-5)
```

Les tests PSU, PsychroLib et les invariants possèdent leurs propres tolérances dans `tests/hydraulics.test.ts` et `tests/psychrometrics.test.ts`. Le résidu de Colebrook est notamment contrôlé à 1e-10 et plusieurs invariants à 1e-9. Ces tolérances vérifient des calculs dans leur domaine documenté, pas la validité physique universelle.

## Exécution

```bash
npm run validate:calculators
npm test
npm run test:coverage
```

Chaque calculateur possède un cas nominal, un cas limite et un cas erreur. Des tests supplémentaires couvrent dispatch, bornes, avertissements, saturations, imports et téléchargements. Les seuils de couverture globaux du domaine critique et du stockage sont fixés à 90 % pour instructions, branches, fonctions et lignes dans `vitest.config.ts`.

## Progression et révision

Une première réussite sur une question donne 10 XP, une réussite ultérieure 2 XP. Le premier diagnostic terminé donne 20 XP et un badge, sans nouvelle récompense après un redémarrage. Une notion marquée « pas encore étudié » oriente les recommandations sans être comptée comme une erreur. Le niveau d’un quiz est « Acquis » à partir de 80 % de réussites, « En construction » à partir de 50 %, sinon « À revoir ». Ce niveau est local au quiz et ne constitue pas une certification. Terminer un cas donne 50 XP une seule fois. L’intervalle initial est de 1 jour, puis il est multiplié par une facilité bornée entre 1,3 et 3,5 et plafonnée à 3650 jours. Une erreur ramène l’intervalle à 1 jour. Les graines des variantes sont reproductibles.
