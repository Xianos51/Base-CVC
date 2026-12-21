import { describe, expect, it } from 'vitest'
import { darcyFrictionFactor } from '../src/domain/common/math'
import { calculateCalculator } from '../src/domain/calculators'

describe('Colebrook et hydraulique', () => {
  it('retrouve le facteur rugueux de exemple PSU ME320 Lecture 21', () => {
    const { factor, iterations } = darcyFrictionFactor(194770, 0.001)
    expect(Math.abs(factor - 0.02107)).toBeLessThanOrEqual(0.00005)
    expect(iterations).toBeGreaterThan(0)
    expect(iterations).toBeLessThanOrEqual(100)
  })

  it('retrouve le facteur lisse de exemple PSU ME320 Lecture 21', () => {
    const { factor } = darcyFrictionFactor(194770, 0)
    expect(Math.abs(factor - 0.0157)).toBeLessThanOrEqual(0.0001)
  })

  it('respecte la formule laminaire exacte et refuse la transition sans modèle', () => {
    expect(darcyFrictionFactor(2000, 0.001).factor).toBe(0.032)
    expect(() => darcyFrictionFactor(3000, 0.001)).toThrow(/transitionnel/)
  })

  it('vérifie résidu de Colebrook et non-convergence des entrées invalides', () => {
    const { factor } = darcyFrictionFactor(50000, 0.0002)
    const residual = 1 / Math.sqrt(factor) + 2 * Math.log10(0.0002 / 3.7 + 2.51 / (50000 * Math.sqrt(factor)))
    expect(Math.abs(residual)).toBeLessThan(1e-10)
    expect(() => darcyFrictionFactor(0, 0.1)).toThrow()
    expect(() => darcyFrictionFactor(50000, 0.3)).toThrow()
  })

  it('calcule Reynolds et détecte les régimes pédagogiques', () => {
    const base = { density: 980, velocity: 1.2, diameter: 0.032, viscosity: 0.0005 }
    expect(calculateCalculator('CALC-09', base).values.r2).toBe(2)
    expect(calculateCalculator('CALC-09', { ...base, velocity: 0.01 }).values.r2).toBe(0)
    expect(calculateCalculator('CALC-09', { ...base, velocity: 0.05 }).values.r2).toBe(1)
  })

  it('calcule le NPSH et alerte sous le requis', () => {
    const result = calculateCalculator('CALC-14', { surface: 101325, staticHead: 0, losses: 90000, vapor: 2300, density: 980, required: 3 })
    expect(result.values.r2 as number).toBeLessThan(0)
    expect(result.warnings.join(' ')).toContain('cavitation')
  })
})
