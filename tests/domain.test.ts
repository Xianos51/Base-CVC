import { describe, expect, it } from 'vitest'
import { calculators } from '../src/data'
import { calculateAdvanced } from '../src/domain/calculators/advanced'
import { calculateCore } from '../src/domain/calculators/core'
import { calculateCalculator, calculateFromSpec, defaultInputs, emptyResult, validateInputs } from '../src/domain/calculators'
import { formatNumber, makeResult, shuffle } from '../src/domain/common/math'
import { simulatePid } from '../src/domain/controls/pid'
import { coolingCoilProcess, moistAirFromHumRatio, mixingProcess, psychrometricChartPoints, recoveryProcess } from '../src/domain/psychrometrics/moistAir'

const spec = (id: string) => calculators.find(calculator => calculator.id === id)!
const inputs = (id: string) => spec(id).tests.nominal.inputs

describe('dispatch et validation commune des calculateurs', () => {
  it('fournit les valeurs par défaut et rejette les identifiants inconnus', () => {
    const first = calculators[0]
    expect(defaultInputs(first)).toEqual(Object.fromEntries(first.fields.map(field => [field.key, field.default])))
    expect(validateInputs(first, {})).toEqual(defaultInputs(first))
    expect(calculateFromSpec(first, {}).values).toEqual(calculateFromSpec(first, defaultInputs(first)).values)
    expect(emptyResult()).toEqual({ values: {}, warnings: [] })
    expect(calculateCore('INCONNU', {})).toBeNull()
    expect(calculateAdvanced('INCONNU', {})).toBeNull()
    expect(() => calculateCalculator('INCONNU', {})).toThrow(/Calculateur inconnu/)
    expect(() => calculateFromSpec({ ...first, id: 'INCONNU' }, defaultInputs(first))).toThrow(/Calculateur inconnu/)
  })

  it('rejette les nombres non finis avant le calcul', () => {
    expect(() => validateInputs(spec('CALC-01'), { value: Number.NaN })).toThrow(/nombre fini/)
    expect(() => validateInputs(spec('CALC-01'), { value: Number.POSITIVE_INFINITY })).toThrow(/nombre fini/)
  })

  it('formats les nombres, textes et séries et refuse les résultats non finis', () => {
    expect(formatNumber('Indéfinie')).toBe('Indéfinie')
    expect(formatNumber([1, 2])).toBe('2 valeurs')
    expect(formatNumber(1234.567, 2)).toContain('1')
    expect(shuffle([], 1)).toEqual([])
    expect(shuffle([1], 1)).toEqual([1])
    expect(() => makeResult({ bad: Number.NaN })).toThrow(/nombre fini/)
    expect(() => makeResult({ bad: [1, Number.POSITIVE_INFINITY] })).toThrow(/nombre fini/)
  })
})

describe('avertissements et domaines des modèles', () => {
  it('signale une cible de mélange inférieure à la température obtenue', () => {
    const result = mixingProcess({ ...inputs('CALC-25'), targetT: 20 })
    expect(result.warnings.join(' ')).toContain('refroidissement')
    expect(() => mixingProcess({ ...inputs('CALC-25'), flow1: 0, flow2: 0 })).toThrow(/débit total/)
  })

  it('détecte humidification et température sortante incohérente dans la batterie froide', () => {
    const humidification = coolingCoilProcess({ ...inputs('CALC-26'), inW: 0.001, adp: 20, bypass: 0 })
    expect(humidification.warnings.join(' ')).toContain('humidification')
    const temperature = coolingCoilProcess({ ...inputs('CALC-26'), inT: 5, adp: 10, bypass: 0.5 })
    expect(temperature.warnings.join(' ')).toContain('inférieure à l’ADP')
    expect(() => coolingCoilProcess({ ...inputs('CALC-26'), bypass: -0.1 })).toThrow(/contournement/)
  })

  it('détecte un état de récupération sursaturé', () => {
    const saturated = recoveryProcess({ ...inputs('CALC-28'), outdoorT: 0, exhaustT: 0, sensibleEff: 0, latentEff: 100, exhaustW: 0.03 })
    expect(saturated.warnings.join(' ')).toContain('sursaturé')
  })

  it('signale un point hors de la plage du diagramme et valide ses bornes', () => {
    const result = calculateCalculator('CALC-29', { ...inputs('CALC-29'), pointT: 50 })
    expect(result.warnings.join(' ')).toContain('hors de la plage')
    expect(psychrometricChartPoints(101325, 0, 40, 20, 50).saturation).toHaveLength(81)
    expect(() => psychrometricChartPoints(101325, 0, 0, 20, 50)).toThrow(/température maximale/)
    expect(() => moistAirFromHumRatio(25, -0.1, 101325)).toThrow(/rapport d’humidité/)
    expect(() => moistAirFromHumRatio(25, 0.01, 0)).toThrow(/pression/)
  })

  it('couvre les avertissements de vitesse, autorité, fuite et équilibrage', () => {
    expect(calculateCalculator('CALC-08', { ...inputs('CALC-08'), target: 0.001 }).warnings.join(' ')).toContain('dépasse la cible')
    expect(calculateCalculator('CALC-16', { ...inputs('CALC-16'), circuit: 10000 }).warnings.join(' ')).toContain('Autorité faible')
    expect(calculateCalculator('CALC-23', { ...inputs('CALC-23'), measured: 1000000 }).warnings.join(' ')).toContain('dépasse la valeur admissible')
    expect(calculateCalculator('CALC-47', { ...inputs('CALC-47'), after: 0 }).warnings.join(' ')).toContain('hors de la tolérance')
  })
})

describe('limites de la simulation PID', () => {
  const pidInputs = inputs('CALC-43')

  it('signale les saturations haute et basse', () => {
    const high = simulatePid({ ...pidInputs, kp: 1000, ki: 0, kd: 0, steps: 1 })
    expect(high.result.values.r2).toBe(100)
    expect(high.result.warnings.join(' ')).toContain('saturée')
    const low = simulatePid({ ...pidInputs, setpoint: 0, ki: 0, kd: 0, steps: 1 })
    expect(low.result.values.r2).toBe(0)
    expect(low.result.warnings.join(' ')).toContain('saturée')
  })

  it.each([
    [{ tau: 0 }, /constante de temps/],
    [{ dt: 0 }, /pas de simulation/],
    [{ dt: 6 }, /pas de simulation/],
    [{ steps: 0 }, /nombre de pas/],
    [{ steps: 1001 }, /nombre de pas/],
    [{ steps: 1.5 }, /nombre de pas/],
  ])('rejette les paramètres invalides %j', (override, message) => {
    expect(() => simulatePid({ ...pidInputs, ...override })).toThrow(message)
  })
})
