import { useMemo, useState } from 'react'
import { Link } from '../app/router'
import { csv, downloadFile } from '../app/storage'
import { inventory, manifest } from '../data'
import { Card, DataTable, PageHeader, SourceReferences, StatusBadge, WarningList } from '../components/UI'

export const CoveragePage = ({ selectedId }: { selectedId?: string }) => {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [referential, setReferential] = useState('')
  const selected = manifest.find(item => item.official_id === selectedId)
  const referentials = [...new Set(inventory.entries.map(entry => entry.referential))].sort()
  const filtered = useMemo(() => manifest.filter(item => {
    const entry = inventory.entries.find(value => value.id === item.official_id)
    return (!query || `${item.official_id} ${item.official_label} ${item.title_fr} ${item.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())) && (!status || item.content_status === status) && (!referential || entry?.referential === referential)
  }), [query, status, referential])
  const counts = manifest.reduce<Record<string, number>>((result, item) => ({ ...result, [item.content_status]: (result[item.content_status] ?? 0) + 1 }), {})
  const exportManifest = () => downloadFile('matrice-couverture-cvc.csv', csv(manifest.map(item => ({ official_id: item.official_id, label: item.official_label, status: item.content_status, domain: item.domain, options: item.options.join(' | '), lessons: item.lesson_ids.join(' | '), exercises: item.exercise_ids.join(' | '), calculators: item.calculator_ids.join(' | '), cases: item.case_ids.join(' | '), sources: item.source_ids.join(' | '), reviewed_at: item.reviewed_at }))), 'text/csv')
  return (
    <>
      <PageHeader eyebrow="Matrice calculée et validée" title="Couverture des référentiels" description="Chaque entrée officielle ou interne possède exactement un statut et des liens vérifiés par npm run validate:content. Hors périmètre ne signifie jamais supprimé." actions={<button className="button secondary" onClick={exportManifest}>Exporter la matrice CSV</button>} />
      {selected && <Card title={`${selected.official_id} · ${selected.official_label}`} className="selected-entry"><StatusBadge status={selected.content_status} /><p>{selected.priority_rationale}</p><p><strong>Domaine :</strong> {selected.domain} · <strong>Revue :</strong> {selected.reviewed_at}</p>{selected.context_note && <WarningList items={[selected.context_note, selected.entry_conditions ?? '']} />}<SourceReferences ids={selected.source_ids} /><div className="button-row">{selected.lesson_ids.map(id => <Link key={id} className="button secondary compact" to={`/modules/${id}`}>Leçon {id}</Link>)}{selected.calculator_ids.slice(0, 3).map(id => <Link key={id} className="button secondary compact" to={`/calculateurs/${id}`}>{id}</Link>)}</div></Card>}
      <div className="stats-grid">{Object.entries(counts).map(([key, value]) => <Card key={key}><strong className="stat-value">{value}</strong><StatusBadge status={key} /></Card>)}<Card><strong className="stat-value">{manifest.length}</strong><span>entrées avec statut et liens validés</span></Card></div>
      <Card className="filters">
        <label>Rechercher<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="S8.A, thermique, RNCP…" /></label>
        <label>Statut<select value={status} onChange={event => setStatus(event.target.value)}><option value="">Tous</option>{['approfondi', 'essentiel', 'repere', 'hors_perimetre'].map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Référentiel<select value={referential} onChange={event => setReferential(event.target.value)}><option value="">Tous</option>{referentials.map(item => <option key={item}>{item}</option>)}</select></label>
        <span>{filtered.length} entrée(s)</span>
      </Card>
      <Card title="Inventaire et manifeste">
        <DataTable headers={['Identifiant', 'Libellé officiel', 'Référentiel', 'Statut', 'Contenus liés', 'Revue']} rows={filtered} renderRow={item => {
          const entry = inventory.entries.find(value => value.id === item.official_id)
          return [<Link to={`/couverture/${encodeURIComponent(item.official_id)}`}>{item.official_id}</Link>, item.official_label, entry?.referential ?? '', <StatusBadge status={item.content_status} />, <span>{item.lesson_ids.length} leçon(s), {item.exercise_ids.length} exercice(s), {item.calculator_ids.length} outil(s), {item.case_ids.length} cas</span>, item.reviewed_at]
        }} caption={`${filtered.length} entrées affichées. Rapport généré : docs/COVERAGE.md`} />
      </Card>
      <WarningList items={['A6 et S10.4 ne sont pas inventés. A8 et S10.7 sont inclus car présents dans le PDF consolidé.', 'Calendrier FED non confirmé : arrêté indexé 2028, liste éduscol décembre 2026 2029. Consulter docs/REGULATORY_REVIEW.md.']} title="Points documentaires ouverts" />
    </>
  )
}
