import psychrolib from 'psychrolib'
import { assert, makeResult } from '../common/math'
import type { CalculationResult } from '../types'

psychrolib.SetUnitSystem(psychrolib.SI)

export interface MoistAirState {
  dryBulb: number
  humidityRatio: number
  pressure: number
  relativeHumidity: number
  dewPoint: number
  wetBulb: number
  enthalpy: number
  volume: number
  density: number
  vaporPressure: number
}

export const moistAirFromRelHum = (dryBulb: number, relativeHumidityPercent: number, pressure: number): MoistAirState => {
  assert(relativeHumidityPercent >= 0 && relativeHumidityPercent <= 100, 'L’humidité relative doit être comprise entre 0 et 100 %')
  assert(pressure > 0, 'La pression absolue doit être positive')
  const relativeHumidity = relativeHumidityPercent / 100
  const humidityRatio = psychrolib.GetHumRatioFromRelHum(dryBulb, relativeHumidity, pressure)
  const dewPoint = psychrolib.GetTDewPointFromHumRatio(dryBulb, humidityRatio, pressure)
  const wetBulb = psychrolib.GetTWetBulbFromHumRatio(dryBulb, humidityRatio, pressure)
  return {
    dryBulb,
    humidityRatio,
    pressure,
    relativeHumidity,
    dewPoint,
    wetBulb,
    enthalpy: psychrolib.GetMoistAirEnthalpy(dryBulb, humidityRatio) / 1000,
    volume: psychrolib.GetMoistAirVolume(dryBulb, humidityRatio, pressure),
    density: psychrolib.GetMoistAirDensity(dryBulb, humidityRatio, pressure),
    vaporPressure: psychrolib.GetVapPresFromHumRatio(humidityRatio, pressure)
  }
}

export const moistAirFromHumRatio = (dryBulb: number, humidityRatio: number, pressure: number): MoistAirState => {
  assert(humidityRatio >= 0, 'Le rapport d’humidité doit être positif ou nul')
  assert(pressure > 0, 'La pression absolue doit être positive')
  return {
    dryBulb,
    humidityRatio,
    pressure,
    relativeHumidity: psychrolib.GetRelHumFromHumRatio(dryBulb, humidityRatio, pressure),
    dewPoint: psychrolib.GetTDewPointFromHumRatio(dryBulb, humidityRatio, pressure),
    wetBulb: psychrolib.GetTWetBulbFromHumRatio(dryBulb, humidityRatio, pressure),
    enthalpy: psychrolib.GetMoistAirEnthalpy(dryBulb, humidityRatio) / 1000,
    volume: psychrolib.GetMoistAirVolume(dryBulb, humidityRatio, pressure),
    density: psychrolib.GetMoistAirDensity(dryBulb, humidityRatio, pressure),
    vaporPressure: psychrolib.GetVapPresFromHumRatio(humidityRatio, pressure)
  }
}

export const enthalpy = (dryBulb: number, humidityRatio: number): number => psychrolib.GetMoistAirEnthalpy(dryBulb, humidityRatio) / 1000

export const saturationHumidityRatio = (dryBulb: number, pressure: number): number => psychrolib.GetSatHumRatio(dryBulb, pressure)

export const mixingProcess = (inputs: Record<string, number>): CalculationResult => {
  const totalFlow = inputs.flow1 + inputs.flow2
  assert(totalFlow > 0, 'Le débit total doit être positif')
  const temperature = (inputs.flow1 * inputs.t1 + inputs.flow2 * inputs.t2) / totalFlow
  const humidityRatio = (inputs.flow1 * inputs.w1 + inputs.flow2 * inputs.w2) / totalFlow
  const mixedEnthalpy = (inputs.flow1 * enthalpy(inputs.t1, inputs.w1) + inputs.flow2 * enthalpy(inputs.t2, inputs.w2)) / totalFlow
  const targetEnthalpy = enthalpy(inputs.targetT, humidityRatio)
  const warnings = [
    Math.abs(totalFlow * mixedEnthalpy - (inputs.flow1 * enthalpy(inputs.t1, inputs.w1) + inputs.flow2 * enthalpy(inputs.t2, inputs.w2))) > 1e-9 ? 'Le bilan énergétique du mélange ne converge pas.' : '',
    inputs.targetT < temperature ? 'La cible est inférieure au mélange : le résultat correspond à un refroidissement, pas à un chauffage.' : ''
  ].filter(Boolean)
  return makeResult({ r1: totalFlow, r2: temperature, r3: humidityRatio, r4: mixedEnthalpy, r5: totalFlow * (targetEnthalpy - mixedEnthalpy) * 1000 }, warnings)
}

export const coolingCoilProcess = (inputs: Record<string, number>, pressure = 101325): CalculationResult => {
  assert(inputs.bypass >= 0 && inputs.bypass <= 1, 'Le facteur de contournement doit être compris entre 0 et 1')
  const apparatusHumidityRatio = saturationHumidityRatio(inputs.adp, pressure)
  const outgoingT = inputs.adp + inputs.bypass * (inputs.inT - inputs.adp)
  const outgoingW = apparatusHumidityRatio + inputs.bypass * (inputs.inW - apparatusHumidityRatio)
  const warnings: string[] = []
  if (outgoingW > inputs.inW + 1e-9) warnings.push('Sursaturation ou humidification détectée : vérifier l’ADP et le facteur de contournement.')
  if (outgoingW < 0) warnings.push('Le rapport d’humidité sortant calculé est négatif.')
  if (outgoingT < inputs.adp - 1e-9) warnings.push('La température sortante est inférieure à l’ADP.')
  const sensible = inputs.flow * 1.006 * (inputs.inT - outgoingT)
  const latent = inputs.flow * (inputs.inW - outgoingW) * 2501
  const total = inputs.flow * (enthalpy(inputs.inT, inputs.inW) - enthalpy(outgoingT, outgoingW))
  return makeResult({ r1: sensible, r2: latent, r3: total, r4: inputs.flow * (inputs.inW - outgoingW) * 3600, r5: outgoingT, r6: outgoingW }, warnings)
}

export const recoveryProcess = (inputs: Record<string, number>, pressure = 101325): CalculationResult => {
  const outgoingT = inputs.outdoorT + inputs.sensibleEff / 100 * (inputs.exhaustT - inputs.outdoorT)
  const outgoingW = inputs.outdoorW + inputs.latentEff / 100 * (inputs.exhaustW - inputs.outdoorW)
  const sensible = inputs.flow * 1.006 * (outgoingT - inputs.outdoorT)
  const latent = inputs.flow * (outgoingW - inputs.outdoorW) * 2501
  const total = inputs.flow * (enthalpy(outgoingT, outgoingW) - enthalpy(inputs.outdoorT, inputs.outdoorW))
  const warnings = outgoingW < 0 || psychrolib.GetRelHumFromHumRatio(outgoingT, outgoingW, pressure) > 1 ? ['L’état sortant est hors domaine ou sursaturé.'] : []
  return makeResult({ r1: outgoingT, r2: outgoingW, r3: sensible, r4: latent, r5: total }, warnings)
}

export interface ChartPoint {
  temperature: number
  humidityRatio: number
  enthalpy: number
}

export const psychrometricChartPoints = (pressure: number, minimumT: number, maximumT: number, pointT: number, pointRh: number): { saturation: ChartPoint[]; point: MoistAirState } => {
  assert(maximumT > minimumT, 'La température maximale doit être supérieure à la minimale')
  const saturation = Array.from({ length: 81 }, (_, index) => {
    const temperature = minimumT + (maximumT - minimumT) * index / 80
    const humidityRatio = saturationHumidityRatio(temperature, pressure)
    return { temperature, humidityRatio, enthalpy: enthalpy(temperature, humidityRatio) }
  })
  return { saturation, point: moistAirFromRelHum(pointT, pointRh, pressure) }
}
