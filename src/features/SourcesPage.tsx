import { useMemo, useState } from 'react'
import { Link } from '../app/router'
import { inventory, regulatoryValues, sources } from '../data'
import { Card, PageHeader, StatusBadge, WarningList } from '../components/UI'

export const SourcesPage = ({ selectedId }: { selectedId?: string }) => {
  const [query, setQuery] = useState('')
  const [access, setAccess] = useState('')
  const accessStatuses = [...new Set(sources.map(source => source.access_status))].sort()
  const filtered = useMemo(() => sources.filter(source => (!query || `${source.id} ${source.title} ${source.issuer} ${source.scope}`.toLowerCase().includes(query.toLowerCase())) && (!access || source.access_status === access)), [query, access])
  return (
    <>
      <PageHeader eyebrow={`${sources.length} sources enregistrées`} title="Sources, versions et revue réglementaire" description="Les valeurs normatives sont distinguées des hypothèses et des données utilisateur. Les accès bloqués et les lectures partielles sont consignés au lieu d’être contournés." />
      <WarningList items={[`Calendrier FED : ${inventory.calendar_status}. L’extrait indexé de l’arrêté du 9 novembre 2026 indique 2028, la liste éduscol de décembre 2026 affiche 2029. La page intégrale de l’arrêté n’a pas pu être lue.`]} title="Conflit documentaire ouvert" />
      {selectedId && <Card title="Source sélectionnée"><SourceDetail id={selectedId} /></Card>}
      <Card className="filters"><label>Rechercher<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="RNCP, DTU, ASHRAE, RE2020…" /></label><label>Accès<select value={access} onChange={event => setAccess(event.target.value)}><option value="">Tous</option>{accessStatuses.map(item => <option key={item}>{item}</option>)}</select></label><span>{filtered.length} source(s)</span></Card>
      <div className="source-grid">{filtered.map(source => <Card key={source.id} className={selectedId === source.id ? 'selected-entry' : ''}><div className="module-card-top"><Link to={`/sources/${source.id}`} className="module-id">{source.id}</Link><StatusBadge status={source.access_status} /></div><h2>{source.title}</h2><p><strong>{source.issuer}</strong></p><p>{source.scope}</p><dl className="metadata-list"><div><dt>Version</dt><dd>{source.version}</dd></div><div><dt>Consultation</dt><dd>{source.accessed_at}</dd></div><div><dt>Prochaine revue</dt><dd>{source.next_review_at}</dd></div><div><dt>Localisateur</dt><dd>{source.locator}</dd></div></dl>{source.notes && <p className="muted">{source.notes}</p>}{source.url.startsWith('http') ? <a href={source.url} target="_blank" rel="noreferrer">Ouvrir la source officielle</a> : <code>{source.url}</code>}</Card>)}</div>
      <Card title="Licences et notices tierces"><p>Les bibliothèques distribuées conservent leurs notices de copyright et de licence. Les documents normatifs et supports de cours sont cités sans reproduction intégrale.</p><p><a href={`${import.meta.env.BASE_URL}THIRD_PARTY_NOTICES.txt`} target="_blank" rel="noreferrer">Consulter les notices tierces distribuées avec l’application</a></p></Card>
      <Card title="Valeurs réglementaires effectivement enregistrées">
        {regulatoryValues.map(value => <article key={value.id} className="example"><h3>{value.id}</h3><p>{value.value}</p><p><strong>Origine :</strong> {value.origin} · <strong>Source :</strong> <Link to={`/sources/${value.source_id}`}>{value.source_id}</Link> · <strong>Effet :</strong> {value.effective_date}</p><p>{value.locator}</p><p><strong>Périmètre :</strong> {value.scope} · <strong>Revue :</strong> {value.reviewed_at}</p></article>)}
      </Card>
    </>
  )
}

const SourceDetail = ({ id }: { id: string }) => {
  const source = sources.find(item => item.id === id)
  if (!source) return <p>Source inconnue.</p>
  return <div><p>{source.title}</p><p>{source.license_or_use_restriction}</p><p>{source.notes}</p></div>
}
