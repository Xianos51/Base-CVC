import { useState } from 'react'
import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { completeCase, csv, downloadFile } from '../app/storage'
import { cases, getCalculator, getCaseQuestions } from '../data'
import { Card, DataTable, PageHeader, StatusBadge, WarningList } from '../components/UI'
import { Quiz } from './Quiz'

export const CasesPage = () => (
  <>
    <PageHeader eyebrow="6 dossiers capitaux" title="Études de cas de bout en bout" description="Des dossiers originaux et synthétiques pour passer de l’analyse du CCTP aux calculs, plans, DPGF, visa, essais et DOE. Toutes les valeurs d’équipement sont fictives et pédagogiques." />
    <WarningList items={['Ne pas ajouter de documents confidentiels, de plans réels, de logos ou de données fabricant copiées sans autorisation.']} title="Confidentialité" />
    <div className="card-grid">{cases.map(item => <Link className="module-card" to={`/cas/${item.id}`} key={item.id}><div className="module-card-top"><span className="module-id">{item.id}</span><StatusBadge status={item.domain} /></div><strong>{item.title}</strong><span>{item.context}</span><small>{item.question_ids.length} questions · {item.calculators.length} outils · exports inclus</small></Link>)}</div>
  </>
)

export const CaseDetail = ({ id }: { id: string }) => {
  const item = cases.find(value => value.id === id)
  const { state, setState } = useAppState()
  const [checked, setChecked] = useState<string[]>([])
  if (!item) return <Card title="Cas introuvable"><Link to="/cas">Retour aux études de cas</Link></Card>
  const questions = getCaseQuestions(item.id)
  const completed = state.completedCases.includes(item.id)
  const exportJson = (name: string, value: unknown) => downloadFile(`${item.id}-${name}.json`, JSON.stringify({ case: { id: item.id, title: item.title, dataStatus: item.data_status }, exportedAt: new Date().toISOString(), content: value }, null, 2), 'application/json')
  const exportCsv = (name: string, rows: Array<Record<string, unknown>>) => downloadFile(`${item.id}-${name}.csv`, csv(rows), 'text/csv')
  return (
    <>
      <nav className="breadcrumbs" aria-label="Fil d’Ariane"><Link to="/cas">Études de cas</Link><span>{item.id}</span></nav>
      <PageHeader eyebrow={`${item.id} · ${item.domain} · données pédagogiques`} title={item.title} description={item.context} actions={completed ? <StatusBadge status="Cas terminé" /> : <button className="button primary" onClick={() => setState(previous => completeCase(previous, item.id))}>Marquer comme terminé</button>} />
      <div className="detail-layout">
        <div>
          <Card title="Contraintes et confidentialité"><ul>{item.constraints.map(constraint => <li key={constraint}>{constraint}</li>)}</ul><WarningList items={[item.confidentiality]} /></Card>
          <Card title="Extrait de CCTP synthétique et original"><ol>{item.cctp.map(clause => <li key={clause}>{clause}</li>)}</ol></Card>
          <Card title="Schéma de principe SVG original"><img className="schematic" src={`${import.meta.env.BASE_URL}${item.schematic_url}`} alt={`Schéma de principe pédagogique de ${item.title}`} /></Card>
          <Card title="Locaux et débits pédagogiques">
            <DataTable headers={['Local', 'Surface m²', 'Chauffage W', 'Froid W', 'Air m³/h', 'Origine']} rows={item.rooms} renderRow={room => [room.name, room.area_m2, room.heating_w, room.cooling_w, room.airflow_m3h, room.origin]} caption="Valeurs synthétiques non normatives" />
          </Card>
          <Card title="Équipements fictifs"><DataTable headers={['Équipement', 'Caractéristique', 'Origine']} rows={item.equipment} renderRow={equipment => [equipment.name, equipment.characteristic, equipment.origin]} /></Card>
          <Card title="Livrables attendus"><ol>{item.deliverables.map(deliverable => <li key={deliverable}>{deliverable}</li>)}</ol></Card>
          <Quiz questions={questions} title={`Dossier capital ${item.id}, 20 situations`} onFinished={(score, total) => { if (score / total >= 0.8) setState(previous => completeCase(previous, item.id)) }} />
          <Card title="Corrections détaillées et variantes acceptables">{item.correction.map(correction => <details key={correction.question_id}><summary>{correction.question_id} · {correction.expected}</summary><p>{correction.explanation}</p><ul>{correction.acceptable_variants.map(variant => <li key={variant}>{variant}</li>)}</ul></details>)}</Card>
        </div>
        <aside className="detail-sidebar">
          <Card title="Outils du dossier"><ul>{item.calculators.map(calculatorId => { const calculator = getCalculator(calculatorId); return calculator ? <li key={calculatorId}><Link to={`/calculateurs/${calculatorId}`}>{calculatorId} · {calculator.title}</Link></li> : null })}</ul></Card>
          <Card title="Grille d’autoévaluation">{item.self_assessment.map(criterion => <label className="checkbox-label" key={criterion}><input type="checkbox" checked={checked.includes(criterion)} onChange={event => setChecked(previous => event.target.checked ? [...previous, criterion] : previous.filter(value => value !== criterion))} />{criterion}</label>)}<progress value={checked.length} max={item.self_assessment.length} /><p>{checked.length}/{item.self_assessment.length} critères cochés.</p></Card>
          <Card title="Exports du dossier">
            <div className="button-row"><button className="button secondary compact" onClick={() => exportJson('note-calcul', item.exports.calculation_note)}>Note JSON</button><button className="button secondary compact" onClick={() => exportCsv('reservations', item.exports.reservations as Array<Record<string, unknown>>)}>Réservations CSV</button><button className="button secondary compact" onClick={() => exportCsv('dpgf', item.exports.dpgf as Array<Record<string, unknown>>)}>DPGF CSV</button><button className="button secondary compact" onClick={() => exportCsv('essais', item.exports.test_report as Array<Record<string, unknown>>)}>Essais CSV</button><button className="button secondary compact" onClick={() => window.print()}>Imprimer</button></div>
          </Card>
        </aside>
      </div>
    </>
  )
}
