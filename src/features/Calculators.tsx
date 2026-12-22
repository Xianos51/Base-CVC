import { useState, type FormEvent } from 'react'
import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { csv, downloadFile } from '../app/storage'
import { calculators, getCase, getModule, getSource } from '../data'
import { calculateFromSpec, defaultInputs } from '../domain/calculators'
import { formatNumber } from '../domain/common/math'
import type { CalculationResult, CalculatorSpec, Scenario } from '../domain/types'
import { Card, InternalLinks, OriginBadge, PageHeader, SourceReferences, WarningList } from '../components/UI'
import { NetworkChart, PidChart, PlanningChart, PressureEnthalpyChart, PsychrometricChart } from './Charts'

export const CalculatorsPage = () => {
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState('')
  const [mode, setMode] = useState('')
  const domains = [...new Set(calculators.map(calculator => calculator.domain))].sort()
  const filtered = calculators.filter(calculator => (!query || `${calculator.id} ${calculator.title} ${calculator.objective}`.toLowerCase().includes(query.toLowerCase())) && (!domain || calculator.domain === domain) && (!mode || calculator.mode === mode))
  return (
    <>
      <PageHeader eyebrow="48 outils documentés" title="Calculateurs CVC et outils EXE" description="Chaque outil affiche ses unités, ses origines de données, sa méthode, son domaine de validité, ses limites et ses exports. Les modes utilisateur ne simulent jamais une donnée protégée." />
      <Card className="filters">
        <label>Rechercher<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="CALC-24, pompe, air humide…" /></label>
        <label>Domaine<select value={domain} onChange={event => setDomain(event.target.value)}><option value="">Tous</option>{domains.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Mode<select value={mode} onChange={event => setMode(event.target.value)}><option value="">Tous</option><option value="standard">Calcul standard documenté</option><option value="user_data">Données utilisateur</option></select></label>
        <span>{filtered.length} outil(s)</span>
      </Card>
      <div className="card-grid">{filtered.map(calculator => <Link className="module-card" to={`/calculateurs/${calculator.id}`} key={calculator.id}><div className="module-card-top"><span className="module-id">{calculator.id}</span><span className="badge">{calculator.mode === 'user_data' ? 'Données utilisateur' : 'Calcul documenté'}</span></div><strong>{calculator.title}</strong><span>{calculator.domain} · {calculator.module_id}</span><small>{calculator.objective}</small></Link>)}</div>
    </>
  )
}

export const CalculatorDetail = ({ id }: { id: string }) => {
  const spec = calculators.find(calculator => calculator.id === id)
  if (!spec) return <Card title="Calculateur introuvable"><Link to="/calculateurs">Retour aux calculateurs</Link></Card>
  return <CalculatorForm key={spec.id} spec={spec} />
}

export const CalculatorPanel = ({ id }: { id: string }) => {
  const spec = calculators.find(calculator => calculator.id === id)
  if (!spec) return <WarningList items={[`Calculateur ${id} introuvable`]} />
  return <CalculatorForm key={spec.id} spec={spec} compact />
}

const initialResult = (spec: CalculatorSpec, inputs: Record<string, number>): CalculationResult => calculateFromSpec(spec, inputs)

const CalculatorForm = ({ spec, compact = false }: { spec: CalculatorSpec; compact?: boolean }) => {
  const { state, setState, storageAvailable } = useAppState()
  const [inputs, setInputs] = useState<Record<string, number>>(() => defaultInputs(spec))
  const [appliedInputs, setAppliedInputs] = useState<Record<string, number>>(() => defaultInputs(spec))
  const [result, setResult] = useState<CalculationResult>(() => initialResult(spec, defaultInputs(spec)))
  const [error, setError] = useState('')
  const [scenarioName, setScenarioName] = useState(`${spec.id} · scénario`)
  const module = getModule(spec.module_id)
  const scenarios = state.scenarios.filter(scenario => scenario.calculatorId === spec.id)

  const calculate = (event?: FormEvent) => {
    event?.preventDefault()
    try {
      const nextResult = calculateFromSpec(spec, inputs)
      setAppliedInputs({ ...inputs })
      setResult(nextResult)
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Calcul impossible')
    }
  }

  const reset = () => {
    const defaults = defaultInputs(spec)
    setInputs(defaults)
    setAppliedInputs(defaults)
    setResult(initialResult(spec, defaults))
    setError('')
  }

  const saveScenario = () => {
    const scenario: Scenario = { id: crypto.randomUUID(), calculatorId: spec.id, name: scenarioName.trim() || `${spec.id} · scénario`, updatedAt: new Date().toISOString(), inputs: appliedInputs, results: result }
    setState(previous => ({ ...previous, scenarios: [scenario, ...previous.scenarios.filter(item => item.id !== scenario.id)].slice(0, 50) }))
  }

  const loadScenario = (scenario: Scenario) => {
    setInputs({ ...scenario.inputs })
    setAppliedInputs({ ...scenario.inputs })
    setResult(scenario.results)
    setScenarioName(scenario.name)
    setError('')
  }

  const exportJson = () => {
    downloadFile(`${spec.id}-scenario.json`, JSON.stringify({ tool: { id: spec.id, title: spec.title, version: '1.0.0' }, exportedAt: new Date().toISOString(), method: spec.method, sources: spec.source_ids.map(id => getSource(id)).filter(Boolean), validity: spec.validity, limitations: spec.limitations, inputs: spec.fields.map(field => ({ ...field, value: appliedInputs[field.key] })), results: spec.outputs.map(output => ({ ...output, value: result.values[output.key] })), warnings: result.warnings }, null, 2), 'application/json')
  }

  const exportCsv = () => {
    const rows = [
      ...spec.fields.map(field => ({ type: 'entrée', key: field.key, label: field.label, value: appliedInputs[field.key], unit: field.unit, origin: field.origin })),
      ...spec.outputs.map(output => ({ type: 'résultat', key: output.key, label: output.label, value: result.values[output.key], unit: output.unit, origin: 'calculé' }))
    ]
    downloadFile(`${spec.id}-note-calcul.csv`, csv(rows), 'text/csv')
  }

  return (
    <>
      {!compact && <><nav className="breadcrumbs" aria-label="Fil d’Ariane"><Link to="/calculateurs">Calculateurs</Link><span>{spec.id}</span></nav>
      <PageHeader eyebrow={`${spec.id} · ${spec.domain} · ${module?.title_fr ?? spec.module_id}`} title={spec.title} description={spec.objective} actions={<span className="badge">{spec.mode === 'user_data' ? 'Mode données utilisateur' : 'Mode documenté'}</span>} /></>}
      <div className={compact ? 'embedded-calculator' : 'detail-layout calculator-layout'}>
        <div>
          <Card title={compact ? `${spec.id} · À vous de calculer` : 'Entrées et hypothèses'}>
            {compact && <p>{spec.objective} Modifiez les valeurs, calculez, puis comparez avec l’exemple de la leçon.</p>}
            <form onSubmit={calculate} className="calculator-form">
              <div className="form-grid">{spec.fields.map(field => <label key={field.key} className="field-label"><span>{field.label} <small>({field.unit})</small></span><input type="number" step="any" required value={inputs[field.key]} min={field.min ?? undefined} max={field.max ?? undefined} onChange={event => setInputs(previous => ({ ...previous, [field.key]: event.target.valueAsNumber }))} /><OriginBadge origin={field.origin} /></label>)}</div>
              {error && <WarningList items={[error]} title="Entrée ou calcul invalide" />}
              <div className="button-row print-hidden"><button className="button primary" type="submit">Calculer et vérifier</button><button className="button secondary" type="button" onClick={reset}>Réinitialiser</button><button className="button secondary" type="button" onClick={() => window.print()}>Imprimer</button></div>
            </form>
          </Card>
          <Card title={compact ? 'Résultat à comparer avec votre raisonnement' : 'Résultats de la dernière validation'} className="results-card">
            <div className="table-scroll"><table><thead><tr><th scope="col">Grandeur</th><th scope="col">Valeur</th><th scope="col">Unité</th></tr></thead><tbody>{spec.outputs.map(output => <tr key={output.key}><th scope="row">{output.label}</th><td className="result-value">{formatNumber(result.values[output.key], output.rounding)}</td><td>{output.unit}</td></tr>)}</tbody></table></div>
            <WarningList items={result.warnings} />
          </Card>
          {spec.id === 'CALC-29' && <PsychrometricChart key={JSON.stringify(appliedInputs)} inputs={appliedInputs} />}
          {spec.id === 'CALC-36' && <PressureEnthalpyChart key={JSON.stringify(appliedInputs)} inputs={appliedInputs} />}
          {spec.id === 'CALC-43' && <PidChart key={JSON.stringify(appliedInputs)} inputs={appliedInputs} />}
          {spec.id === 'CALC-13' && <NetworkChart key={JSON.stringify(appliedInputs)} inputs={appliedInputs} />}
          {spec.id === 'CALC-21' && <NetworkChart key={JSON.stringify(appliedInputs)} inputs={appliedInputs} fan />}
          {spec.id === 'CALC-48' && <PlanningChart key={JSON.stringify(appliedInputs)} inputs={appliedInputs} />}
          {!compact && <Card title="Sauvegarde locale et exports">
            <div className="save-row print-hidden"><label>Nom du scénario<input value={scenarioName} onChange={event => setScenarioName(event.target.value)} maxLength={100} /></label><button className="button primary" onClick={saveScenario} disabled={!storageAvailable}>Sauvegarder</button></div>
            <div className="button-row print-hidden"><button className="button secondary" onClick={exportJson}>Exporter JSON</button><button className="button secondary" onClick={exportCsv}>Exporter CSV</button></div>
            {scenarios.length > 0 && <ul className="scenario-list">{scenarios.map(scenario => <li key={scenario.id}><button className="link-button" onClick={() => loadScenario(scenario)}>{scenario.name}</button><span>{new Date(scenario.updatedAt).toLocaleString('fr-FR')}</span><button className="button danger compact" onClick={() => setState(previous => ({ ...previous, scenarios: previous.scenarios.filter(item => item.id !== scenario.id) }))}>Supprimer</button></li>)}</ul>}
            {!storageAvailable && <WarningList items={['Le stockage local est indisponible. Vous pouvez toujours calculer et exporter les fichiers.']} />}
          </Card>}
        </div>
        {!compact && <aside className="detail-sidebar">
          <Card title="Méthode et références"><p>{spec.method}</p><div className="formula"><strong>Formule et variables</strong><p>{spec.formula}</p></div><SourceReferences ids={spec.source_ids} /></Card>
          <Card title="Domaine de validité et limites"><p>{spec.validity}</p><WarningList items={spec.limitations} title="Vérifications complémentaires" /></Card>
          <Card title="Pour aller plus loin"><InternalLinks title="Exercices" ids={spec.exercise_ids} base="/exercices" /><InternalLinks title="Études de cas" ids={spec.case_ids} base="/cas" /><p><Link to={`/validation/${spec.id}`}>Dossier de validation numérique {spec.id}</Link></p>{getCase(spec.case_ids[0]) && <p>Cas associé : {getCase(spec.case_ids[0])?.title}</p>}</Card>
        </aside>}
      </div>
    </>
  )
}

export const ValidationPage = ({ id }: { id: string }) => {
  const spec = calculators.find(calculator => calculator.id === id)
  if (!spec) return <Card title="Validation introuvable"><Link to="/calculateurs">Retour</Link></Card>
  return (
    <>
      <PageHeader eyebrow="Dossier de validation numérique" title={spec.title} description={`${spec.id} · méthode, vecteurs, tolérances et limites.`} actions={<Link className="button primary" to={`/calculateurs/${spec.id}`}>Ouvrir le calculateur</Link>} />
      <div className="detail-layout"><div><Card title="Méthode et domaine"><p>{spec.method}</p><p>{spec.formula}</p><p>{spec.validity}</p><SourceReferences ids={spec.source_ids} /></Card><Card title="Vecteurs de référence"><p>Les cas nominal, limite et erreur sont exécutés dans la suite Vitest. Les valeurs attendues indépendantes sont consignées lorsqu’une source externe est disponible. Pour les vecteurs génériques, l’écart maximal accepté est max(1e-6, 1e-5 × valeur attendue). Les vecteurs PSU, PsychroLib et les invariants ont des tolérances propres consignées dans tests/.</p>{(['nominal', 'limit', 'error'] as const).map(kind => <details key={kind}><summary>Vecteur {kind}</summary><pre>{JSON.stringify(spec.tests[kind], null, 2)}</pre></details>)}</Card></div><aside><Card title="Limites"><WarningList items={spec.limitations} /></Card><Card title="Liens"><InternalLinks title="Exercices" ids={spec.exercise_ids} base="/exercices" /><InternalLinks title="Cas" ids={spec.case_ids} base="/cas" /></Card></aside></div>
    </>
  )
}
