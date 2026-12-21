import type { CalculationResult, CalculationValue } from '../types'

export const GRAVITY = 9.80665

export function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

export const finite = (value: number, label: string): number => {
  assert(Number.isFinite(value), `${label} n’est pas un nombre fini`)
  return value
}

export const makeResult = (values: Record<string, CalculationValue>, warnings: string[] = []): CalculationResult => {
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === 'number') finite(value, `Résultat ${key}`)
    if (Array.isArray(value)) value.forEach((item, index) => finite(item, `Résultat ${key}[${index}]`))
  }
  return { values, warnings }
}

export const darcyFrictionFactor = (reynolds: number, relativeRoughness: number): { factor: number; iterations: number } => {
  assert(reynolds > 0, 'Le nombre de Reynolds doit être strictement positif')
  assert(relativeRoughness >= 0 && relativeRoughness < 0.2, 'La rugosité relative est hors domaine')
  if (reynolds < 2300) return { factor: 64 / reynolds, iterations: 0 }
  assert(reynolds >= 4000, 'Le régime transitionnel nécessite une méthode spécifique')
  let factor = 0.02
  let iterations = 0
  for (; iterations < 100; iterations += 1) {
    const root = Math.sqrt(factor)
    const next = 1 / Math.pow(-2 * Math.log10(relativeRoughness / 3.7 + 2.51 / (reynolds * root)), 2)
    if (Math.abs(next - factor) <= 1e-12) return { factor: next, iterations: iterations + 1 }
    factor = next
  }
  throw new Error('Le solveur de Colebrook n’a pas convergé en 100 itérations')
}

export const clamp = (value: number, minimum: number, maximum: number): number => Math.min(maximum, Math.max(minimum, value))

export const seededRandom = (seed: number): (() => number) => {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

export const shuffle = <T,>(items: T[], seed: number): T[] => {
  const random = seededRandom(seed)
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1))
    ;[result[index], result[target]] = [result[target], result[index]]
  }
  return result
}

export const formatNumber = (value: CalculationValue, rounding = 3): string => {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return `${value.length} valeurs`
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: rounding }).format(value)
}
