import { assert, clamp, makeResult } from '../common/math'
import type { CalculationResult } from '../types'

export interface PidSample {
  time: number
  measurement: number
  setpoint: number
  command: number
}

export const simulatePid = (inputs: Record<string, number>): { samples: PidSample[]; result: CalculationResult } => {
  assert(inputs.tau > 0, 'La constante de temps doit être positive')
  assert(inputs.dt > 0 && inputs.dt <= 5, 'Le pas de simulation est hors domaine')
  assert(inputs.steps >= 1 && inputs.steps <= 1000 && Number.isInteger(inputs.steps), 'Le nombre de pas doit être un entier de 1 à 1000')
  let measurement = inputs.initial
  let integral = 0
  let previousMeasurement = measurement
  let command = 0
  let maximum = measurement
  const samples: PidSample[] = []
  for (let index = 0; index < inputs.steps; index += 1) {
    const error = inputs.setpoint - measurement
    integral = clamp(integral + error * inputs.dt, -1000, 1000)
    const derivative = -(measurement - previousMeasurement) / inputs.dt
    command = clamp(inputs.kp * error + inputs.ki * integral + inputs.kd * derivative, 0, 100)
    previousMeasurement = measurement
    measurement += inputs.dt * (inputs.gain * command + inputs.disturbance - measurement) / inputs.tau
    maximum = Math.max(maximum, measurement)
    samples.push({ time: (index + 1) * inputs.dt, measurement, setpoint: inputs.setpoint, command })
  }
  return {
    samples,
    result: makeResult({ r1: measurement, r2: command, r3: integral, r4: Math.max(0, maximum - inputs.setpoint), r5: samples.map(sample => sample.measurement) }, command === 0 || command === 100 ? ['La commande est saturée sur au moins le dernier pas.'] : [])
  }
}
