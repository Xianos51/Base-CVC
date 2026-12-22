import { useState } from 'react'
import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { getCase, getCalculator, getQuestions, manifest, modules } from '../data'
import { Card, InternalLinks, PageHeader, SourceReferences, StatusBadge } from '../components/UI'
import type { ModuleLesson } from '../domain/types'
import { Quiz } from './Quiz'
import { CalculatorPanel } from './Calculators'

export const ModulesPage = () => {
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState('')
  const [status, setStatus] = useState('')
  const domains = [...new Set(modules.map(module => module.domain))].sort()
  const filtered = modules.filter(module => (!query || `${module.id} ${module.title_fr} ${module.sections.map(section => section.title).join(' ')}`.toLowerCase().includes(query.toLowerCase())) && (!domain || module.domain === domain) && (!status || module.status === status))
  return (
    <>
      <PageHeader eyebrow="23 parcours" title="Apprendre, pratiquer, vérifier" description="Dans chaque module : une explication courte, un exemple résolu, un calculateur à manipuler et un quiz avec correction. Les références BTS FED sont reliées aux notions, sans remplacer la leçon." actions={<Link className="button secondary" to="/diagnostic">Voir mon niveau</Link>} />
      <Card title="Comment travailler">
        <ol className="learning-steps"><li><strong>1. Comprendre</strong><span>Lisez une notion et son exemple résolu.</span></li><li><strong>2. Pratiquer</strong><span>Refaites le calcul avec l’outil intégré, puis ouvrez la correction.</span></li><li><strong>3. Vérifier</strong><span>Répondez au quiz et consultez votre score et le détail des erreurs.</span></li></ol>
      </Card>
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

type ModuleTab = 'lecon' | 'pratique' | 'quiz'

export const ModuleDetail = ({ id }: { id: string }) => {
  const module = modules.find(item => item.id === id)
  if (!module) return <Card title="Module introuvable"><Link to="/modules">Retour aux modules</Link></Card>
  return <ModuleDetailContent key={module.id} module={module} />
}

const ModuleDetailContent = ({ module }: { module: ModuleLesson }) => {
  const { state } = useAppState()
  const [tab, setTab] = useState<ModuleTab>('lecon')
  const official = manifest.filter(item => module.official_ids.includes(item.official_id))
  const moduleQuestions = getQuestions(module.id)
  const mastered = moduleQuestions.filter(question => ['appliqué', 'maîtrisé'].includes(state.progress[question.id]?.mastery)).length
  const tabs: Array<{ id: ModuleTab; label: string }> = [{ id: 'lecon', label: '1. Comprendre' }, { id: 'pratique', label: '2. Pratiquer' }, { id: 'quiz', label: '3. Vérifier mon niveau' }]
  const chartIds = new Set(['CALC-13', 'CALC-21', 'CALC-29', 'CALC-36', 'CALC-43', 'CALC-48'])
  const practiceCalculatorIds = [...new Set([...module.calculator_ids.slice(0, 1), ...module.calculator_ids.filter(id => chartIds.has(id))])]
  return (
    <>
      <nav className="breadcrumbs" aria-label="Fil d’Ariane"><Link to="/modules">Modules</Link><span>{module.id}</span></nav>
      <PageHeader eyebrow={`${module.id} · ${module.domain} · ${module.duration_minutes} min`} title={module.title_fr} description={module.introduction} actions={<StatusBadge status={module.status} />} />
      <Card className="module-tabs" title="Votre parcours dans ce module">
        <div className="button-row" aria-label="Étapes du module">{tabs.map(item => <button key={item.id} className={`button ${tab === item.id ? 'primary' : 'secondary'}`} aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>{item.label}</button>)}</div>
        <p className="muted">Progression locale : <strong>{mastered}/{moduleQuestions.length}</strong> questions au niveau appliqué ou maîtrisé. Vous pouvez revenir à tout moment à la leçon.</p>
      </Card>
      <div className="detail-layout">
        <div>
          {tab === 'lecon' && <>
            <Card title="Ce que vous saurez faire"><ul>{module.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul></Card>
            {module.sections.map((section, index) => <details key={section.id} className="card lesson-section" open={index === 0}>
              <summary><strong>{index + 1}. {section.title}</strong></summary>
              <div className="lesson-content">
                <p>{section.summary}</p>
                <ul>{section.key_points.map(point => <li key={point}>{point}</li>)}</ul>
                <div className="formula"><strong>Méthode et unités</strong><p>{section.formula}</p></div>
                <div className="worked-example"><h3>Exemple résolu</h3><p>{section.example.statement}</p><details><summary>Voir la correction</summary><p>{section.example.solution}</p></details></div>
                <p><strong>Contrôle à effectuer :</strong> {section.decision}</p>
                <ul className="muted">{section.limits.map(limit => <li key={limit}>{limit}</li>)}</ul>
                <SourceReferences ids={section.source_ids} />
              </div>
            </details>)}
            <div className="button-row"><button className="button primary" onClick={() => setTab('pratique')}>Passer à l’exemple et au calculateur</button></div>
          </>}
          {tab === 'pratique' && <>
            <Card title="À vous de jouer avant de voir la correction">
              {module.examples.map((example, index) => <article key={example.id} className="example"><h3>Exercice {index + 1} · {example.title}</h3><p>{example.statement}</p><ol><li>Notez les données et leurs unités.</li><li>Écrivez la formule et estimez le résultat.</li><li>Utilisez le calculateur ci-dessous, puis ouvrez la correction.</li></ol><details><summary>Voir la correction après votre essai</summary><p><strong>Correction :</strong> {example.solution}</p><p><strong>Contrôle attendu :</strong> {example.expected_deliverable}</p></details></article>)}
            </Card>
            {practiceCalculatorIds.map(calculatorId => <CalculatorPanel key={calculatorId} id={calculatorId} />)}
            <Card title="Aller plus loin avec un dossier"><p>Utilisez les mêmes méthodes dans une étude de cas complète.</p>{module.case_ids.map(caseId => { const item = getCase(caseId); return item ? <p key={caseId}><Link className="button secondary" to={`/cas/${caseId}`}>{caseId} · {item.title}</Link></p> : null })}</Card>
            <div className="button-row"><button className="button primary" onClick={() => setTab('quiz')}>Passer au quiz de vérification</button></div>
          </>}
          {tab === 'quiz' && <>
            <Card title="Vérifier ce que vous avez compris"><p>Les corrections sont expliquées après chaque réponse hors mode examen. À la fin, vous verrez votre niveau, le détail des erreurs et pourrez rejouer uniquement les questions ratées.</p></Card>
            <Quiz questions={moduleQuestions} title={`Quiz ${module.id} · ${module.title_fr}`} />
          </>}
        </div>
        <aside className="detail-sidebar">
          <Card title="Prérequis">{module.prerequisite_ids.length > 0 ? <InternalLinks title="À revoir si nécessaire" ids={module.prerequisite_ids} base="/modules" /> : <p>Aucun module prérequis. Commencez par la première séquence.</p>}</Card>
          <Card title="Outils associés"><ul>{module.calculator_ids.map(calculatorId => { const calculator = getCalculator(calculatorId); return calculator ? <li key={calculatorId}><Link to={`/calculateurs/${calculatorId}`}>{calculatorId} · {calculator.title}</Link></li> : null })}</ul></Card>
          <Card title="Études de cas"><ul>{module.case_ids.map(caseId => { const item = getCase(caseId); return item ? <li key={caseId}><Link to={`/cas/${caseId}`}>{caseId} · {item.title}</Link></li> : null })}</ul></Card>
          <Card title="Référentiels couverts"><details><summary>Afficher les {official.length} références BTS et métier</summary><ul>{official.map(item => <li key={item.official_id}><Link to={`/couverture/${encodeURIComponent(item.official_id)}`}><strong>{item.official_id}</strong> · {item.official_label}</Link><StatusBadge status={item.content_status} /></li>)}</ul></details></Card>
        </aside>
      </div>
    </>
  )
}
