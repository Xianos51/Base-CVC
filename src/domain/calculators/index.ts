import { calculators } from '../../data'
import { assert, makeResult } from '../common/math'
import type { CalculationResult, CalculatorSpec } from '../types'
import { calculateAdvanced } from './advanced'
import { calculateCore } from './core'

export const defaultInputs = (spec: CalculatorSpec): Record<string, number> => Object.fromEntries(spec.fields.map(field => [field.key, field.default]))

export const validateInputs = (spec: CalculatorSpec, inputs: Record<string, number>): Record<string, number> => {
  const normalized: Record<string, number> = {}
  for (const field of spec.fields) {
    const value = inputs[field.key] ?? field.default
    assert(typeof value === 'number' && Number.isFinite(value), `${field.label} doit être un nombre fini`)
    assert(field.min === null || value >= field.min, `${field.label} est inférieur à la borne ${field.min} ${field.unit}`)
    assert(field.max === null || value <= field.max, `${field.label} est supérieur à la borne ${field.max} ${field.unit}`)
    normalized[field.key] = value
  }
  return normalized
}

export const calculateFromSpec = (spec: CalculatorSpec, inputs: Record<string, number>): CalculationResult => {
  const normalized = validateInputs(spec, inputs)
  const result = calculateCore(spec.id, normalized) ?? calculateAdvanced(spec.id, normalized)
  assert(result !== null, `Calculateur inconnu : ${spec.id}`)
  return result
}

export const calculateCalculator = (id: string, inputs: Record<string, number>): CalculationResult => {
  const spec = calculators.find(calculator => calculator.id === id)
  assert(spec !== undefined, `Calculateur inconnu : ${id}`)
  return calculateFromSpec(spec, inputs)
}

export const emptyResult = (): CalculationResult => makeResult({})
