import { useState } from 'react'
import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { getCase, getCalculator, getQuestions, manifest, modules } from '../data'
import { Card, InternalLinks, PageHeader, SourceReferences, StatusBadge } from '../components/UI'
import { Quiz } from './Quiz'

export const ModulesPage = () => {
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState('')
  const [status, setStatus] = useState('')
  const domains = [...new Set(modules.map(module => module.domain))].sort()
  const filtered = modules.filter(module => (!query || `${module.id} ${module.title_fr} ${module.sections.map(section => section.title).join(' ')}`.toLowerCase().includes(query.toLowerCase())) && (!domain || module.domain === domain) && (!status || module.status === status))
  return (
    <>
      <PageHeader eyebrow="23 parcours" title="Modules d’études d’exécution" description="Des leçons structurées, des exemples synthétiques, des exercices corrigés et des liens vers les outils de calcul." />
      <Card className="filters">
        <label>Rechercher<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Titre, notion, identifiant…" /></label>
        <label>Domaine<select value={domain} onChange={event => setDomain(event.target.value)}><option value="">Tous</option>{domains.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Niveau<select value={status} onChange={event => setStatus(event.target.value)}><option value="">Tous</option><option value="approfondi">Approfondi</option><option value="essentiel">Essentiel</option></select></label>
        <span>{filtered.length} module(s)</span>
      </Card>
      <div className="card-grid">{filtered.map(module => <Link className="module-card" to={`/modules/${module.id}`} key={module.id}><div className="module-card-top"><span className="module-id">{module.id}</span><StatusBadge status={module.status} /></div><strong>{module.title_fr}</strong><span>{module.domain} · {module.duration_minutes} min · {module.sections.length} séquences</span><small>{module.objectives[0]}</small></Link>)}</div>
    </>
  )
}

export const ModuleDetail = ({ id }: { id: string }) => {
  const module = modules.find(item => item.id === id)
  const { state } = useAppState()
  if (!module) return <Card title="Module introuvable"><Link to="/modules">Retour aux modules</Link></Card>
  const official = manifest.filter(item => module.official_ids.includes(item.official_id))
  const moduleQuestions = getQuestions(module.id)
  const mastered = moduleQuestions.filter(question => ['appliqué', 'maîtrisé'].includes(state.progress[question.id]?.mastery)).length
  return (
    <>
      <nav className="breadcrumbs" aria-label="Fil d’Ariane"><Link to="/modules">Modules</Link><span>{module.id}</span></nav>
      <PageHeader eyebrow={`${module.id} · ${module.domain} · ${module.duration_minutes} min`} title={module.title_fr} description={module.objectives.join(' ')} actions={<StatusBadge status={module.status} />} />
      <div className="detail-layout">
        <div>
          <Card title="Objectifs et prérequis">
            <ul>{module.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
            <p>Progression locale : <strong>{mastered}/{moduleQuestions.length}</strong> questions au niveau appliqué ou maîtrisé.</p>
            {module.prerequisite_ids.length > 0 && <InternalLinks title="Prérequis" ids={module.prerequisite_ids} base="/modules" />}
          </Card>
          {module.sections.map((section, index) => <Card key={section.id} title={`${index + 1}. ${section.title}`} className="lesson-section">
            <p>{section.summary}</p>
            <ul>{section.key_points.map(point => <li key={point}>{point}</li>)}</ul>
            <div className="formula"><strong>Méthode et unités</strong><p>{section.formula}</p></div>
            <p><strong>Décision technique :</strong> {section.decision}</p>
            <ul className="muted">{section.limits.map(limit => <li key={limit}>{limit}</li>)}</ul>
            <SourceReferences ids={section.source_ids} />
          </Card>)}
          <Card title="Exemples synthétiques">
            {module.examples.map(example => <article key={example.id} className="example"><h3>{example.title}</h3><p>{example.statement}</p><p><strong>Correction :</strong> {example.solution}</p><p><strong>Livrable :</strong> {example.expected_deliverable}</p></article>)}
          </Card>
          <Quiz questions={moduleQuestions} title={`Exercices ${module.id}`} />
        </div>
        <aside className="detail-sidebar">
          <Card title="Outils associés"><ul>{module.calculator_ids.map(calculatorId => { const calculator = getCalculator(calculatorId); return calculator ? <li key={calculatorId}><Link to={`/calculateurs/${calculatorId}`}>{calculatorId} · {calculator.title}</Link></li> : null })}</ul></Card>
          <Card title="Études de cas"><ul>{module.case_ids.map(caseId => { const item = getCase(caseId); return item ? <li key={caseId}><Link to={`/cas/${caseId}`}>{caseId} · {item.title}</Link></li> : null })}</ul></Card>
          <Card title="Référentiels couverts"><ul>{official.map(item => <li key={item.official_id}><Link to={`/couverture/${encodeURIComponent(item.official_id)}`}><strong>{item.official_id}</strong> · {item.official_label}</Link><StatusBadge status={item.content_status} /></li>)}</ul></Card>
        </aside>
      </div>
    </>
  )
}
