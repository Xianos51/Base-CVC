# Validation numérique des calculateurs

Registre revu le 2026-12-22. Les contrôles statiques sont exécutés par `npm run validate:calculators`. Les cas nominal, limite et erreur sont exécutés par `npm test`.

Tolérances : pour les vecteurs génériques, écart maximal accepté = max(1e-6, 1e-5 × valeur attendue). Les vecteurs PSU, PsychroLib et les invariants ont des tolérances propres consignées dans tests/. Les tolérances ne démontrent pas la validité hors domaine.

<a id="validation-calc-01"></a>
## CALC-01 · Conversions et cohérence d’unités

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier conversions et cohérence d’unités dans une situation d’études d’exécution.

**Méthode :** cible = valeur × facteur_vers_SI / facteur_depuis_SI

**Formule :** cible = valeur × facteur_vers_SI / facteur_depuis_SI

**Domaine :** Les facteurs sont fournis et documentés par l’utilisateur. Le contrôle dimensionnel reste à valider.

**Sources :** `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"value":1000,"toSi":1,"fromSi":1000}`. Attentes : {"r1":1,"r2":1000}.
- limit : entrées `{"value":0,"toSi":1,"fromSi":1000}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"value":1000,"toSi":1,"fromSi":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-02"></a>
## CALC-02 · Résistances et coefficient U

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier résistances et coefficient u dans une situation d’études d’exécution.

**Méthode :** R = Rsi + Rse + ΣR ; U = 1/R ; Φ = A×U×ΔT + ψ×ΔT

**Formule :** R = Rsi + Rse + ΣR ; U = 1/R ; Φ = A×U×ΔT + ψ×ΔT

**Domaine :** Paroi plane en régime permanent. Les résistances superficielles sont des hypothèses modifiables et non des valeurs réglementaires.

**Sources :** `fed-consolide`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"area":12,"rsi":0.13,"rse":0.04,"r1":1.2,"r2":2.1,"bridge":2,"deltaT":20}`. Attentes : {"r1":3.47,"r2":0.288184,"r3":69.164,"r4":109.164}.
- limit : entrées `{"area":12,"rsi":0.13,"rse":0.04,"r1":1.2,"r2":2.1,"bridge":2,"deltaT":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"area":0,"rsi":0.13,"rse":0.04,"r1":1.2,"r2":2.1,"bridge":2,"deltaT":20}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-03"></a>
## CALC-03 · Déperditions par transmission et air

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier déperditions par transmission et air dans une situation d’études d’exécution.

**Méthode :** Φtransmission = (A×U + Σψ)×ΔT ; Φair = Qv/3600×ρ×cp×ΔT

**Formule :** Φtransmission = (A×U + Σψ)×ΔT ; Φair = Qv/3600×ρ×cp×ΔT

**Domaine :** Modèle pédagogique en régime permanent. Les hypothèses du projet et les documents contractuels prévalent.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"area":50,"u":0.5,"deltaT":20,"bridge":5,"airFlow":30,"density":1.2,"cp":1006}`. Attentes : {"r1":600,"r2":201.2,"r3":801.2}.
- limit : entrées `{"area":50,"u":0.5,"deltaT":0,"bridge":5,"airFlow":30,"density":1.2,"cp":1006}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"area":50,"u":0,"deltaT":20,"bridge":5,"airFlow":30,"density":1.2,"cp":1006}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-04"></a>
## CALC-04 · Déperditions et gains par air

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier déperditions et gains par air dans une situation d’études d’exécution.

**Méthode :** Qs = Qv/3600×ρ×cp×ΔT ; Ql = Qv/3600×ρ×Δw×L

**Formule :** Qs = Qv/3600×ρ×cp×ΔT ; Ql = Qv/3600×ρ×Δw×L

**Domaine :** Modèle pédagogique en régime permanent. Les hypothèses du projet et les documents contractuels prévalent.

**Sources :** `mit-psychrometrics`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"flow":100,"density":1.2,"cp":1006,"deltaT":10,"deltaW":0.002,"latentHeat":2500000}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow":100,"density":1.2,"cp":1006,"deltaT":0,"deltaW":0,"latentHeat":2500000}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow":0,"density":1.2,"cp":1006,"deltaT":10,"deltaW":0.002,"latentHeat":2500000}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-05"></a>
## CALC-05 · Apports et besoins de froid simplifiés

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier apports et besoins de froid simplifiés dans une situation d’études d’exécution.

**Méthode :** Qs = (apports_internes + solaires + ventilation_sensible)×(1+marge) ; Ql = ventilation_latente×(1+marge)

**Formule :** Qs = (apports_internes + solaires + ventilation_sensible)×(1+marge) ; Ql = ventilation_latente×(1+marge)

**Domaine :** Bilan simplifié en régime permanent, pas une simulation dynamique ni un calcul réglementaire.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"internal":1500,"solar":2000,"ventS":800,"ventL":400,"margin":10}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"internal":0,"solar":0,"ventS":0,"ventL":0,"margin":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"internal":-1,"solar":2000,"ventS":800,"ventL":400,"margin":10}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne remplace pas une simulation dynamique thermique.
- Les apports solaires doivent être calculés avec une méthode adaptée au projet.

<a id="validation-calc-06"></a>
## CALC-06 · DJU et énergie utile

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier dju et énergie utile dans une situation d’études d’exécution.

**Méthode :** Chauffage = UA×DJU×24/1000 ; refroidissement = heures×puissance/1000

**Formule :** Chauffage = UA×DJU×24/1000 ; refroidissement = heures×puissance/1000

**Domaine :** Estimation simplifiée. Les DJU et les profils d’occupation sont des données utilisateur datées.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"ua":250,"dju":2200,"hours":24,"efficiency":90,"coolHours":500,"coolLoad":2000}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"ua":250,"dju":0,"hours":24,"efficiency":90,"coolHours":0,"coolLoad":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"ua":250,"dju":2200,"hours":24,"efficiency":0,"coolHours":500,"coolLoad":2000}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-07"></a>
## CALC-07 · Puissance et débit thermique

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier puissance et débit thermique dans une situation d’études d’exécution.

**Méthode :** qm = P/(cp×ΔT) ; Qv = qm/ρ

**Formule :** qm = P/(cp×ΔT) ; Qv = qm/ρ

**Domaine :** Modèle pédagogique en régime permanent. Les hypothèses du projet et les documents contractuels prévalent.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"power":10000,"cp":4180,"deltaT":10,"density":980}`. Attentes : {"r1":0.239234,"r3":0.87882}.
- limit : entrées `{"power":0.000001,"cp":4180,"deltaT":10,"density":980}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"power":10000,"cp":4180,"deltaT":0,"density":980}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-08"></a>
## CALC-08 · Diamètre et vitesse en conduite

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier diamètre et vitesse en conduite dans une situation d’études d’exécution.

**Méthode :** v = (Q/3600)/(πD²/4) ; Dcible = √(4×(Q/3600)/(π×vcible))

**Formule :** v = (Q/3600)/(πD²/4) ; Dcible = √(4×(Q/3600)/(π×vcible))

**Domaine :** Modèle pédagogique en régime permanent. Les hypothèses du projet et les documents contractuels prévalent.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"flow":2,"diameter":0.032,"target":1.5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow":0.000001,"diameter":0.032,"target":1.5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow":2,"diameter":0,"target":1.5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-09"></a>
## CALC-09 · Reynolds et régime d’écoulement

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier reynolds et régime d’écoulement dans une situation d’études d’exécution.

**Méthode :** Re = ρ×v×D/μ. Repères pédagogiques : laminaire < 2300, transition de 2300 à 4000, turbulent > 4000.

**Formule :** Re = ρ×v×D/μ. Repères pédagogiques : laminaire < 2300, transition de 2300 à 4000, turbulent > 4000.

**Domaine :** Conduite circulaire ou diamètre hydraulique approprié. Les seuils sont des repères pédagogiques, pas une règle contractuelle.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"density":980,"velocity":1.2,"diameter":0.032,"viscosity":0.0005}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"density":980,"velocity":0,"diameter":0.032,"viscosity":0.0005}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"density":980,"velocity":1.2,"diameter":0.032,"viscosity":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-10"></a>
## CALC-10 · Darcy et Colebrook

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier darcy et colebrook dans une situation d’études d’exécution.

**Méthode :** Laminaire : f = 64/Re. Turbulent : 1/√f = -2 log10(ε/(3,7D) + 2,51/(Re√f)) ; Δp = f×L/D×ρv²/2

**Formule :** Laminaire : f = 64/Re. Turbulent : 1/√f = -2 log10(ε/(3,7D) + 2,51/(Re√f)) ; Δp = f×L/D×ρv²/2

**Domaine :** Colebrook pour écoulement turbulent en conduite pleine. Solveurs à 100 itérations maximum et tolérance 1e-12.

**Sources :** `psu-colebrook`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"reynolds":50000,"roughness":0.0002,"diameter":0.05,"length":40,"density":980,"velocity":1.5}`. Attentes : {"r1":0.021593}.
- limit : entrées `{"reynolds":2000,"roughness":0,"diameter":0.05,"length":40,"density":980,"velocity":1.5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"reynolds":0,"roughness":0.0002,"diameter":0.05,"length":40,"density":980,"velocity":1.5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Le régime transitionnel n’est pas couvert par une corrélation unique.
- La rugosité doit être justifiée pour le matériau et l’état du tuyau.

<a id="validation-calc-11"></a>
## CALC-11 · Pertes singulières

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier pertes singulières dans une situation d’études d’exécution.

**Méthode :** Δp = ΣK × ρv²/2

**Formule :** Δp = ΣK × ρv²/2

**Domaine :** Les coefficients K doivent provenir d’une source identifiée et correspondre à la même vitesse de référence.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"density":980,"velocity":1.5,"k1":0.5,"k2":1.2,"k3":0.3}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"density":980,"velocity":1.5,"k1":0,"k2":0,"k3":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"density":980,"velocity":0,"k1":0.5,"k2":1.2,"k3":0.3}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-12"></a>
## CALC-12 · Réseaux série et parallèle

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier réseaux série et parallèle dans une situation d’études d’exécution.

**Méthode :** Modèle quadratique : Q1 = √(Δp/R1), Q2 = √(Δp/R2). Chemin critique = max(R1Q1²,R2Q2²) + perte commune.

**Formule :** Modèle quadratique : Q1 = √(Δp/R1), Q2 = √(Δp/R2). Chemin critique = max(R1Q1²,R2Q2²) + perte commune.

**Domaine :** Modèle pédagogique à deux branches et lois quadratiques supposées. Un réseau réel nécessite ses tronçons et courbes.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"pressure":12000,"r1":20,"r2":45,"series":1500}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"pressure":12000,"r1":20,"r2":45,"series":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"pressure":0,"r1":20,"r2":45,"series":1500}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-13"></a>
## CALC-13 · Pompe et HMT

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier pompe et hmt dans une situation d’études d’exécution.

**Méthode :** Ph = ρ×g×Q×H ; Pabs = Ph/(rendement_pompe×rendement_moteur)

**Formule :** Ph = ρ×g×Q×H ; Pabs = Ph/(rendement_pompe×rendement_moteur)

**Domaine :** Point de fonctionnement fourni. La sélection sur courbe fabricant reste nécessaire.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"flow":5,"head":18,"density":980,"pumpEff":70,"motorEff":90}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow":0.000001,"head":0.000001,"density":980,"pumpEff":70,"motorEff":90}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow":5,"head":18,"density":980,"pumpEff":0,"motorEff":90}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-14"></a>
## CALC-14 · NPSH disponible

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier npsh disponible dans une situation d’études d’exécution.

**Méthode :** NPSHd = (p_surface - p_vapeur)/(ρg) + h_statique - Δp_aspiration/(ρg)

**Formule :** NPSHd = (p_surface - p_vapeur)/(ρg) + h_statique - Δp_aspiration/(ρg)

**Domaine :** Signe de la hauteur statique à adapter à l’installation. Tension de vapeur et NPSH requis issus de données datées.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"surface":101325,"staticHead":2,"losses":4000,"vapor":2300,"density":980,"required":3}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"surface":101325,"staticHead":0,"losses":0,"vapor":2300,"density":980,"required":3}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"surface":101325,"staticHead":2,"losses":4000,"vapor":2300,"density":0,"required":3}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-15"></a>
## CALC-15 · Vase d’expansion pédagogique

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier vase d’expansion pédagogique dans une situation d’études d’exécution.

**Méthode :** Vexp = V×coefficient ; acceptation = (pmax-pgonflage)/pmax ; Vutile = Vexp/acceptation

**Formule :** Vexp = V×coefficient ; acceptation = (pmax-pgonflage)/pmax ; Vutile = Vexp/acceptation

**Domaine :** Estimation pédagogique uniquement. La méthode contractuelle, les pressions relatives et la notice fabricant doivent être vérifiées.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"volume":1000,"expansion":3,"precharge":2,"maximum":5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"volume":1000,"expansion":0,"precharge":2,"maximum":5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"volume":1000,"expansion":3,"precharge":2,"maximum":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne dimensionne pas un équipement de sécurité.
- Ne vaut pas vérification réglementaire des équipements sous pression.

<a id="validation-calc-16"></a>
## CALC-16 · Vanne Kv et autorité

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier vanne kv et autorité dans une situation d’études d’exécution.

**Méthode :** Kv = Q×√(ρ/1000/Δp) ; autorité = Δpvanne/(Δpvanne+Δpcircuit)

**Formule :** Kv = Q×√(ρ/1000/Δp) ; autorité = Δpvanne/(Δpvanne+Δpcircuit)

**Domaine :** Formule Kv pour eau, avec unités précisées. Sélection et réglage sur données fabricant.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"flow":2,"deltaP":0.2,"density":980,"circuit":0.8}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow":2,"deltaP":0.2,"density":980,"circuit":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow":2,"deltaP":0,"density":980,"circuit":0.8}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-17"></a>
## CALC-17 · Émetteurs et correction de puissance

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier émetteurs et correction de puissance dans une situation d’études d’exécution.

**Méthode :** P = Pcatalogue×(ΔTréel/ΔTcatalogue)^n, avec n fourni par la notice

**Formule :** P = Pcatalogue×(ΔTréel/ΔTcatalogue)^n, avec n fourni par la notice

**Domaine :** Aucune loi universelle implémentée. Les quatre données doivent venir de la documentation de l’émetteur.

**Sources :** `user-data`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"catalog":1200,"catalogDt":50,"actualDt":30,"exponent":1}`. Attentes : {"r1":720}.
- limit : entrées `{"catalog":1200,"catalogDt":50,"actualDt":0.000001,"exponent":1}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"catalog":1200,"catalogDt":50,"actualDt":30,"exponent":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Le résultat n’est pas validé sans notice fabricant identifiée.

<a id="validation-calc-18"></a>
## CALC-18 · Glycol et protection hors gel

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier glycol et protection hors gel dans une situation d’études d’exécution.

**Méthode :** qm = Qv/3600×ρ ; P = qm×cp×ΔT

**Formule :** qm = Qv/3600×ρ ; P = qm×cp×ΔT

**Domaine :** Propriétés du mélange obligatoirement fournies pour la concentration et la température considérées.

**Sources :** `user-data`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"concentration":30,"freeze":-15,"flow":2,"cp":3800,"density":1040,"deltaT":5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"concentration":0,"freeze":0,"flow":2,"cp":3800,"density":1040,"deltaT":5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"concentration":30,"freeze":-15,"flow":2,"cp":0,"density":1040,"deltaT":5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Aucune propriété du glycol n’est interpolée ou inventée.
- Vérifier la réduction de performance des équipements et la protection hors gel avec le fabricant.

<a id="validation-calc-19"></a>
## CALC-19 · Gaine circulaire et rectangulaire

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier gaine circulaire et rectangulaire dans une situation d’études d’exécution.

**Méthode :** v = (Q/3600)/A ; Dh = 2ab/(a+b). Le diamètre équivalent est une donnée utilisateur sourcée.

**Formule :** v = (Q/3600)/A ; Dh = 2ab/(a+b). Le diamètre équivalent est une donnée utilisateur sourcée.

**Domaine :** Sections pleines et débit permanent. Aucune équivalence de perte de charge n’est déduite sans méthode sourcée.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"flow":1000,"width":0.4,"height":0.25,"equivalent":0.35}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow":0.000001,"width":0.4,"height":0.25,"equivalent":0.35}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow":1000,"width":0,"height":0.25,"equivalent":0.35}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-20"></a>
## CALC-20 · Réseau aéraulique à deux branches

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier réseau aéraulique à deux branches dans une situation d’études d’exécution.

**Méthode :** Modèle quadratique pédagogique identique à CALC-12, appliqué à l’air.

**Formule :** Modèle quadratique pédagogique identique à CALC-12, appliqué à l’air.

**Domaine :** Outil pédagogique à deux branches. Le réseau réel doit être saisi tronçon par tronçon avec ses raccords.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"pressure":250,"r1":0.02,"r2":0.04,"series":40}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"pressure":250,"r1":0.02,"r2":0.04,"series":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"pressure":0,"r1":0.02,"r2":0.04,"series":40}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-21"></a>
## CALC-21 · Ventilateur, SFP et similitude

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier ventilateur, sfp et similitude dans une situation d’études d’exécution.

**Méthode :** Pair = Q×Δp ; SFP = Pélectrique/Q ; Q2=Q1×N ; Δp2=Δp1×N²×ρr ; P2=P1×N³×ρr

**Formule :** Pair = Q×Δp ; SFP = Pélectrique/Q ; Q2=Q1×N ; Δp2=Δp1×N²×ρr ; P2=P1×N³×ρr

**Domaine :** Lois de similitude pour même ventilateur, même rendement supposé et conditions proches. SFP exprimé ici en W/(m³/h).

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"flow":2000,"pressure":400,"fanEff":65,"driveEff":90,"speedRatio":1.1,"densityRatio":1}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow":2000,"pressure":400,"fanEff":65,"driveEff":90,"speedRatio":1,"densityRatio":1}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow":2000,"pressure":400,"fanEff":0,"driveEff":90,"speedRatio":1.1,"densityRatio":1}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-22"></a>
## CALC-22 · Mesure au tube de Pitot

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier mesure au tube de pitot dans une situation d’études d’exécution.

**Méthode :** v = √(2Δpv/ρ) ; Q = v×A×3600 ; uQ = √((uΔp/2)² + uA²)

**Formule :** v = √(2Δpv/ρ) ; Q = v×A×3600 ; uQ = √((uΔp/2)² + uA²)

**Domaine :** Vitesse uniforme équivalente. Une traverse et un profil de vitesse réels sont nécessaires pour une mesure représentative.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"velocityPressure":25,"density":1.2,"area":0.2,"pressureUncertainty":4,"areaUncertainty":2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"velocityPressure":0.000001,"density":1.2,"area":0.2,"pressureUncertainty":0,"areaUncertainty":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"velocityPressure":25,"density":1.2,"area":0,"pressureUncertainty":4,"areaUncertainty":2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-23"></a>
## CALC-23 · Étanchéité des gaines en données utilisateur

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier étanchéité des gaines en données utilisateur dans une situation d’études d’exécution.

**Méthode :** Fuite = C×S×p^n, avec C et n issus de la méthode datée fournie

**Formule :** Fuite = C×S×p^n, avec C et n issus de la méthode datée fournie

**Domaine :** Aucune classe ni coefficient normatif n’est intégré.

**Sources :** `user-data`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"pressure":400,"coefficient":0.01,"exponent":0.65,"surface":100,"measured":20}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"pressure":400,"coefficient":0.01,"exponent":0.65,"surface":100,"measured":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"pressure":400,"coefficient":0,"exponent":0.65,"surface":100,"measured":20}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Le coefficient, l’exposant, la classe et le périmètre d’essai doivent être validés avant conclusion.

<a id="validation-calc-24"></a>
## CALC-24 · Propriétés de l’air humide

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier propriétés de l’air humide dans une situation d’études d’exécution.

**Méthode :** PsychroLib 2.5.0, équations ASHRAE 2017 chapitre 1, fonctions GetHumRatioFromRelHum, GetTDewPointFromHumRatio, GetTWetBulbFromHumRatio, GetMoistAirEnthalpy, GetMoistAirVolume, GetMoistAirDensity et GetStandardAtmPressure pour l’altitude

**Formule :** PsychroLib 2.5.0, équations ASHRAE 2017 chapitre 1, fonctions GetHumRatioFromRelHum, GetTDewPointFromHumRatio, GetTWetBulbFromHumRatio, GetMoistAirEnthalpy, GetMoistAirVolume, GetMoistAirDensity et GetStandardAtmPressure pour l’altitude

**Domaine :** Domaine des fonctions PsychroLib et modèle air-vapeur d’eau. La température humide retournée est thermodynamique, pas une température de thermomètre mouillé.

**Sources :** `psychrolib`, `psychrolib-tests`, `mit-psychrometrics`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"dryBulb":25,"rh":50,"pressure":101325,"altitude":0}`. Attentes : {"r2":13.863973}.
- limit : entrées `{"dryBulb":25,"rh":0,"pressure":101325,"altitude":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"dryBulb":25,"rh":50,"pressure":0,"altitude":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Vérifier la pression et le domaine avant usage.
- Ne pas confondre température humide thermodynamique, adiabatique et thermomètre mouillé.

<a id="validation-calc-25"></a>
## CALC-25 · Mélange et processus sur l’air

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier mélange et processus sur l’air dans une situation d’études d’exécution.

**Méthode :** Bilans pondérés par les débits d’air sec. Puissance = qm×(h_cible-h_mélange), avec h calculée par PsychroLib.

**Formule :** Bilans pondérés par les débits d’air sec. Puissance = qm×(h_cible-h_mélange), avec h calculée par PsychroLib.

**Domaine :** Mélange adiabatique sans apport ni retrait d’eau. Chauffage ultérieur à rapport d’humidité constant.

**Sources :** `psychrolib`, `psychrolib-tests`, `mit-psychrometrics`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"flow1":0.5,"t1":30,"w1":0.01,"flow2":0.5,"t2":20,"w2":0.005,"targetT":25}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow1":0.5,"t1":30,"w1":0.01,"flow2":0.5,"t2":20,"w2":0.005,"targetT":20}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow1":0,"t1":30,"w1":0.01,"flow2":0.5,"t2":20,"w2":0.005,"targetT":25}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-26"></a>
## CALC-26 · Batterie froide et condensation

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier batterie froide et condensation dans une situation d’études d’exécution.

**Méthode :** Modèle à contournement : Ts = ADP + BF×(Te-ADP), ws = wADP + BF×(we-wADP). Bilans sensible, latent et enthalpique avec PsychroLib.

**Formule :** Modèle à contournement : Ts = ADP + BF×(Te-ADP), ws = wADP + BF×(we-wADP). Bilans sensible, latent et enthalpique avec PsychroLib.

**Domaine :** Modèle pédagogique de batterie à surface froide. ADP et BF sont des hypothèses à confrontation avec la sélection fabricant.

**Sources :** `psychrolib`, `psychrolib-tests`, `mit-psychrometrics`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"flow":1,"inT":30,"inW":0.012,"adp":10,"bypass":0.15,"pressure":101325}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow":1,"inT":30,"inW":0.012,"adp":10,"bypass":0,"pressure":101325}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow":1,"inT":30,"inW":0.012,"adp":10,"bypass":1.1,"pressure":101325}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Détecte la sursaturation et les états incohérents.
- Ne remplace pas le profil réel de la batterie.

<a id="validation-calc-27"></a>
## CALC-27 · Batterie chaude et débit d’eau

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier batterie chaude et débit d’eau dans une situation d’études d’exécution.

**Méthode :** Pair = qm_air×(h_sortant-h_entrant) ; qm_eau = Pair/(cp×(Teau_entrant-Teau_sortant))

**Formule :** Pair = qm_air×(h_sortant-h_entrant) ; qm_eau = Pair/(cp×(Teau_entrant-Teau_sortant))

**Domaine :** Bilan permanent sans pertes. Les rapports d’humidité sont supposés constants dans cette version.

**Sources :** `psychrolib`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"airFlow":1,"airIn":15,"airOut":25,"humidity":0.005,"waterIn":60,"waterOut":45,"cp":4180,"measuredWater":0.2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"airFlow":1,"airIn":15,"airOut":15,"humidity":0.005,"waterIn":60,"waterOut":45,"cp":4180,"measuredWater":0.2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"airFlow":1,"airIn":15,"airOut":25,"humidity":0.005,"waterIn":60,"waterOut":60,"cp":4180,"measuredWater":0.2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-28"></a>
## CALC-28 · Récupération d’énergie

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier récupération d’énergie dans une situation d’études d’exécution.

**Méthode :** Ts = Te + εs×(Textrait-Te) ; ws = we + εl×(wextrait-we). Bilans avec PsychroLib.

**Formule :** Ts = Te + εs×(Textrait-Te) ; ws = we + εl×(wextrait-we). Bilans avec PsychroLib.

**Domaine :** Efficacités fournies pour les débits et conditions considérés. Pas de courbe fabricant intégrée.

**Sources :** `psychrolib`, `user-data`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"flow":1,"outdoorT":5,"exhaustT":20,"sensibleEff":70,"latentEff":50,"outdoorW":0.004,"exhaustW":0.008,"pressure":101325}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"flow":1,"outdoorT":5,"exhaustT":20,"sensibleEff":0,"latentEff":0,"outdoorW":0.004,"exhaustW":0.008,"pressure":101325}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"flow":1,"outdoorT":5,"exhaustT":20,"sensibleEff":101,"latentEff":50,"outdoorW":0.004,"exhaustW":0.008,"pressure":101325}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-29"></a>
## CALC-29 · Diagramme de l’air humide interactif

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier diagramme de l’air humide interactif dans une situation d’études d’exécution.

**Méthode :** Courbes calculées avec PsychroLib. Le composant SVG permet zoom, déplacement, points et trajectoires, avec exports SVG, PNG et CSV.

**Formule :** Courbes calculées avec PsychroLib. Le composant SVG permet zoom, déplacement, points et trajectoires, avec exports SVG, PNG et CSV.

**Domaine :** Domaine PsychroLib. Le graphique est une aide à l’analyse, pas une validation de processus.

**Sources :** `psychrolib`, `psychrolib-tests`, `mit-psychrometrics`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"pressure":101325,"minT":0,"maxT":40,"pointT":25,"pointRh":50}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"pressure":101325,"minT":0,"maxT":40,"pointT":25,"pointRh":100}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"pressure":101325,"minT":0,"maxT":-100,"pointT":25,"pointRh":50}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-30"></a>
## CALC-30 · Besoins et production ECS

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier besoins et production ecs dans une situation d’études d’exécution.

**Méthode :** V = N×profil ; Pmoy = V×4,186×ΔT/86400 ; Ppointe = Pmoy×facteur ; Vstock = V×heures/24

**Formule :** V = N×profil ; Pmoy = V×4,186×ΔT/86400 ; Ppointe = Pmoy×facteur ; Vstock = V×heures/24

**Domaine :** La chaleur massique de l’eau est approximée à 4,186 kJ/(kg.K). Profil et simultanéité doivent être sourcés.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"occupants":12,"profile":60,"simultaneity":2,"coldT":10,"hotT":55,"storageHours":2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"occupants":12,"profile":60,"simultaneity":2,"coldT":10,"hotT":55,"storageHours":0.000001}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"occupants":12,"profile":60,"simultaneity":2,"coldT":10,"hotT":10,"storageHours":2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne valide pas le risque sanitaire ni la réglementation applicable.

<a id="validation-calc-31"></a>
## CALC-31 · Bouclage ECS

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier bouclage ecs dans une situation d’études d’exécution.

**Méthode :** Pertes = L×q_linéaire ; qm = Pertes/(cp×ΔT) ; Qv = qm/ρ×3600

**Formule :** Pertes = L×q_linéaire ; qm = Pertes/(cp×ΔT) ; Qv = qm/ρ×3600

**Domaine :** Bilan thermique permanent. Les pertes linéiques doivent intégrer tube, isolation et conditions réelles.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"length":80,"lossPerM":8,"deltaT":5,"cp":4180,"density":980}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"length":80,"lossPerM":8,"deltaT":0.000001,"cp":4180,"density":980}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"length":80,"lossPerM":8,"deltaT":0,"cp":4180,"density":980}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Aucune consigne sanitaire n’est validée par cet outil.
- Vérifier légionelles, équilibrage et notices des équipements.

<a id="validation-calc-32"></a>
## CALC-32 · Évacuation gravitaire avec rayon hydraulique fourni

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier évacuation gravitaire avec rayon hydraulique fourni dans une situation d’études d’exécution.

**Méthode :** A = πD²/4×remplissage ; v = (1/n)×R^(2/3)×√pente ; Q = v×A×3600

**Formule :** A = πD²/4×remplissage ; v = (1/n)×R^(2/3)×√pente ; Q = v×A×3600

**Domaine :** Modèle de Manning avec rayon hydraulique fourni. L’approximation de section ne constitue pas un calcul de profil de remplissage.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"diameter":0.1,"slope":0.02,"roughness":0.013,"fill":50,"radius":0.025}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"diameter":0.1,"slope":0.02,"roughness":0.013,"fill":100,"radius":0.025}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"diameter":0.1,"slope":0,"roughness":0.013,"fill":50,"radius":0.025}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Aucune validation DTU automatique.
- Vérifier pente, remplissage, vitesse, capacité et prescriptions du projet avec une méthode complète.

<a id="validation-calc-33"></a>
## CALC-33 · Eaux pluviales par méthode rationnelle

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier eaux pluviales par méthode rationnelle dans une situation d’études d’exécution.

**Méthode :** Q(L/s) = C×i(mm/h)×A(m²)/3600, puis application de la marge

**Formule :** Q(L/s) = C×i(mm/h)×A(m²)/3600, puis application de la marge

**Domaine :** Méthode rationnelle simplifiée. Intensité, durée, période de retour et coefficient doivent être justifiés pour le projet.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"area":500,"coefficient":0.8,"intensity":100,"margin":10}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"area":500,"coefficient":0,"intensity":100,"margin":10}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"area":0,"coefficient":0.8,"intensity":100,"margin":10}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-34"></a>
## CALC-34 · Cycle frigorifique en enthalpies utilisateur

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier cycle frigorifique en enthalpies utilisateur dans une situation d’études d’exécution.

**Méthode :** Qf = qm(h2-h1) ; W = qm(h3-h2) ; Qc = qm(h3-h4) ; COP = Qf/W

**Formule :** Qf = qm(h2-h1) ; W = qm(h3-h2) ; Qc = qm(h3-h4) ; COP = Qf/W

**Domaine :** Les enthalpies doivent provenir de propriétés validées pour le fluide, la pression et la température. h4 est supposée égale à h1 après détente.

**Sources :** `user-data`, `fed-consolide`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"h1":250,"h2":400,"h3":430,"h4":250,"massFlow":0.05,"electric":2}`. Attentes : {"r1":7.5,"r2":1.5,"r3":9,"r4":5}.
- limit : entrées `{"h1":250,"h2":400,"h3":430,"h4":250,"massFlow":0.000001,"electric":2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"h1":250,"h2":200,"h3":430,"h4":250,"massFlow":0.05,"electric":2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Aucune table de fluide frigorigène n’est simulée.
- Le COP électrique et le COP enthalpique peuvent différer, l’écart doit être analysé.

<a id="validation-calc-35"></a>
## CALC-35 · Surchauffe et sous-refroidissement

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier surchauffe et sous-refroidissement dans une situation d’études d’exécution.

**Méthode :** Surchauffe = T_aspiration - T_saturation_aspiration ; sous-refroidissement = T_saturation_condensation - T_liquide

**Formule :** Surchauffe = T_aspiration - T_saturation_aspiration ; sous-refroidissement = T_saturation_condensation - T_liquide

**Domaine :** Les températures de saturation doivent être obtenues avec les propriétés validées du fluide et les pressions mesurées.

**Sources :** `user-data`, `fed-consolide`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"suctionT":8,"suctionSat":2,"liquidT":35,"liquidSat":40}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"suctionT":2,"suctionSat":2,"liquidT":40,"liquidSat":40}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"suctionT":1,"suctionSat":2,"liquidT":35,"liquidSat":40}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- L’interprétation dépend du fabricant, du détendeur et du point de mesure.

<a id="validation-calc-36"></a>
## CALC-36 · Diagramme pression-enthalpie interactif

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier diagramme pression-enthalpie interactif dans une situation d’études d’exécution.

**Méthode :** Cycle à quatre points saisis. r = pcond/pevap ; qf = h2-h1 ; w = h3-h2 ; qc = h3-h4. Export SVG, PNG et CSV.

**Formule :** Cycle à quatre points saisis. r = pcond/pevap ; qf = h2-h1 ; w = h3-h2 ; qc = h3-h4. Export SVG, PNG et CSV.

**Domaine :** Aucun calcul de propriétés ni isoligne de fluide sans bibliothèque validée. Les points sont entièrement fournis par l’utilisateur.

**Sources :** `user-data`, `fed-consolide`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"evapP":3,"condP":12,"h1":250,"h2":400,"h3":430,"h4":250}`. Attentes : {"r1":4,"r2":150,"r3":30,"r4":180,"r5":5}.
- limit : entrées `{"evapP":12,"condP":12,"h1":250,"h2":400,"h3":430,"h4":250}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"evapP":3,"condP":2,"h1":250,"h2":400,"h3":430,"h4":250}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Les isolignes ne sont tracées que si leurs données sourcées sont fournies.
- Ne pas utiliser des enthalpies inventées pour conclure sur un cycle réel.

<a id="validation-calc-37"></a>
## CALC-37 · Équivalent CO2 et TEWI en données utilisateur

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier équivalent co2 et tewi en données utilisateur dans une situation d’études d’exécution.

**Méthode :** Direct = charge×PRP×fuite×durée ; indirect = énergie annuelle×facteur_réseau×durée

**Formule :** Direct = charge×PRP×fuite×durée ; indirect = énergie annuelle×facteur_réseau×durée

**Domaine :** TEWI simplifié hors fin de vie et autres postes. Les facteurs PRP et réseau sont volontairement à saisir depuis des sources datées.

**Sources :** `user-data`, `fgas`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"charge":5,"gwp":0,"leak":5,"years":15,"energy":5000,"grid":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"charge":5,"gwp":0,"leak":0,"years":0.000001,"energy":0,"grid":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"charge":5,"gwp":0,"leak":5,"years":0,"energy":5000,"grid":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne présente pas le résultat comme une valeur réglementaire.
- Documenter les sources, le périmètre et les incertitudes.

<a id="validation-calc-38"></a>
## CALC-38 · Acoustique en décibels

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier acoustique en décibels dans une situation d’études d’exécution.

**Méthode :** Lsum = 10log10(Σ10^(Li/10)) ; Ldiff = 10log10(10^(L1/10)-10^(L2/10)) ; distance = 20log10(r2/r1)

**Formule :** Lsum = 10log10(Σ10^(Li/10)) ; Ldiff = 10log10(10^(L1/10)-10^(L2/10)) ; distance = 20log10(r2/r1)

**Domaine :** Niveaux de même nature et même pondération. Atténuation sphérique en champ libre, sans sol ni obstacle.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"l1":80,"l2":80,"l3":75,"distanceRatio":2}`. Attentes : {"r1":83.647813,"r3":6.0206}.
- limit : entrées `{"l1":80,"l2":80,"l3":75,"distanceRatio":1}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"l1":70,"l2":80,"l3":75,"distanceRatio":2}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- La soustraction exige L1 > L2.
- Ne remplace pas une étude acoustique fréquentielle.

<a id="validation-calc-39"></a>
## CALC-39 · Silencieux et vibrations en données utilisateur

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier silencieux et vibrations en données utilisateur dans une situation d’études d’exécution.

**Méthode :** Niveau = L-insertion. Isolation approchée = 20log10(r²-1) pour r>√2, sinon non applicable.

**Formule :** Niveau = L-insertion. Isolation approchée = 20log10(r²-1) pour r>√2, sinon non applicable.

**Domaine :** Insertion et vitesse maximale issues du fabricant. Modèle vibratoire à un degré de liberté sans amortissement.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"level":85,"insertion":15,"velocity":5,"maxVelocity":8,"natural":5,"excitation":25}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"level":85,"insertion":15,"velocity":5,"maxVelocity":8,"natural":5,"excitation":5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"level":85,"insertion":15,"velocity":5,"maxVelocity":8,"natural":0,"excitation":25}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une sélection de silencieux ou de support.
- Vérifier régénération acoustique, chute de pression et données fabricant.

<a id="validation-calc-40"></a>
## CALC-40 · Courant et puissance électrique

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier courant et puissance électrique dans une situation d’études d’exécution.

**Méthode :** Monophasé : P=UIcosφ. Triphasé équilibré : P=√3×U×I×cosφ, avec U composée.

**Formule :** Monophasé : P=UIcosφ. Triphasé équilibré : P=√3×U×I×cosφ, avec U composée.

**Domaine :** Régime sinusoïdal équilibré. Vérifier si la tension saisie est simple ou composée.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"voltage":400,"current":20,"cosPhi":0.9,"phases":3,"efficiency":90}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"voltage":400,"current":0,"cosPhi":0.9,"phases":3,"efficiency":90}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"voltage":400,"current":20,"cosPhi":0,"phases":3,"efficiency":90}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une validation réglementaire.
- Faire vérifier les hypothèses et le résultat par un professionnel compétent.

<a id="validation-calc-41"></a>
## CALC-41 · Chute de tension et câble

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier chute de tension et câble dans une situation d’études d’exécution.

**Méthode :** Triphasé cosφ=1 : ΔU=√3×ρ×L×I/S. Monophasé : ΔU=2×ρ×L×I/S.

**Formule :** Triphasé cosφ=1 : ΔU=√3×ρ×L×I/S. Monophasé : ΔU=2×ρ×L×I/S.

**Domaine :** Modèle résistif à cosφ=1 et température imposée. Ne dimensionne pas les protections.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"current":20,"length":40,"section":6,"resistivity":0.0175,"phases":3,"voltage":400,"allowed":5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"current":20,"length":40,"section":6,"resistivity":0.0175,"phases":3,"voltage":400,"allowed":100}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"current":20,"length":40,"section":0,"resistivity":0.0175,"phases":3,"voltage":400,"allowed":5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Vérifier méthode normative, cosφ, température, pose, protections et norme applicable.

<a id="validation-calc-42"></a>
## CALC-42 · Signaux 4-20 mA et 0-10 V

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier signaux 4-20 ma et 0-10 v dans une situation d’études d’exécution.

**Méthode :** Valeur = Emin + (brut-brutmin)/(brutmax-brutmin)×(Emax-Emin)

**Formule :** Valeur = Emin + (brut-brutmin)/(brutmax-brutmin)×(Emax-Emin)

**Domaine :** Mise à l’échelle linéaire. Les seuils de défaut de boucle dépendent du capteur et doivent être configurés par le projet.

**Sources :** `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"raw":12,"rawMin":4,"rawMax":20,"engMin":0,"engMax":100}`. Attentes : {"r1":50,"r2":50,"r3":0}.
- limit : entrées `{"raw":4,"rawMin":4,"rawMax":20,"engMin":0,"engMax":100}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"raw":12,"rawMin":4,"rawMax":4,"engMin":0,"engMax":100}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Le code défaut est pédagogique et ne remplace pas le diagnostic de l’automate.
- Vérifier saturation, incertitude et câblage.

<a id="validation-calc-43"></a>
## CALC-43 · Régulation PID avec simulation

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier régulation pid avec simulation dans une situation d’études d’exécution.

**Méthode :** PID avec saturation 0 à 100 %, dérivée sur mesure et procédé du premier ordre. int = Σerreur×dt ; dx/dt = (gain×commande+perturbation-x)/tau

**Formule :** PID avec saturation 0 à 100 %, dérivée sur mesure et procédé du premier ordre. int = Σerreur×dt ; dx/dt = (gain×commande+perturbation-x)/tau

**Domaine :** Simulation pédagogique déterministe à pas fixe. La dérivée sur mesure évite le coup de dérivée sur consigne.

**Sources :** `internal-method`, `fed-consolide`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"kp":1.2,"ki":0.4,"kd":0.1,"setpoint":20,"initial":15,"disturbance":0.2,"gain":0.25,"tau":8,"dt":0.2,"steps":200}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"kp":1.2,"ki":0.4,"kd":0.1,"setpoint":20,"initial":15,"disturbance":0.2,"gain":0.25,"tau":8,"dt":0.2,"steps":1}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"kp":1.2,"ki":0.4,"kd":0.1,"setpoint":20,"initial":15,"disturbance":0.2,"gain":0.25,"tau":0,"dt":0.2,"steps":200}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne règle pas un automate réel.
- Comparer plusieurs jeux de paramètres et vérifier saturation et stabilité.

<a id="validation-calc-44"></a>
## CALC-44 · Réservations et supports

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier réservations et supports dans une situation d’études d’exécution.

**Méthode :** Validation = validées/planifiées×100 ; marge = disponible-utilisé ; marge_maintenance = marge-espace_requis

**Formule :** Validation = validées/planifiées×100 ; marge = disponible-utilisé ; marge_maintenance = marge-espace_requis

**Domaine :** Registre synthétique. Les charges, espacements et supports doivent provenir de données fabricant sourcées.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"planned":20,"validated":18,"conflicts":2,"usedWidth":800,"availableWidth":1000,"clearance":100}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- limit : entrées `{"planned":20,"validated":20,"conflicts":0,"usedWidth":800,"availableWidth":1000,"clearance":100}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"planned":0,"validated":18,"conflicts":2,"usedWidth":800,"availableWidth":1000,"clearance":100}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Le contrôle de coexistence géométrique détaillé reste à réaliser sur les plans.

<a id="validation-calc-45"></a>
## CALC-45 · DPGF et variantes

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier dpgf et variantes dans une situation d’études d’exécution.

**Méthode :** Base = quantité×PU + heures×taux_horaire + matériel ; écart = variante-base

**Formule :** Base = quantité×PU + heures×taux_horaire + matériel ; écart = variante-base

**Domaine :** Calcul arithmétique DPGF. Prix, unités, frais généraux, marges et taxes à documenter.

**Sources :** `user-data`, `internal-method`

**Mode :** user_data

**Vecteurs :**

- nominal : entrées `{"quantity":10,"unitPrice":125,"laborHours":8,"laborRate":45,"material":200,"variant":2200}`. Attentes : {"r1":1250,"r2":360,"r3":1810,"r4":390}.
- limit : entrées `{"quantity":0,"unitPrice":125,"laborHours":0,"laborRate":45,"material":0,"variant":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"quantity":10,"unitPrice":-1,"laborHours":8,"laborRate":45,"material":200,"variant":2200}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne constitue pas une estimation de marché sans base de prix validée.

<a id="validation-calc-46"></a>
## CALC-46 · Incertitude et essais

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier incertitude et essais dans une situation d’études d’exécution.

**Méthode :** u = √(u_instrument²+u_répétabilité²+u_autre²). Conclusion prudente si |mesure-cible| ≤ u.

**Formule :** u = √(u_instrument²+u_répétabilité²+u_autre²). Conclusion prudente si |mesure-cible| ≤ u.

**Domaine :** Propagation simple pour sources indépendantes, sans coefficient d’élargissement. Le niveau de confiance n’est pas déclaré.

**Sources :** `fed-consolide`, `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"measured":98,"target":100,"instrument":1.5,"repeatability":1,"other":0.5}`. Attentes : {"r1":1.870829,"r2":-2,"r4":1}.
- limit : entrées `{"measured":100,"target":100,"instrument":0,"repeatability":0,"other":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"measured":98,"target":0,"instrument":1.5,"repeatability":1,"other":0.5}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne conclut pas à la conformité réglementaire.
- Documenter la méthode métrologique et les incertitudes corrélées le cas échéant.

<a id="validation-calc-47"></a>
## CALC-47 · Équilibrage air et eau

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier équilibrage air et eau dans une situation d’études d’exécution.

**Méthode :** Ratio = mesuré/conception×100. Contrôle simple avant/après, sans prétendre appliquer à lui seul une méthode proportionnelle complète.

**Formule :** Ratio = mesuré/conception×100. Contrôle simple avant/après, sans prétendre appliquer à lui seul une méthode proportionnelle complète.

**Domaine :** Rapport de débits pour un organe. La méthode proportionnelle exige toutes les mesures et la procédure du projet.

**Sources :** `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"design":100,"before":82,"after":98,"tolerance":10}`. Attentes : {"r1":82,"r2":98,"r3":-2,"r4":0}.
- limit : entrées `{"design":100,"before":0,"after":0,"tolerance":10}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"design":0,"before":82,"after":98,"tolerance":10}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Ne remplace pas le rapport d’équilibrage complet.

<a id="validation-calc-48"></a>
## CALC-48 · Planning et suivi d’affaire

**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec `npm test`.

**Objectif :** Calculer et vérifier planning et suivi d’affaire dans une situation d’études d’exécution.

**Méthode :** Indicateurs simples : écarts = réel-planifié ; ratio_avancement = réel/planifié ; ratio_coût = réel/prévisionnel

**Formule :** Indicateurs simples : écarts = réel-planifié ; ratio_avancement = réel/planifié ; ratio_coût = réel/prévisionnel

**Domaine :** Suivi simplifié sans valeur acquise ni chemin critique. Ne remplace pas un outil professionnel de planning.

**Sources :** `internal-method`

**Mode :** standard

**Vecteurs :**

- nominal : entrées `{"plannedHours":120,"actualHours":135,"plannedProgress":75,"actualProgress":65,"plannedCost":10000,"actualCost":11500}`. Attentes : {"r1":15,"r2":-10,"r3":1500}.
- limit : entrées `{"plannedHours":120,"actualHours":0,"plannedProgress":75,"actualProgress":0,"plannedCost":10000,"actualCost":0}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.
- error : entrées `{"plannedHours":120,"actualHours":135,"plannedProgress":0,"actualProgress":65,"plannedCost":10000,"actualCost":11500}`. Attentes : Résultats finis, invariants et comportement d’erreur dans les tests unitaires.

**Limites :**
- Interpréter les ratios avec les jalons, le reste à faire et les risques.
