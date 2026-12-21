import psychrolib from 'psychrolib'
import { describe, expect, it } from 'vitest'
import { calculators } from '../src/data'
import { calculateCalculator } from '../src/domain/calculators'
import { enthalpy, moistAirFromHumRatio, moistAirFromRelHum, saturationHumidityRatio } from '../src/domain/psychrometrics/moistAir'

psychrolib.SetUnitSystem(psychrolib.SI)

const close = (actual: number, expected: number, tolerance: number, label: string) => {
  expect(Math.abs(actual - expected), `${label}: ${actual} au lieu de ${expected}`).toBeLessThanOrEqual(tolerance)
}

const relativeClose = (actual: number, expected: number, relativeTolerance: number, label: string) => {
  close(actual, expected, Math.abs(expected) * relativeTolerance, label)
}

describe('vecteurs psychrométriques indépendants', () => {
  it('retrouve les pressions de vapeur saturante des tests PsychroLib qui citent ASHRAE 2017 table 3', () => {
    for (const [temperature, expected] of [[-20, 103.24], [25, 3169.7], [50, 12351.3]]) {
      relativeClose(psychrolib.GetSatVapPres(temperature), expected, 0.0003, `p_sat à ${temperature} °C`)
    }
  })

  it('retrouve le rapport d’humidité de saturation ASHRAE table 2 à 25 °C', () => {
    relativeClose(saturationHumidityRatio(25, 101325), 0.020173, 0.005, 'w_sat 25 °C')
  })

  it('retrouve le vecteur moist air calculé avec Excel dans les tests PsychroLib', () => {
    const state = moistAirFromHumRatio(30, 0.02, 95461)
    relativeClose(state.enthalpy, 81.316, 0.0003, 'enthalpie 30 °C')
    relativeClose(state.volume, 0.940855374352943, 0.0003, 'volume 30 °C')
    relativeClose(state.density, 1.08411986348219, 0.0003, 'densité 30 °C')
  })

  it('retrouve le cas ASHRAE example 1 : 40 °C sec, 20 °C humide, 101325 Pa', () => {
    const humidityRatio = psychrolib.GetHumRatioFromTWetBulb(40, 20, 101325)
    close(humidityRatio, 0.0065, 0.0001, 'rapport ASHRAE example 1')
    const state = moistAirFromHumRatio(40, humidityRatio, 101325)
    close(state.dewPoint, 7, 0.5, 'point de rosée ASHRAE example 1')
    close(state.relativeHumidity * 100, 14, 1, 'HR ASHRAE example 1')
    close(state.enthalpy, 56.7, 0.1, 'enthalpie ASHRAE example 1')
    relativeClose(state.volume, 0.896, 0.01, 'volume ASHRAE example 1')
    close(state.wetBulb, 20, 0.1, 'retour humidité ASHRAE example 1')
  })

  it('retrouve le point de rosée documenté dans le README PsychroLib', () => {
    const state = moistAirFromRelHum(25, 80, 101325)
    close(state.dewPoint, 21.3094, 0.001, 'point de rosée README')
  })

  it('distingue les approximations MIT des valeurs PsychroLib à 25 °C et w = 0,013 kg/kg', () => {
    const mitRelativeHumidity = 0.013 / 0.622 * (101 / 3.17) * 100
    const mitEnthalpy = 1.005 * 25 + 0.013 * 2547
    close(mitRelativeHumidity, 66.6, 0.05, 'approximation HR MIT pages 4 et 5')
    close(mitEnthalpy, 58.24, 0.01, 'approximation enthalpie MIT page 5')
    const state = moistAirFromHumRatio(25, 0.013, 101000)
    close(state.relativeHumidity * 100, 65.249429, 0.00001, 'HR PsychroLib à pression totale 101 kPa')
    close(state.enthalpy, 58.2675, 0.00001, 'enthalpie PsychroLib avec ses références')
  })

  it('retrouve les pressions d’atmosphère standard aux altitudes documentées', () => {
    for (const [altitude, expected] of [[0, 101325], [500, 95461], [1000, 89875], [4000, 61640]]) {
      close(psychrolib.GetStandardAtmPressure(altitude), expected, 1, `pression à ${altitude} m`)
    }
    const result = calculateCalculator('CALC-24', { dryBulb: 25, rh: 50, pressure: 101325, altitude: 500 })
    expect(result.warnings.join(' ')).toContain('95461')
  })
})

describe('invariants et domaines psychrométriques', () => {
  it.each([80000, 95461, 101325, 120000])('inverse HR et rapport d’humidité à %i Pa', pressure => {
    for (const temperature of [-10, 25, 40]) {
      for (const rh of [10, 50, 90]) {
        const state = moistAirFromRelHum(temperature, rh, pressure)
        relativeClose(psychrolib.GetRelHumFromHumRatio(temperature, state.humidityRatio, pressure) * 100, rh, 0.00001, `inversion ${temperature} °C ${rh} %`)
      }
    }
  })

  it('conserve la masse et l’énergie du mélange CALC-25', () => {
    const spec = calculators.find(calculator => calculator.id === 'CALC-25')!
    const inputs = spec.tests.nominal.inputs
    const result = calculateCalculator('CALC-25', inputs)
    close(result.values.r1 as number, inputs.flow1 + inputs.flow2, 1e-12, 'masse totale')
    const expectedEnergy = inputs.flow1 * enthalpy(inputs.t1, inputs.w1) + inputs.flow2 * enthalpy(inputs.t2, inputs.w2)
    close((result.values.r1 as number) * (result.values.r4 as number), expectedEnergy, 1e-9, 'énergie totale')
    close(result.values.r3 as number, (inputs.flow1 * inputs.w1 + inputs.flow2 * inputs.w2) / (inputs.flow1 + inputs.flow2), 1e-12, 'eau totale')
  })

  it('respecte les limites de contournement de la batterie froide', () => {
    const spec = calculators.find(calculator => calculator.id === 'CALC-26')!
    const inputs = spec.tests.nominal.inputs
    const bypass100 = calculateCalculator('CALC-26', { ...inputs, bypass: 1 })
    close(bypass100.values.r3 as number, 0, 1e-9, 'puissance avec BF = 1')
    close(bypass100.values.r4 as number, 0, 1e-9, 'condensats avec BF = 1')
    const bypass0 = calculateCalculator('CALC-26', { ...inputs, bypass: 0 })
    close(bypass0.values.r5 as number, inputs.adp, 1e-9, 'température avec BF = 0')
    close(bypass0.values.r6 as number, saturationHumidityRatio(inputs.adp, inputs.pressure), 1e-9, 'saturation avec BF = 0')
    expect(bypass0.values.r4 as number).toBeGreaterThan(0)
  })

  it('rejette humidité, pression et nombres invalides', () => {
    expect(() => moistAirFromRelHum(25, 101, 101325)).toThrow()
    expect(() => moistAirFromRelHum(25, 50, 0)).toThrow()
    expect(() => moistAirFromHumRatio(25, -0.1, 101325)).toThrow()
    expect(() => calculateCalculator('CALC-24', { dryBulb: Number.NaN, rh: 50, pressure: 101325, altitude: 0 })).toThrow()
  })
})
