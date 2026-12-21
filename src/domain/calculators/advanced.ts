import { assert, makeResult } from '../common/math'
import { simulatePid } from '../controls/pid'
import { coolingCoilProcess, enthalpy, mixingProcess, psychrometricChartPoints, recoveryProcess } from '../psychrometrics/moistAir'
import type { CalculationResult } from '../types'

export const calculateAdvanced = (id: string, i: Record<string, number>): CalculationResult | null => {
  switch (id) {
    case 'CALC-25':
      return mixingProcess(i)
    case 'CALC-26':
      return coolingCoilProcess(i, i.pressure)
    case 'CALC-27': {
      assert(i.waterIn > i.waterOut, 'La température d’eau entrante doit être supérieure à la sortante')
      assert(i.airOut >= i.airIn, 'La température d’air sortante doit être supérieure ou égale à l’entrante pour ce chauffage')
      const airPower = i.airFlow * (enthalpy(i.airOut, i.humidity) - enthalpy(i.airIn, i.humidity)) * 1000
      const theoreticalWater = airPower / (i.cp * (i.waterIn - i.waterOut))
      const deviation = theoreticalWater === 0 ? 'Indéfinie : puissance nulle' : (i.measuredWater - theoreticalWater) / theoreticalWater * 100
      return makeResult({ r1: airPower, r2: theoreticalWater, r3: deviation }, theoreticalWater === 0 ? ['La puissance transférée est nulle : le débit théorique est nul et son écart relatif est indéfini.'] : [])
    }
    case 'CALC-28':
      return recoveryProcess(i, i.pressure)
    case 'CALC-29': {
      const chart = psychrometricChartPoints(i.pressure, i.minT, i.maxT, i.pointT, i.pointRh)
      const first = chart.saturation[0]
      const last = chart.saturation[chart.saturation.length - 1]
      return makeResult({ r1: first.humidityRatio, r2: last.humidityRatio, r3: chart.point.humidityRatio, r4: chart.point.enthalpy, r5: chart.point.dewPoint }, i.pointT < i.minT || i.pointT > i.maxT ? ['Le point saisi est hors de la plage affichée.'] : [])
    }
    case 'CALC-30': {
      assert(i.hotT > i.coldT, 'La température ECS doit être supérieure à l’eau froide')
      const volume = i.occupants * i.profile
      const average = volume * 4.186 * (i.hotT - i.coldT) / 86400
      return makeResult({ r1: volume, r2: average, r3: average * i.simultaneity, r4: volume * i.storageHours / 24 }, ['Le profil, la simultanéité et les exigences sanitaires doivent être validés.'])
    }
    case 'CALC-31': {
      const losses = i.length * i.lossPerM
      const mass = losses / (i.cp * i.deltaT)
      return makeResult({ r1: losses, r2: mass, r3: mass / i.density * 3600 }, ['Ce bilan ne valide ni les consignes sanitaires ni la prévention des légionelles.'])
    }
    case 'CALC-32': {
      const area = Math.PI * i.diameter ** 2 / 4 * i.fill / 100
      const velocity = 1 / i.roughness * i.radius ** (2 / 3) * Math.sqrt(i.slope)
      return makeResult({ r1: area, r2: velocity, r3: velocity * area * 3600 }, ['Le rayon hydraulique et la méthode de remplissage doivent être validés, aucune conformité DTU n’est déduite.'])
    }
    case 'CALC-33': {
      const flow = i.coefficient * i.intensity * i.area / 3600
      const withMargin = flow * (1 + i.margin / 100)
      return makeResult({ r1: flow, r2: withMargin, r3: withMargin * 3.6 })
    }
    case 'CALC-34': {
      assert(i.h2 > i.h1 && i.h3 > i.h2 && i.h3 > i.h4, 'Les enthalpies saisies ne forment pas un cycle cohérent')
      const cooling = i.massFlow * (i.h2 - i.h1)
      const compression = i.massFlow * (i.h3 - i.h2)
      const rejected = i.massFlow * (i.h3 - i.h4)
      return makeResult({ r1: cooling, r2: compression, r3: rejected, r4: cooling / compression, r5: cooling / i.electric, r6: rejected - cooling - i.electric }, ['Les propriétés du fluide et le bilan électrique doivent être confrontés aux mesures et au fabricant.'])
    }
    case 'CALC-35': {
      const superheat = i.suctionT - i.suctionSat
      const subcooling = i.liquidSat - i.liquidT
      assert(superheat >= 0 && subcooling >= 0, 'Les mesures indiquent une surchauffe ou un sous-refroidissement négatif, vérifier les points de mesure et les saturations')
      return makeResult({ r1: superheat, r2: subcooling })
    }
    case 'CALC-36': {
      assert(i.condP >= i.evapP, 'La pression de condensation doit être supérieure ou égale à celle d’évaporation')
      assert(i.h2 > i.h1 && i.h3 > i.h2 && i.h3 > i.h4, 'Les quatre enthalpies ne forment pas un cycle cohérent')
      const cooling = i.h2 - i.h1
      const work = i.h3 - i.h2
      return makeResult({ r1: i.condP / i.evapP, r2: cooling, r3: work, r4: i.h3 - i.h4, r5: cooling / work })
    }
    case 'CALC-37': {
      const direct = i.charge * i.gwp * (i.leak / 100) * i.years
      const indirect = i.energy * i.grid * i.years
      const warnings = [
        i.gwp === 0 ? 'Le PRP est nul ou non renseigné : saisir un facteur daté et sourcé avant exploitation.' : '',
        i.grid === 0 ? 'Le facteur réseau est nul ou non renseigné : saisir une donnée datée et sourcée.' : ''
      ].filter(Boolean)
      return makeResult({ r1: direct, r2: indirect, r3: direct + indirect }, warnings)
    }
    case 'CALC-38': {
      assert(i.l1 >= i.l2, 'La soustraction exige un niveau 1 supérieur ou égal au niveau 2')
      const sum = 10 * Math.log10(10 ** (i.l1 / 10) + 10 ** (i.l2 / 10) + 10 ** (i.l3 / 10))
      const difference = i.l1 === i.l2 ? 'Indéfinie : niveaux égaux' : 10 * Math.log10(10 ** (i.l1 / 10) - 10 ** (i.l2 / 10))
      const attenuation = 20 * Math.log10(i.distanceRatio)
      return makeResult({ r1: sum, r2: difference, r3: attenuation, r4: i.l1 - attenuation }, i.l1 === i.l2 ? ['La soustraction de deux niveaux égaux est indéfinie.'] : [])
    }
    case 'CALC-39': {
      const ratio = i.excitation / i.natural
      const applicable = ratio > Math.SQRT2
      const isolation = applicable ? 20 * Math.log10(ratio ** 2 - 1) : 0
      return makeResult({ r1: i.level - i.insertion, r2: i.maxVelocity - i.velocity, r3: ratio, r4: isolation }, !applicable ? ['Le ratio de fréquence est trop faible pour le modèle d’isolation simplifié.'] : i.velocity > i.maxVelocity ? ['La vitesse dépasse la limite fabricant saisie.'] : [])
    }
    case 'CALC-40': {
      assert(i.voltage > 0 && i.cosPhi > 0 && i.efficiency > 0, 'Tension, cos phi et rendement doivent être strictement positifs')
      assert(i.phases === 1 || i.phases === 3, 'Le nombre de phases doit être 1 ou 3')
      const factor = i.phases === 3 ? Math.sqrt(3) : 1
      const apparent = factor * i.voltage * i.current
      const active = apparent * i.cosPhi
      return makeResult({ r1: active, r2: apparent, r3: active / (i.efficiency / 100) })
    }
    case 'CALC-41': {
      assert(i.phases === 1 || i.phases === 3, 'Le nombre de phases doit être 1 ou 3')
      const factor = i.phases === 3 ? Math.sqrt(3) : 2
      const drop = factor * i.resistivity * i.length * i.current / i.section
      const percent = drop / i.voltage * 100
      return makeResult({ r1: drop, r2: percent, r3: i.allowed - percent }, percent > i.allowed ? ['La chute de tension estimée dépasse la limite saisie.'] : [])
    }
    case 'CALC-42': {
      assert(i.rawMax !== i.rawMin, 'Les limites de l’échelle brute doivent être différentes')
      const scaled = i.engMin + (i.raw - i.rawMin) / (i.rawMax - i.rawMin) * (i.engMax - i.engMin)
      const position = (i.raw - i.rawMin) / (i.rawMax - i.rawMin) * 100
      const loopFault = i.raw < Math.min(i.rawMin, i.rawMax) || i.raw > Math.max(i.rawMin, i.rawMax)
      const saturation = !loopFault && (scaled < Math.min(i.engMin, i.engMax) || scaled > Math.max(i.engMin, i.engMax))
      const code = loopFault ? 2 : saturation ? 1 : 0
      return makeResult({ r1: scaled, r2: position, r3: code }, code === 2 ? ['Défaut de boucle pédagogique : mesure hors échelle brute.'] : code === 1 ? ['Saturation de la grandeur mise à l’échelle.'] : [])
    }
    case 'CALC-43':
      return simulatePid(i).result
    case 'CALC-44': {
      assert(i.validated <= i.planned, 'Le nombre de réservations validées ne peut pas dépasser le planifié')
      const widthMargin = i.availableWidth - i.usedWidth
      return makeResult({ r1: i.validated / i.planned * 100, r2: i.planned - i.validated, r3: widthMargin, r4: widthMargin - i.clearance }, i.conflicts > 0 ? [`${i.conflicts} conflit(s) de coexistence à traiter.`] : widthMargin - i.clearance < 0 ? ['Encombrement insuffisant avec l’espace de maintenance saisi.'] : [])
    }
    case 'CALC-45': {
      const quantityTotal = i.quantity * i.unitPrice
      const labor = i.laborHours * i.laborRate
      const total = quantityTotal + labor + i.material
      return makeResult({ r1: quantityTotal, r2: labor, r3: total, r4: i.variant - total })
    }
    case 'CALC-46': {
      const uncertainty = Math.sqrt(i.instrument ** 2 + i.repeatability ** 2 + i.other ** 2)
      const deviation = i.measured - i.target
      const compatible = Math.abs(deviation) <= uncertainty ? 0 : 1
      return makeResult({ r1: uncertainty, r2: deviation, r3: deviation / i.target * 100, r4: compatible }, compatible ? ['Écart supérieur à l’incertitude composée simplifiée : analyse requise, sans conclusion réglementaire automatique.'] : [])
    }
    case 'CALC-47': {
      const before = i.before / i.design * 100
      const after = i.after / i.design * 100
      const within = Math.abs(after - 100) <= i.tolerance ? 0 : 1
      return makeResult({ r1: before, r2: after, r3: after - 100, r4: within }, within ? ['Le débit après réglage reste hors de la tolérance saisie.'] : [])
    }
    case 'CALC-48': {
      assert(i.plannedProgress > 0, 'L’avancement planifié doit être positif pour calculer le ratio')
      return makeResult({ r1: i.actualHours - i.plannedHours, r2: i.actualProgress - i.plannedProgress, r3: i.actualCost - i.plannedCost, r4: i.actualProgress / i.plannedProgress, r5: i.actualCost / i.plannedCost })
    }
    default:
      return null
  }
}
