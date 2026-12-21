import { useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type RefObject } from 'react'
import { csv, downloadFile } from '../app/storage'
import { enthalpy, moistAirFromHumRatio, psychrometricChartPoints, saturationHumidityRatio, type ChartPoint, type MoistAirState } from '../domain/psychrometrics/moistAir'
import { simulatePid } from '../domain/controls/pid'
import { formatNumber } from '../domain/common/math'

interface View {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

const exportSvg = (svg: SVGSVGElement | null, name: string) => {
  if (!svg) return
  downloadFile(`${name}.svg`, new XMLSerializer().serializeToString(svg), 'image/svg+xml')
}

const exportPng = (svg: SVGSVGElement | null, name: string) => {
  if (!svg) return
  const source = new XMLSerializer().serializeToString(svg)
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }))
  const image = new Image()
  image.onerror = () => URL.revokeObjectURL(url)
  image.onload = () => {
    const canvas = document.createElement('canvas')
    const bounds = svg.viewBox.baseVal
    canvas.width = 1200
    canvas.height = bounds.width > 0 ? Math.round(1200 * bounds.height / bounds.width) : 760
    const context = canvas.getContext('2d')
    if (!context) {
      URL.revokeObjectURL(url)
      return
    }
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(url)
    canvas.toBlob(blob => {
      if (!blob) return
      const pngUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = pngUrl
      anchor.download = `${name}.png`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(pngUrl)
    }, 'image/png')
  }
  image.src = url
}

const ChartActions = ({ svg, name, rows }: { svg: RefObject<SVGSVGElement | null>; name: string; rows: Array<Record<string, unknown>> }) => (
  <div className="button-row print-hidden">
    <button className="button secondary compact" onClick={() => exportSvg(svg.current, name)}>Exporter SVG</button>
    <button className="button secondary compact" onClick={() => exportPng(svg.current, name)}>Exporter PNG</button>
    <button className="button secondary compact" onClick={() => downloadFile(`${name}.csv`, csv(rows), 'text/csv')}>Exporter CSV</button>
  </div>
)

const zoomView = (view: View, factor: number, panX = 0, panY = 0): View => {
  const centerX = (view.minX + view.maxX) / 2 + panX
  const centerY = (view.minY + view.maxY) / 2 + panY
  const width = (view.maxX - view.minX) * factor
  const height = (view.maxY - view.minY) * factor
  return { minX: centerX - width / 2, maxX: centerX + width / 2, minY: centerY - height / 2, maxY: centerY + height / 2 }
}

const ChartStyle = () => <style>{'svg{--card:#ffffff;--text:#0f172a;--border:#cbd5e1;--primary:#1d4ed8;--accent:#0f766e;--muted:#64748b}'}</style>

export const PsychrometricChart = ({ inputs }: { inputs: Record<string, number> }) => {
  const svg = useRef<SVGSVGElement>(null)
  const initial = useMemo(() => psychrometricChartPoints(inputs.pressure, inputs.minT, inputs.maxT, inputs.pointT, inputs.pointRh), [inputs])
  const [points, setPoints] = useState<MoistAirState[]>([initial.point])
  const [trajectory, setTrajectory] = useState<ChartPoint[]>([])
  const [selected, setSelected] = useState(0)
  const [view, setView] = useState<View>(() => ({ minX: inputs.minT, maxX: inputs.maxT, minY: 0, maxY: Math.max(...initial.saturation.map(point => point.humidityRatio)) * 1.08 }))
  const point = points[Math.min(selected, points.length - 1)]
  const x = (temperature: number) => 70 + (temperature - view.minX) / (view.maxX - view.minX) * 730
  const y = (humidityRatio: number) => 400 - (humidityRatio - view.minY) / (view.maxY - view.minY) * 330
  const saturationPath = initial.saturation.map((item, index) => `${index ? 'L' : 'M'}${x(item.temperature)},${y(item.humidityRatio)}`).join(' ')
  const trajectoryPath = trajectory.map((item, index) => `${index ? 'L' : 'M'}${x(item.temperature)},${y(item.humidityRatio)}`).join(' ')

  const addProcess = (process: string) => {
    const nextT = process === 'heating' ? point.dryBulb + 5 : process === 'cooling' || process === 'condensation' ? point.dryBulb - 5 : point.dryBulb
    let nextW = process === 'humidification' ? point.humidityRatio + 0.002 : process === 'mixing' ? (point.humidityRatio + point.humidityRatio * 0.5) / 2 : point.humidityRatio
    if (process === 'condensation') nextW = Math.min(nextW, saturationHumidityRatio(nextT, inputs.pressure))
    const next = { temperature: nextT, humidityRatio: nextW, enthalpy: enthalpy(nextT, nextW) }
    setTrajectory([{ temperature: point.dryBulb, humidityRatio: point.humidityRatio, enthalpy: point.enthalpy }, next])
  }

  const movePoint = (deltaT: number, deltaW: number) => {
    const nextT = point.dryBulb + deltaT
    const nextW = Math.max(0, point.humidityRatio + deltaW)
    const updated = moistAirFromHumRatio(nextT, nextW, inputs.pressure)
    setPoints(previous => previous.map((item, index) => index === selected ? updated : item))
  }

  const addPoint = (event: ReactMouseEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const temperature = view.minX + (event.clientX - bounds.left) / bounds.width * (view.maxX - view.minX)
    const humidityRatio = Math.max(0, view.minY + (1 - (event.clientY - bounds.top) / bounds.height) * (view.maxY - view.minY))
    const saturation = saturationHumidityRatio(temperature, inputs.pressure)
    const boundedW = Math.min(humidityRatio, saturation)
    const state = moistAirFromHumRatio(temperature, boundedW, inputs.pressure)
    setPoints(previous => [...previous, state])
    setSelected(points.length)
  }

  const rows = [
    ...initial.saturation.map(item => ({ type: 'saturation', temperature_C: item.temperature, humidity_ratio_kg_kg: item.humidityRatio, enthalpy_kJ_kg: item.enthalpy, pressure_Pa: inputs.pressure })),
    ...points.map((item, index) => ({ type: `point-${index}`, temperature_C: item.dryBulb, humidity_ratio_kg_kg: item.humidityRatio, enthalpy_kJ_kg: item.enthalpy, pressure_Pa: inputs.pressure })),
    ...trajectory.map((item, index) => ({ type: `trajectoire-${index}`, temperature_C: item.temperature, humidity_ratio_kg_kg: item.humidityRatio, enthalpy_kJ_kg: item.enthalpy, pressure_Pa: inputs.pressure }))
  ]

  return (
    <section className="card chart-card">
      <h2>Diagramme interactif de l’air humide</h2>
      <p>Double-clic pour ajouter un point. Les trajectoires sont des modèles pédagogiques calculés à pression constante.</p>
      <div className="button-row print-hidden">
        <button className="button secondary compact" onClick={() => setView(previous => zoomView(previous, 0.8))}>Zoom +</button>
        <button className="button secondary compact" onClick={() => setView(previous => zoomView(previous, 1.25))}>Zoom −</button>
        <button className="button secondary compact" onClick={() => setView(previous => zoomView(previous, 1, -(previous.maxX - previous.minX) * 0.1, 0))}>Gauche</button>
        <button className="button secondary compact" onClick={() => setView(previous => zoomView(previous, 1, (previous.maxX - previous.minX) * 0.1, 0))}>Droite</button>
        <button className="button secondary compact" onClick={() => setView({ minX: inputs.minT, maxX: inputs.maxT, minY: 0, maxY: Math.max(...initial.saturation.map(item => item.humidityRatio)) * 1.08 })}>Réinitialiser</button>
      </div>
      <svg ref={svg} className="chart" viewBox="0 0 850 470" role="img" aria-label="Diagramme de l’air humide avec saturation, points et trajectoire" onDoubleClick={addPoint}>
        <ChartStyle /><rect x="0" y="0" width="850" height="470" fill="var(--card)" />
        {Array.from({ length: 9 }, (_, index) => {
          const temperature = view.minX + (view.maxX - view.minX) * index / 8
          return <g key={index}><line x1={x(temperature)} y1="70" x2={x(temperature)} y2="400" stroke="var(--border)" /><text x={x(temperature)} y="425" textAnchor="middle" fontSize="12" fill="var(--text)">{formatNumber(temperature, 1)} °C</text></g>
        })}
        {Array.from({ length: 7 }, (_, index) => {
          const humidityRatio = view.minY + (view.maxY - view.minY) * index / 6
          return <g key={index}><line x1="70" y1={y(humidityRatio)} x2="800" y2={y(humidityRatio)} stroke="var(--border)" /><text x="65" y={y(humidityRatio) + 4} textAnchor="end" fontSize="12" fill="var(--text)">{formatNumber(humidityRatio * 1000, 1)}</text></g>
        })}
        <path d={saturationPath} fill="none" stroke="var(--primary)" strokeWidth="3" />
        {trajectoryPath && <path d={trajectoryPath} fill="none" stroke="var(--accent)" strokeWidth="3" strokeDasharray="7 4" />}
        {points.map((item, index) => <g key={index} onClick={() => setSelected(index)} className="chart-point"><circle cx={x(item.dryBulb)} cy={y(item.humidityRatio)} r={selected === index ? 8 : 5} fill={selected === index ? 'var(--accent)' : 'var(--primary)'}><title>{`Point ${index + 1} : ${formatNumber(item.dryBulb)} °C, ${formatNumber(item.humidityRatio, 6)} kg/kg`}</title></circle><text x={x(item.dryBulb) + 10} y={y(item.humidityRatio) - 10} fontSize="12" fill="var(--text)">P{index + 1}</text></g>)}
        <text x="400" y="455" textAnchor="middle" fontSize="14" fill="var(--text)">Température sèche (°C)</text>
        <text x="18" y="240" textAnchor="middle" fontSize="14" fill="var(--text)" transform="rotate(-90 18 240)">Rapport d’humidité (g/kg air sec)</text>
      </svg>
      <div className="button-row print-hidden">
        {['heating', 'cooling', 'humidification', 'mixing', 'condensation'].map(process => <button key={process} className="button secondary compact" onClick={() => addProcess(process)}>{ { heating: 'Chauffage', cooling: 'Refroidissement sensible', humidification: 'Humidification', mixing: 'Mélange', condensation: 'Refroidissement avec condensation' }[process] }</button>)}
      </div>
      <div className="button-row print-hidden">
        <button className="button secondary compact" onClick={() => setSelected(previous => Math.max(0, previous - 1))}>Point précédent</button>
        <button className="button secondary compact" onClick={() => setSelected(previous => Math.min(points.length - 1, previous + 1))}>Point suivant</button>
        <button className="button secondary compact" onClick={() => movePoint(-1, 0)}>−1 °C</button>
        <button className="button secondary compact" onClick={() => movePoint(1, 0)}>+1 °C</button>
        <button className="button secondary compact" onClick={() => movePoint(0, -0.001)}>−1 g/kg</button>
        <button className="button secondary compact" onClick={() => movePoint(0, 0.001)}>+1 g/kg</button>
      </div>
      <p>Point P{selected + 1} : {formatNumber(point.dryBulb)} °C, {formatNumber(point.humidityRatio, 6)} kg/kg, {formatNumber(point.enthalpy, 3)} kJ/kg air sec.</p>
      <ChartActions svg={svg} name="diagramme-air-humide" rows={rows} />
    </section>
  )
}

export const PressureEnthalpyChart = ({ inputs }: { inputs: Record<string, number> }) => {
  const svg = useRef<SVGSVGElement>(null)
  const [view, setView] = useState<View>({ minX: Math.min(inputs.h1, inputs.h2, inputs.h3, inputs.h4) - 20, maxX: Math.max(inputs.h1, inputs.h2, inputs.h3, inputs.h4) + 20, minY: Math.log10(inputs.evapP) - 0.2, maxY: Math.log10(inputs.condP) + 0.2 })
  const points = [{ name: '1', h: inputs.h1, p: inputs.evapP }, { name: '2', h: inputs.h2, p: inputs.evapP }, { name: '3', h: inputs.h3, p: inputs.condP }, { name: '4', h: inputs.h4, p: inputs.condP }]
  const x = (h: number) => 70 + (h - view.minX) / (view.maxX - view.minX) * 730
  const y = (p: number) => 400 - (Math.log10(p) - view.minY) / (view.maxY - view.minY) * 330
  const path = [...points, points[0]].map((point, index) => `${index ? 'L' : 'M'}${x(point.h)},${y(point.p)}`).join(' ')
  const rows = points.map(point => ({ point: point.name, enthalpy_kJ_kg: point.h, pressure_bar_abs: point.p, source: 'user_data' }))
  return (
    <section className="card chart-card"><h2>Cycle pression-enthalpie saisi</h2><p>Les quatre points viennent de vos données utilisateur. Aucune isoligne de fluide n’est inventée.</p>
      <div className="button-row print-hidden"><button className="button secondary compact" onClick={() => setView(previous => zoomView(previous, 0.8))}>Zoom +</button><button className="button secondary compact" onClick={() => setView(previous => zoomView(previous, 1.25))}>Zoom −</button></div>
      <svg ref={svg} className="chart" viewBox="0 0 850 470" role="img" aria-label="Diagramme pression enthalpie du cycle saisi">
        <ChartStyle /><rect width="850" height="470" fill="var(--card)" />
        {[inputs.evapP, inputs.condP].map(pressure => <g key={pressure}><line x1="70" y1={y(pressure)} x2="800" y2={y(pressure)} stroke="var(--border)" /><text x="65" y={y(pressure) + 4} textAnchor="end" fontSize="12" fill="var(--text)">{pressure} bar abs</text></g>)}
        {points.map(point => <g key={point.name}><line x1={x(point.h)} y1="70" x2={x(point.h)} y2="400" stroke="var(--border)" /><text x={x(point.h)} y="425" textAnchor="middle" fontSize="12" fill="var(--text)">{point.h} kJ/kg</text></g>)}
        <path d={path} fill="none" stroke="var(--primary)" strokeWidth="3" />
        {points.map(point => <g key={point.name}><circle cx={x(point.h)} cy={y(point.p)} r="7" fill="var(--accent)" /><text x={x(point.h) + 10} y={y(point.p) - 10} fontSize="14" fill="var(--text)">{point.name}</text></g>)}
        <text x="400" y="455" textAnchor="middle" fontSize="14" fill="var(--text)">Enthalpie (kJ/kg)</text><text x="18" y="240" textAnchor="middle" fontSize="14" fill="var(--text)" transform="rotate(-90 18 240)">Pression absolue, échelle logarithmique (bar)</text>
      </svg>
      <p className="muted">Isolignes : non tracées, car aucune table de propriétés validée n’est fournie dans ce mode.</p>
      <ChartActions svg={svg} name="diagramme-pression-enthalpie" rows={rows} />
    </section>
  )
}

export const PidChart = ({ inputs }: { inputs: Record<string, number> }) => {
  const svg = useRef<SVGSVGElement>(null)
  const { samples } = simulatePid(inputs)
  const maxTime = samples[samples.length - 1]?.time ?? 1
  const values = samples.flatMap(sample => [sample.measurement, sample.setpoint])
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)
  const x = (time: number) => 70 + time / maxTime * 730
  const y = (value: number) => 400 - (value - minValue) / Math.max(1e-9, maxValue - minValue) * 330
  const path = (key: 'measurement' | 'setpoint') => samples.map((sample, index) => `${index ? 'L' : 'M'}${x(sample.time)},${y(sample[key])}`).join(' ')
  const rows = samples.map(sample => ({ time_s: sample.time, measurement: sample.measurement, setpoint: sample.setpoint, command_percent: sample.command }))
  return (
    <section className="card chart-card"><h2>Réponse temporelle PID</h2><svg ref={svg} className="chart" viewBox="0 0 850 470" role="img" aria-label="Simulation de la mesure, de la consigne et de la commande PID"><ChartStyle /><rect width="850" height="470" fill="var(--card)" /><line x1="70" y1="400" x2="800" y2="400" stroke="var(--text)" /><line x1="70" y1="70" x2="70" y2="400" stroke="var(--text)" /><path d={path('setpoint')} fill="none" stroke="var(--muted)" strokeWidth="2" strokeDasharray="6 4" /><path d={path('measurement')} fill="none" stroke="var(--primary)" strokeWidth="3" /><text x="400" y="455" textAnchor="middle" fontSize="14" fill="var(--text)">Temps (s)</text><text x="90" y="95" fontSize="14" fill="var(--primary)">Mesure</text><text x="190" y="95" fontSize="14" fill="var(--muted)">Consigne</text></svg><ChartActions svg={svg} name="simulation-pid" rows={rows} /></section>
  )
}

export const NetworkChart = ({ inputs, fan = false }: { inputs: Record<string, number>; fan?: boolean }) => {
  const svg = useRef<SVGSVGElement>(null)
  const ratio = fan ? inputs.speedRatio : 1
  const baseFlow = inputs.flow
  const baseHead = fan ? inputs.pressure : inputs.head
  const points = Array.from({ length: 41 }, (_, index) => {
    const flowRatio = 0.25 + index / 40 * 1.5
    const network = baseHead * flowRatio ** 2
    const equipment = Math.max(0, fan ? baseHead * ratio ** 2 * (1 - 0.35 * (flowRatio / ratio - 1)) : baseHead * (1.25 - 0.25 * flowRatio))
    return { flow: baseFlow * flowRatio, network, equipment }
  })
  const maxFlow = Math.max(...points.map(point => point.flow)) * 1.05
  const maxHead = Math.max(...points.flatMap(point => [point.network, point.equipment])) * 1.1
  const x = (flow: number) => 70 + flow / maxFlow * 730
  const y = (head: number) => 400 - head / maxHead * 330
  const path = (key: 'network' | 'equipment') => points.map((point, index) => `${index ? 'L' : 'M'}${x(point.flow)},${y(point[key])}`).join(' ')
  const rows = points.map(point => ({ flow: point.flow, network: point.network, equipment: point.equipment, unit: fan ? 'Pa' : 'm' }))
  return (
    <section className="card chart-card"><h2>{fan ? 'Lois du ventilateur et réseau pédagogique' : 'Point de fonctionnement hydraulique pédagogique'}</h2><p>La courbe équipement est une illustration simplifiée, pas une courbe fabricant. Le point saisi reste à confronter à la documentation réelle.</p><svg ref={svg} className="chart" viewBox="0 0 850 470" role="img" aria-label="Courbes réseau et équipement"><ChartStyle /><rect width="850" height="470" fill="var(--card)" /><path d={path('network')} fill="none" stroke="var(--accent)" strokeWidth="3" /><path d={path('equipment')} fill="none" stroke="var(--primary)" strokeWidth="3" /><circle cx={x(baseFlow)} cy={y(baseHead)} r="7" fill="var(--text)" /><text x="90" y="95" fontSize="14" fill="var(--accent)">Réseau simplifié</text><text x="230" y="95" fontSize="14" fill="var(--primary)">Équipement illustratif</text><text x="400" y="455" textAnchor="middle" fontSize="14" fill="var(--text)">Débit (m³/h)</text><text x="18" y="240" textAnchor="middle" fontSize="14" fill="var(--text)" transform="rotate(-90 18 240)">{fan ? 'Pression (Pa)' : 'HMT (m)'}</text></svg><ChartActions svg={svg} name={fan ? 'courbe-ventilateur' : 'courbe-hydraulique'} rows={rows} /></section>
  )
}

export const PlanningChart = ({ inputs }: { inputs: Record<string, number> }) => {
  const svg = useRef<SVGSVGElement>(null)
  const rows = [{ indicator: 'Charge (h)', planned: inputs.plannedHours, actual: inputs.actualHours }, { indicator: 'Avancement (%)', planned: inputs.plannedProgress, actual: inputs.actualProgress }, { indicator: 'Coût (€)', planned: inputs.plannedCost, actual: inputs.actualCost }]
  return (
    <section className="card chart-card"><h2>Planifié et réel</h2><svg ref={svg} className="chart" viewBox="0 0 850 360" role="img" aria-label="Comparaison des charges, avancements et coûts planifiés et réels"><ChartStyle /><rect width="850" height="360" fill="var(--card)" />{rows.map((row, index) => { const maximum = Math.max(row.planned, row.actual, 1); const y = 70 + index * 90; return <g key={row.indicator}><text x="30" y={y + 20} fontSize="14" fill="var(--text)">{row.indicator}</text><ChartStyle /><rect x="220" y={y} width={500 * row.planned / maximum} height="22" fill="var(--primary)" /><ChartStyle /><rect x="220" y={y + 30} width={500 * row.actual / maximum} height="22" fill="var(--accent)" /><text x="735" y={y + 16} fontSize="12" fill="var(--text)">P {formatNumber(row.planned)}</text><text x="735" y={y + 46} fontSize="12" fill="var(--text)">R {formatNumber(row.actual)}</text></g> })}</svg><ChartActions svg={svg} name="suivi-affaire" rows={rows.map(row => ({ ...row }))} /></section>
  )
}
