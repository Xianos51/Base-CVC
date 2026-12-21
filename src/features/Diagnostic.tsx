import { useState } from 'react'
import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { getModule, getQuestions, modules } from '../data'
import { PageHeader, Card, WarningList } from '../components/UI'
import { completeDiagnostic, readDiagnosticDraft, writeDiagnosticDraft } from '../app/storage'
import type { DiagnosticDraft } from '../domain/types'

type Draft = DiagnosticDraft

const initialIds = ['M00-Q01', 'M02-Q01', 'M03-Q01', 'M06-Q01']
const allQuestions = modules.flatMap(module => getQuestions(module.id))
const newDraft = (): Draft => ({ step: 0, questionIds: initialIds, answers: {}, adapted: false })
const loadDraft = (): Draft => {
  const value = readDiagnosticDraft()
  if (!value || !value.questionIds.every(id => allQuestions.some(question => question.id === id))) return newDraft()
  return value
}

export const Diagnostic = () => {
  const { state, setState } = useAppState()
  const [draft, setDraft] = useState<Draft>(loadDraft)
  const [selected, setSelected] = useState<number | null>(null)
  const question = allQuestions.find(item => item.id === draft.questionIds[draft.step])
  const finished = draft.step >= draft.questionIds.length

  const persist = (next: Draft): boolean => {
    setDraft(next)
    return writeDiagnosticDraft(next)
  }

  const answer = () => {
    if (!question || selected === null) return
    const correct = selected === question.correct_index
    const answers = { ...draft.answers, [question.id]: correct }
    let questionIds = draft.questionIds
    let step = draft.step + 1
    let adapted = draft.adapted
    if (!adapted && step === 4) {
      const remediation = Object.values(answers).filter(value => !value).length >= 2
      questionIds = remediation ? ['M00-Q02', 'M02-Q02', 'M03-Q02', 'M06-Q02'] : ['M16-Q08', 'M18-Q08', 'M01-Q08', 'M22-Q08']
      step = 0
      adapted = true
    }
    const next = { step, questionIds, answers, adapted }
    if (step >= questionIds.length) {
      const wrongModules = Object.entries(answers).filter(([, value]) => !value).map(([id]) => allQuestions.find(item => item.id === id)?.module_id).filter((id): id is string => Boolean(id))
      const recommended = [...new Set([...wrongModules, ...wrongModules.flatMap(id => getModule(id)?.prerequisite_ids ?? [])])]
      setState(previous => completeDiagnostic(previous, recommended))
      writeDiagnosticDraft(null)
      setDraft(next)
    } else persist(next)
    setSelected(null)
  }

  const restart = () => {
    writeDiagnosticDraft(null)
    setDraft(newDraft())
    setState(previous => ({ ...previous, diagnosticCompleted: false, recommendedModules: [] }))
    setSelected(null)
  }

  const wrongModules = [...new Set(Object.entries(draft.answers).filter(([, correct]) => !correct).map(([id]) => allQuestions.find(item => item.id === id)?.module_id).filter((id): id is string => Boolean(id)))]
  const recommendations = state.recommendedModules.length ? state.recommendedModules : wrongModules

  return (
    <>
      <PageHeader eyebrow="Parcours adaptatif" title="Diagnostic court et ciblé" description="Huit situations. Les rappels de base ne s’ouvrent que si une lacune ou un prérequis de calcul le justifie. Votre brouillon reste sur cet appareil." />
      {!state.diagnosticCompleted && !finished && question && <Card>
        <div className="quiz-toolbar"><h2>Situation {draft.step + 1} sur {draft.questionIds.length} · bloc {draft.adapted ? '2' : '1'}</h2><span>{question.domain}</span></div>
        <progress value={draft.step} max={draft.questionIds.length} />
        <fieldset className="question-fieldset"><legend>{question.prompt}</legend><div className="question-options">{question.options.map((option, index) => <label key={option} className={`option ${selected === index ? 'selected' : ''}`}><input type="radio" name="diagnostic" checked={selected === index} onChange={() => setSelected(index)} /><span>{option}</span></label>)}</div></fieldset>
        <button className="button primary" disabled={selected === null} onClick={answer}>Valider et continuer</button>
      </Card>}
      {(finished || state.diagnosticCompleted) && <Card title="Votre point de départ recommandé">
        <p>Diagnostic terminé. Les modules ci-dessous ciblent les lacunes et leurs prérequis, sans imposer une révision complète.</p>
        {recommendations.length === 0 ? <p>Aucune lacune bloquante détectée dans ce court diagnostic. Commencez par les situations EXE de votre choix.</p> : <div className="card-grid">{recommendations.map(id => { const module = getModule(id); return module ? <Link className="module-card" to={`/modules/${id}`} key={id}><strong>{id} · {module.title_fr}</strong><span>{module.domain} · {module.duration_minutes} min</span></Link> : null })}</div>}
        <WarningList items={['Ce diagnostic est pédagogique et non une certification de maîtrise.', 'Une erreur peut venir de la formulation de la situation. Vérifiez les prérequis avant de conclure.']} />
        <div className="button-row"><Link className="button primary" to="/modules">Choisir un parcours</Link><button className="button secondary" onClick={restart}>Refaire le diagnostic</button></div>
      </Card>}
      <Card title="Fonctionnement de l’adaptation">
        <ul><li>Les quatre premières situations couvrent socle, thermique, hydraulique et air humide.</li><li>Le second bloc de quatre situations propose des rappels ou des cas de synthèse selon les réponses.</li><li>Les 20 XP et le badge ne sont attribués qu’au premier diagnostic terminé. Les réussites expliquées donnent aussi des XP, jamais le temps passé.</li></ul>
      </Card>
    </>
  )
}
