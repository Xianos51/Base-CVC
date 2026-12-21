declare module 'psychrolib' {
  interface PsychroLib {
    SI: number
    IP: number
    SetUnitSystem(unitSystem: number): void
    GetHumRatioFromRelHum(dryBulb: number, relativeHumidity: number, pressure: number): number
    GetRelHumFromHumRatio(dryBulb: number, humidityRatio: number, pressure: number): number
    GetTDewPointFromHumRatio(dryBulb: number, humidityRatio: number, pressure: number): number
    GetTDewPointFromRelHum(dryBulb: number, relativeHumidity: number): number
    GetTWetBulbFromHumRatio(dryBulb: number, humidityRatio: number, pressure: number): number
    GetHumRatioFromTWetBulb(dryBulb: number, wetBulb: number, pressure: number): number
    GetVapPresFromHumRatio(humidityRatio: number, pressure: number): number
    GetSatVapPres(dryBulb: number): number
    GetSatHumRatio(dryBulb: number, pressure: number): number
    GetMoistAirEnthalpy(dryBulb: number, humidityRatio: number): number
    GetMoistAirVolume(dryBulb: number, humidityRatio: number, pressure: number): number
    GetMoistAirDensity(dryBulb: number, humidityRatio: number, pressure: number): number
    GetStandardAtmPressure(altitude: number): number
  }
  const psychrolib: PsychroLib
  export default psychrolib
}
