export const moduleGuides = {
  M00: {
    introduction: 'Reprendre les outils de calcul indispensables avant les modules CVC. Chaque notion est expliquée avec un exemple résolu, puis un calculateur et un quiz pour vérifier ce que vous avez compris.',
    objectives: [
      'Convertir une grandeur sans changer sa valeur et vérifier le résultat par le calcul inverse.',
      'Résoudre les équations, surfaces et variations utilisées dans les notes de calcul CVC.',
      'Interpréter une moyenne, un écart et une incertitude avant de conclure.'
    ],
    sections: [
      {
        summary: 'Une conversion multiplie ou divise par un facteur : elle change un nombre et son unité, pas la grandeur physique. On convertit dans une unité commune, puis on contrôle par l’opération inverse.',
        keyPoints: [
          '1 kW = 1 000 W et 1 m³/h = 1/3 600 m³/s.',
          'L’unité du résultat doit correspondre à la grandeur cherchée.',
          'T(K) = T(°C) + 273,15, mais un écart de température a la même valeur numérique en K et en °C.'
        ],
        formula: 'Valeur cible = valeur initiale × facteur vers SI / facteur depuis SI. Exemple : 36 m³/h ÷ 3 600 = 0,01 m³/s.',
        decision: 'Après la conversion, refaites le calcul inverse et vérifiez que vous retrouvez la valeur initiale.',
        example: {
          statement: 'Un débit de 36 m³/h doit être utilisé dans une formule qui attend des m³/s.',
          solution: '36 ÷ 3 600 = 0,01 m³/s. Contrôle inverse : 0,01 × 3 600 = 36 m³/h.'
        },
        limits: ['Ne pas ajouter 273,15 à un écart de température.', 'Vérifier si une pression est absolue ou relative avant de la convertir.']
      },
      {
        summary: 'Résoudre une équation consiste à isoler la grandeur cherchée en effectuant la même opération des deux côtés. On peut réarranger une formule avant de remplacer les lettres par des nombres.',
        keyPoints: [
          '4x + 8 = 24 donne 4x = 16, puis x = 4.',
          'Une division par zéro est impossible : vérifier le dénominateur avant le calcul.',
          'Remplacer la solution dans l’équation initiale permet de la contrôler.'
        ],
        formula: 'P = qm × cp × ΔT, donc qm = P / (cp × ΔT), avec cp × ΔT différent de zéro.',
        decision: 'Écrivez la formule, isolez la grandeur, remplacez avec les unités, puis vérifiez le résultat dans la formule initiale.',
        example: {
          statement: 'Une puissance de 10 000 W est transmise avec cp = 4 180 J/(kg·K) et ΔT = 10 K. Quel est le débit massique ?',
          solution: 'qm = 10 000 / (4 180 × 10) = 0,239 kg/s environ. Le contrôle donne 0,239 × 4 180 × 10 ≈ 10 000 W.'
        },
        limits: ['Ne pas supprimer un dénominateur sans vérifier qu’il est non nul.', 'Conserver les unités pendant le réarrangement de la formule.']
      },
      {
        summary: 'Les surfaces, volumes, pentes et triangles rectangles permettent de passer des plans aux grandeurs utilisées dans les calculs de réseaux et d’encombrement.',
        keyPoints: [
          'Aire d’un rectangle : L × l ; aire d’un disque : πD²/4.',
          'Dans un triangle rectangle, le théorème de Pythagore relie les trois côtés.',
          'La pente est le dénivelé divisé par la longueur horizontale ; l’angle se calcule avec la tangente.'
        ],
        formula: 'A = πD²/4 ; pente = dénivelé / longueur ; tan(θ) = côté opposé / côté adjacent.',
        decision: 'Faites un schéma coté, vérifiez que les longueurs utilisent la même unité et contrôlez la cohérence de l’ordre de grandeur.',
        example: {
          statement: 'Une conduite a un diamètre intérieur de 0,10 m. Une canalisation présente un dénivelé de 2 m sur 50 m horizontaux.',
          solution: 'Section = π × 0,10² / 4 = 0,007854 m². Pente = 2 / 50 = 0,04, soit 4 %. Angle = arctan(0,04) ≈ 2,29°.'
        },
        limits: ['Ne pas confondre diamètre et rayon.', 'Distinguer longueur horizontale, longueur sur la pente et dénivelé.']
      },
      {
        summary: 'La dérivée mesure une variation instantanée. L’intégrale accumule une grandeur dans le temps ou sur un intervalle. En CVC, elles relient notamment puissance, énergie et évolution d’une mesure.',
        keyPoints: [
          'La dérivée d’une fonction est la pente de sa courbe.',
          'L’intégrale correspond à l’aire sous la courbe dans le graphique choisi.',
          'Si la puissance est constante, l’énergie est simplement puissance × durée.'
        ],
        formula: 'Si E(t) = 5t² kWh, dE/dt = 10t. À t = 2 h, la variation vaut 20 kWh/h. Si P est constante : E = P × Δt.',
        decision: 'Identifiez ce que représentent les axes et les unités avant de dériver ou d’intégrer.',
        example: {
          statement: 'Un équipement consomme une puissance constante de 2 kW pendant 3 h. Quelle énergie consomme-t-il ?',
          solution: 'E = 2 kW × 3 h = 6 kWh. Une puissance en kW multipliée par une durée en h donne bien une énergie en kWh.'
        },
        limits: ['Ne pas confondre puissance et énergie.', 'Une intégration numérique dépend du pas et de la variation réelle de la grandeur.']
      },
      {
        summary: 'La moyenne résume un ensemble de mesures, tandis que les écarts et incertitudes indiquent sa dispersion et la confiance que l’on peut accorder à une conclusion.',
        keyPoints: [
          'Moyenne arithmétique = somme des mesures / nombre de mesures.',
          'L’écart à une cible est mesuré moins cible, avec son signe.',
          'Pour des incertitudes indépendantes, on compose quadratiquement : racine de la somme des carrés.'
        ],
        formula: 'moyenne = Σx / n ; écart = mesure − cible ; u = √(u₁² + u₂² + …).',
        decision: 'Comparez l’écart à l’incertitude et à la tolérance du projet avant de conclure. Ne masquez pas une dispersion par la seule moyenne.',
        example: {
          statement: 'Trois relevés valent 12, 15 et 18. Les incertitudes indépendantes valent 1,5 ; 1 et 0,5 dans la même unité.',
          solution: 'Moyenne = (12 + 15 + 18) / 3 = 15. Incertitude composée = √(1,5² + 1² + 0,5²) ≈ 1,87 dans la même unité.'
        },
        limits: ['Ne pas additionner directement des incertitudes indépendantes.', 'Une moyenne ne remplace pas l’examen des valeurs extrêmes.']
      },
      {
        summary: 'La physique relie puissance, énergie, température et chaleur. En thermique, la puissance sensible dépend du débit massique, de la chaleur massique et de l’écart de température.',
        keyPoints: [
          'Puissance en watts : 1 W = 1 J/s. Énergie en joules ou en kWh.',
          'Chaleur sensible : Q = qm × cp × ΔT.',
          'Une élévation de température n’est pas une quantité de chaleur : il faut aussi connaître la masse et la nature du fluide.'
        ],
        formula: 'E = P × t ; Q = qm × cp × ΔT, avec Q en J si qm est en kg/s, cp en J/(kg·K) et ΔT en K.',
        decision: 'Écrivez le bilan avec les unités, puis vérifiez si la chaleur est sensible ou latente et si les pertes sont incluses.',
        example: {
          statement: 'On chauffe 2 kg d’eau de 10 K avec cp = 4 180 J/(kg·K). Quelle quantité de chaleur sensible faut-il ?',
          solution: 'Q = 2 × 4 180 × 10 = 83 600 J, soit 83,6 kJ, hors pertes.'
        },
        limits: ['Ne pas confondre chaleur sensible et chaleur latente.', 'Préciser si le bilan inclut les pertes et le rendement.']
      }
    ]
  },
  M01: { introduction: 'Apprendre à lire un dossier EXE et à transformer les documents en hypothèses, limites de prestation et livrables vérifiables.', objectives: ['Analyser DCE, CCTP et CCAP sans confondre leurs rôles.', 'Construire une matrice des interfaces et des livrables.', 'Tracer les demandes de clarification et les hypothèses validées.'] },
  M02: { introduction: 'Calculer les besoins thermiques d’un bâtiment en reliant parois, températures, air et usages.', objectives: ['Calculer résistance, coefficient U et flux de transmission.', 'Évaluer les déperditions et les apports avec des hypothèses explicites.', 'Estimer les besoins annuels sans confondre estimation et simulation réglementaire.'] },
  M03: { introduction: 'Relier débit, vitesse, pertes de charge et puissance de pompe dans un réseau hydraulique.', objectives: ['Calculer sections, vitesses et régimes d’écoulement.', 'Estimer les pertes linéiques et singulières.', 'Vérifier HMT, NPSH, équilibrage et données de pompe.'] },
  M04: { introduction: 'Dimensionner les émetteurs et les pompes à chaleur à partir des besoins et des données fabricant.', objectives: ['Corriger une puissance d’émetteur selon les conditions réelles.', 'Relier besoin thermique, température et rendement.', 'Vérifier les limites d’une sélection sur documentation fabricant.'] },
  M05: { introduction: 'Calculer les réseaux aérauliques, les ventilateurs et les mesures de débit.', objectives: ['Calculer sections, vitesses et pertes d’un réseau d’air.', 'Appliquer les lois de similitude avec leurs limites.', 'Interpréter une mesure de débit et son incertitude.'] },
  M06: { introduction: 'Lire et transformer l’air humide avec des bilans de masse et d’énergie, puis vérifier les résultats sur un diagramme.', objectives: ['Déterminer humidité, point de rosée et enthalpie.', 'Calculer mélange, chauffage, refroidissement et récupération.', 'Interpréter une batterie et un diagramme psychrométrique.'] },
  M07: { introduction: 'Vérifier la ventilation et la qualité d’air en distinguant les exigences du projet, les mesures et les méthodes applicables.', objectives: ['Relier débits, locaux et usage du bâtiment.', 'Analyser filtrage, équilibrage et mesures de qualité d’air.', 'Identifier les interfaces incendie sans conclure sans texte applicable.'] },
  M08: { introduction: 'Analyser un cycle frigorifique, son COP et ses impacts à partir de propriétés de fluide sourcées.', objectives: ['Calculer effets frigorifiques et travail de compression.', 'Interpréter surchauffe, sous-refroidissement et COP.', 'Distinguer impact direct, impact indirect et données utilisateur.'] },
  M09: { introduction: 'Calculer les besoins d’eau chaude, le bouclage, les évacuations et les eaux pluviales avec des hypothèses explicites.', objectives: ['Estimer volume, puissance et stockage ECS.', 'Calculer pertes de bouclage et débits d’évacuation.', 'Appliquer une méthode rationnelle avec des données de pluie sourcées.'] },
  M10: { introduction: 'Situer les renouvelables et le stockage dans un bilan énergétique sans inventer de rendement ou de ressource.', objectives: ['Identifier les données nécessaires à chaque filière.', 'Relier production, besoin et stockage.', 'Distinguer estimation pédagogique et étude de faisabilité.'] },
  M11: { introduction: 'Lire les capteurs, les signaux, la régulation PID et la supervision d’une installation.', objectives: ['Mettre à l’échelle un signal 4-20 mA ou 0-10 V.', 'Observer les effets de Kp, Ki et Kd dans une simulation.', 'Vérifier saturation, défauts de boucle et points de supervision.'] },
  M12: { introduction: 'Calculer les grandeurs électriques associées aux équipements CVC et vérifier les hypothèses de câble.', objectives: ['Calculer courant, puissance active et puissance apparente.', 'Estimer une chute de tension avec ses limites.', 'Vérifier tension simple ou composée et nombre de phases.'] },
  M13: { introduction: 'Additionner des niveaux sonores et estimer atténuation ou vibrations avec des modèles explicitement limités.', objectives: ['Additionner énergiquement des niveaux en decibels.', 'Estimer une atténuation avec la distance.', 'Vérifier les données fabricant d’un silencieux ou d’un support.'] },
  M14: { introduction: 'Repérer les interfaces incendie et de désenfumage tout en identifiant les validations qui restent nécessaires.', objectives: ['Identifier compartiments, clapets et asservissements.', 'Préparer les contrôles et essais avec les lots concernés.', 'Reconnaître les limites de compétence et les textes à consulter.'] },
  M15: { introduction: 'Lire les plans EXE et vérifier réservations, encombrements, supports et accès de maintenance.', objectives: ['Contrôler les réservations et leur validation.', 'Calculer les marges d’encombrement et de maintenance.', 'Tracer les conflits et les révisions sur les plans.'] },
  M16: { introduction: 'Construire et comparer des quantitatifs, DPGF et offres avec des prix et des périmètres documentés.', objectives: ['Calculer quantités, main-d’œuvre et totaux.', 'Comparer une variante à périmètre identique.', 'Identifier les exclusions et hypothèses de prix.'] },
  M17: { introduction: 'Organiser le visa, les non-conformités, les essais, la réception et le DOE.', objectives: ['Analyser une fiche technique et tracer une réserve.', 'Préparer contrôles, essais et réception.', 'Constituer un DOE avec les écarts et validations.'] },
  M18: { introduction: 'Réaliser et interpréter des mesures, des incertitudes, un équilibrage et un rapport d’essais.', objectives: ['Composer une incertitude et comparer un écart à une cible.', 'Calculer les ratios de débit avant et après réglage.', 'Rédiger une conclusion d’essai traçable et prudente.'] },
  M19: { introduction: 'Identifier les textes applicables et tracer leur applicabilité sans conclure à partir d’une référence non vérifiée.', objectives: ['Dater et localiser une exigence applicable.', 'Distinguer texte, hypothèse de projet et validation professionnelle.', 'Tenir un registre réglementaire et QHSE à jour.'] },
  M20: { introduction: 'Suivre la charge, l’avancement, les coûts et la communication d’une affaire.', objectives: ['Calculer les écarts de charge, d’avancement et de coût.', 'Interpréter les ratios avec le reste à faire et les risques.', 'Préparer réunions, comptes rendus et actions suivies.'] },
  M21: { introduction: 'Lire des notices et rédiger des échanges techniques anglais avec le vocabulaire CVC approprié.', objectives: ['Repérer grandeurs, unités et limites dans une notice anglaise.', 'Acquérir le vocabulaire des réseaux, CTA et régulation.', 'Rédiger courriels et comptes rendus techniques compréhensibles.'] },
  M22: { introduction: 'Mobiliser les acquis dans des dossiers complets, de l’analyse du besoin jusqu’aux essais et au DOE.', objectives: ['Construire une note de calcul et ses hypothèses.', 'Coordonner dimensionnement, plans, DPGF et visa.', 'Conclure par les essais, les réserves et le DOE.'] }
}
