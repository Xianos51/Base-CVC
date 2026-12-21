import { describe, expect, it } from 'vitest'
import { calculators } from '../src/data'
import { calculateFromSpec } from '../src/domain/calculators'
import type { CalculationValue } from '../src/domain/types'

const expectFiniteValue = (value: CalculationValue | undefined, label: string) => {
  expect(value, label).toBeDefined()
  if (typeof value === 'number') expect(Number.isFinite(value), label).toBe(true)
  if (Array.isArray(value)) {
    expect(value.length, label).toBeGreaterThan(0)
    value.forEach(item => expect(Number.isFinite(item), label).toBe(true))
  }
}

const expectClose = (actual: CalculationValue | undefined, expected: number, label: string) => {
  expect(typeof actual, label).toBe('number')
  const tolerance = Math.max(1e-6, Math.abs(expected) * 1e-5)
  expect(Math.abs((actual as number) - expected), `${label}: ${String(actual)} au lieu de ${expected}`).toBeLessThanOrEqual(tolerance)
}

describe.each(calculators)('$id · $title', spec => {
  it('calcule le cas nominal avec des résultats finis', () => {
    const result = calculateFromSpec(spec, spec.tests.nominal.inputs)
    for (const output of spec.outputs) expectFiniteValue(result.values[output.key], `${spec.id}.${output.key}`)
    for (const [key, expected] of Object.entries(spec.tests.nominal.expected ?? {})) expectClose(result.values[key], expected, `${spec.id}.${key}`)
  })

  it('calcule le cas limite sans NaN ni Infinity', () => {
    const result = calculateFromSpec(spec, spec.tests.limit.inputs)
    for (const output of spec.outputs) expectFiniteValue(result.values[output.key], `${spec.id}.limit.${output.key}`)
  })

  it('rejette le cas erreur explicitement', () => {
    expect(() => calculateFromSpec(spec, spec.tests.error.inputs)).toThrow()
  })
})

describe('cas limites métier explicites', () => {
  it('CALC-27 ne divise pas par un débit théorique nul', () => {
    const spec = calculators.find(calculator => calculator.id === 'CALC-27')!
    const result = calculateFromSpec(spec, spec.tests.limit.inputs)
    expect(result.values.r1).toBe(0)
    expect(result.values.r2).toBe(0)
    expect(result.values.r3).toBe('Indéfinie : puissance nulle')
    expect(result.warnings.join(' ')).toContain('écart relatif est indéfini')
  })

  it('CALC-38 signale la soustraction de niveaux égaux', () => {
    const spec = calculators.find(calculator => calculator.id === 'CALC-38')!
    const result = calculateFromSpec(spec, spec.tests.nominal.inputs)
    expect(result.values.r2).toBe('Indéfinie : niveaux égaux')
    expect(result.warnings.join(' ')).toContain('indéfinie')
  })
})
