import psychrolib from 'psychrolib'
import { GRAVITY, assert, darcyFrictionFactor, makeResult } from '../common/math'
import { moistAirFromRelHum } from '../psychrometrics/moistAir'
import type { CalculationResult } from '../types'

export const calculateCore = (id: string, i: Record<string, number>): CalculationResult | null => {
  switch (id) {
    case 'CALC-01': {
      assert(i.fromSi !== 0 && i.toSi !== 0, 'Les facteurs de conversion doivent être non nuls')
      const converted = i.value * i.toSi / i.fromSi
      return makeResult({ r1: converted, r2: converted * i.fromSi / i.toSi })
    }
    case 'CALC-02': {
      const resistance = i.rsi + i.rse + i.r1 + i.r2
      assert(resistance > 0, 'La résistance totale doit être positive')
      const u = 1 / resistance
      const surfaceFlux = i.area * u * i.deltaT
      return makeResult({ r1: resistance, r2: u, r3: surfaceFlux, r4: surfaceFlux + i.bridge * i.deltaT })
    }
    case 'CALC-03': {
      const transmission = (i.area * i.u + i.bridge) * i.deltaT
      const air = i.airFlow / 3600 * i.density * i.cp * i.deltaT
      return makeResult({ r1: transmission, r2: air, r3: transmission + air })
    }
    case 'CALC-04': {
      const massFlow = i.flow / 3600 * i.density
      const sensible = massFlow * i.cp * i.deltaT
      const latent = massFlow * i.deltaW * i.latentHeat
      return makeResult({ r1: sensible, r2: latent, r3: sensible + latent })
    }
    case 'CALC-05': {
      const factor = 1 + i.margin / 100
      const sensible = (i.internal + i.solar + i.ventS) * factor
      const latent = i.ventL * factor
      return makeResult({ r1: sensible, r2: latent, r3: sensible + latent })
    }
    case 'CALC-06': {
      assert(i.efficiency > 0 && i.efficiency <= 100, 'Le rendement doit être dans ]0, 100]')
      const heating = i.ua * i.dju * i.hours / 1000
      return makeResult({ r1: heating, r2: heating / (i.efficiency / 100), r3: i.coolHours * i.coolLoad / 1000 })
    }
    case 'CALC-07': {
      const mass = i.power / (i.cp * i.deltaT)
      const volume = mass / i.density
      return makeResult({ r1: mass, r2: volume, r3: volume * 3600 })
    }
    case 'CALC-08': {
      const flow = i.flow / 3600
      const area = Math.PI * i.diameter ** 2 / 4
      const velocity = flow / area
      const required = Math.sqrt(4 * flow / (Math.PI * i.target))
      return makeResult({ r1: area, r2: velocity, r3: required }, velocity > i.target ? ['La vitesse réelle dépasse la cible saisie.'] : [])
    }
    case 'CALC-09': {
      const reynolds = i.density * i.velocity * i.diameter / i.viscosity
      const regime = reynolds < 2300 ? 0 : reynolds <= 4000 ? 1 : 2
      return makeResult({ r1: reynolds, r2: regime })
    }
    case 'CALC-10': {
      const { factor, iterations } = darcyFrictionFactor(i.reynolds, i.roughness)
      const pressure = factor * i.length / i.diameter * i.density * i.velocity ** 2 / 2
      return makeResult({ r1: factor, r2: pressure, r3: iterations })
    }
    case 'CALC-11': {
      const dynamic = i.density * i.velocity ** 2 / 2
      return makeResult({ r1: dynamic, r2: (i.k1 + i.k2 + i.k3) * dynamic })
    }
    case 'CALC-12': {
      const flow1 = Math.sqrt(i.pressure / i.r1)
      const flow2 = Math.sqrt(i.pressure / i.r2)
      const critical = Math.max(i.r1 * flow1 ** 2, i.r2 * flow2 ** 2) + i.series
      return makeResult({ r1: flow1, r2: flow2, r3: flow1 + flow2, r4: critical })
    }
    case 'CALC-13': {
      assert(i.pumpEff > 0 && i.motorEff > 0, 'Les rendements doivent être strictement positifs')
      const hydraulic = i.density * GRAVITY * (i.flow / 3600) * i.head
      const absorbed = hydraulic / (i.pumpEff / 100 * i.motorEff / 100)
      return makeResult({ r1: hydraulic, r2: absorbed, r3: absorbed / i.flow })
    }
    case 'CALC-14': {
      const available = (i.surface - i.vapor) / (i.density * GRAVITY) + i.staticHead - i.losses / (i.density * GRAVITY)
      return makeResult({ r1: available, r2: available - i.required }, available < i.required ? ['Le NPSH disponible est inférieur au NPSH requis saisi : risque de cavitation à analyser.'] : [])
    }
    case 'CALC-15': {
      assert(i.maximum > i.precharge, 'La pression maximale doit être supérieure à la pression de gonflage')
      const expansion = i.volume * i.expansion / 100
      const acceptance = (i.maximum - i.precharge) / i.maximum
      return makeResult({ r1: expansion, r2: acceptance, r3: expansion / acceptance }, ['Estimation pédagogique à confronter à la méthode et à la notice fabricant.'])
    }
    case 'CALC-16': {
      const kv = i.flow * Math.sqrt(i.density / 1000 / i.deltaP)
      const authority = i.deltaP / (i.deltaP + i.circuit) * 100
      return makeResult({ r1: kv, r2: authority }, authority < 20 ? ['Autorité faible selon le repère pédagogique de 20 %, à analyser avec le fabricant.'] : [])
    }
    case 'CALC-17':
      return makeResult({ r1: i.catalog * (i.actualDt / i.catalogDt) ** i.exponent }, ['Résultat valide uniquement avec la notice fabricant correspondant à l’émetteur.'])
    case 'CALC-18': {
      const mass = i.flow / 3600 * i.density
      return makeResult({ r1: mass * i.cp * i.deltaT, r2: mass }, ['Les propriétés du mélange et la protection hors gel doivent être confirmées par le fabricant.'])
    }
    case 'CALC-19': {
      const area = i.width * i.height
      const rectangularVelocity = i.flow / 3600 / area
      const hydraulicDiameter = 2 * i.width * i.height / (i.width + i.height)
      const circularArea = Math.PI * i.equivalent ** 2 / 4
      return makeResult({ r1: area, r2: rectangularVelocity, r3: hydraulicDiameter, r4: i.flow / 3600 / circularArea })
    }
    case 'CALC-20': {
      const flow1 = Math.sqrt(i.pressure / i.r1)
      const flow2 = Math.sqrt(i.pressure / i.r2)
      return makeResult({ r1: flow1, r2: flow2, r3: flow1 + flow2, r4: Math.max(i.r1 * flow1 ** 2, i.r2 * flow2 ** 2) + i.series })
    }
    case 'CALC-21': {
      assert(i.fanEff > 0 && i.driveEff > 0, 'Les rendements doivent être strictement positifs')
      const airPower = i.flow / 3600 * i.pressure
      const electric = airPower / (i.fanEff / 100 * i.driveEff / 100)
      return makeResult({ r1: airPower, r2: electric, r3: electric / i.flow, r4: i.flow * i.speedRatio, r5: i.pressure * i.speedRatio ** 2 * i.densityRatio, r6: airPower * i.speedRatio ** 3 * i.densityRatio })
    }
    case 'CALC-22': {
      const velocity = Math.sqrt(2 * i.velocityPressure / i.density)
      const flow = velocity * i.area * 3600
      const uncertainty = Math.sqrt((i.pressureUncertainty / 2) ** 2 + i.areaUncertainty ** 2)
      return makeResult({ r1: velocity, r2: flow, r3: uncertainty })
    }
    case 'CALC-23': {
      const allowable = i.coefficient * i.surface * i.pressure ** i.exponent
      return makeResult({ r1: allowable, r2: i.measured - allowable, r3: i.measured / allowable }, i.measured > allowable ? ['La fuite mesurée dépasse la valeur admissible calculée avec la méthode saisie.'] : [])
    }
    case 'CALC-24': {
      const pressure = i.altitude === 0 ? i.pressure : psychrolib.GetStandardAtmPressure(i.altitude)
      const state = moistAirFromRelHum(i.dryBulb, i.rh, pressure)
      const warnings = [
        i.rh === 0 ? 'PsychroLib applique sa borne minimale de rapport d’humidité à 0 % HR.' : '',
        i.altitude !== 0 ? `Pression calculée à ${i.altitude} m : ${pressure.toFixed(0)} Pa selon le modèle d’atmosphère standard PsychroLib.` : ''
      ].filter(Boolean)
      return makeResult({ r1: state.humidityRatio, r2: state.dewPoint, r3: state.wetBulb, r4: state.enthalpy, r5: state.volume, r6: state.density, r7: state.vaporPressure }, warnings)
    }
    default:
      return null
  }
}
