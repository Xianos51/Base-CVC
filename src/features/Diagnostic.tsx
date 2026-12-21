import { useState } from 'react'
import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { getModule, getQuestions, modules } from '../data'
import { PageHeader, Card, WarningList } from '../components/UI'
import { completeDiagnostic, readDiagnosticDraft, writeDiagnosticDraft } from '../app/storage'
import { DIAGNOSTIC_ADVANCED_IDS, DIAGNOSTIC_INITIAL_IDS, DIAGNOSTIC_NOT_STUDIED, DIAGNOSTIC_REMEDIATION_IDS, diagnosticNeedsRemediation, diagnosticRecommendationIds } from '../domain/diagnostic'
import type { DiagnosticAnswer, DiagnosticDraft } from '../domain/types'

type Draft = DiagnosticDraft

const allQuestions = modules.flatMap(module => getQuestions(module.id))
const newDraft = (): Draft => ({ step: 0, questionIds: [...DIAGNOSTIC_INITIAL_IDS], answers: {}, adapted: false })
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
    const value: DiagnosticAnswer = selected === question.options.length ? DIAGNOSTIC_NOT_STUDIED : selected === question.correct_index
    const answers = { ...draft.answers, [question.id]: value }
    let questionIds = draft.questionIds
    let step = draft.step + 1
    let adapted = draft.adapted
    if (!adapted && step === 4) {
      const remediation = diagnosticNeedsRemediation(answers)
      questionIds = remediation ? [...DIAGNOSTIC_REMEDIATION_IDS] : [...DIAGNOSTIC_ADVANCED_IDS]
      step = 0
      adapted = true
    }
    const next = { step, questionIds, answers, adapted }
    if (step >= questionIds.length) {
      const recommended = diagnosticRecommendationIds(answers, allQuestions, modules)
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

  const modulesToStudy = diagnosticRecommendationIds(draft.answers, allQuestions, modules)
  const recommendations = state.recommendedModules.length ? state.recommendedModules : modulesToStudy

  return (
    <>
      <PageHeader eyebrow="Parcours adaptatif" title="Diagnostic de prérequis" description="Huit situations courtes de calcul, d’unités et de lecture de données. Si vous découvrez le contexte, choisissez « Je n’ai pas encore étudié cette notion » : cela oriente le parcours sans compter comme une erreur." />
      {!state.diagnosticCompleted && !finished && question && <Card>
        <div className="quiz-toolbar"><h2>Situation {draft.step + 1} sur {draft.questionIds.length} · bloc {draft.adapted ? '2' : '1'}</h2><span>{question.domain}</span></div>
        <progress value={draft.step} max={draft.questionIds.length} />
        <fieldset className="question-fieldset"><legend>{question.prompt}</legend><div className="question-options">{question.options.map((option, index) => <label key={option} className={`option ${selected === index ? 'selected' : ''}`}><input type="radio" name="diagnostic" checked={selected === index} onChange={() => setSelected(index)} /><span>{option}</span></label>)}<label className={`option ${selected === question.options.length ? 'selected' : ''}`}><input type="radio" name="diagnostic" checked={selected === question.options.length} onChange={() => setSelected(question.options.length)} /><span>Je n’ai pas encore étudié cette notion</span></label></div></fieldset>
        <button className="button primary" disabled={selected === null} onClick={answer}>Valider et continuer</button>
      </Card>}
      {(finished || state.diagnosticCompleted) && <Card title="Votre point de départ recommandé">
        <p>Diagnostic terminé. Les modules ci-dessous ciblent les notions à découvrir ou à revoir, ainsi que leurs prérequis, sans imposer une révision complète.</p>
        {recommendations.length === 0 ? <p>Les prérequis de ce court diagnostic semblent solides. Commencez par les situations EXE de votre choix.</p> : <div className="card-grid">{recommendations.map(id => { const module = getModule(id); return module ? <Link className="module-card" to={`/modules/${id}`} key={id}><strong>{id} · {module.title_fr}</strong><span>{module.domain} · {module.duration_minutes} min</span></Link> : null })}</div>}
        <WarningList items={['Ce diagnostic est pédagogique et non une certification de maîtrise.', '« Pas encore étudié » oriente le parcours sans être compté comme une erreur.', 'Une erreur peut venir de la formulation de la situation. Vérifiez les prérequis avant de conclure.']} />
        <div className="button-row"><Link className="button primary" to="/modules">Choisir un parcours</Link><button className="button secondary" onClick={restart}>Refaire le diagnostic</button></div>
      </Card>}
      <Card title="Fonctionnement de l’adaptation">
        <ul><li>Les quatre premières situations portent sur des prérequis de calcul, d’unités et de lecture de données, sans exiger un module CVC déjà suivi.</li><li>Le second bloc propose des rappels ou une synthèse selon les réponses, y compris pour les notions non étudiées.</li><li>Les 20 XP et le badge ne sont attribués qu’au premier diagnostic terminé. Les réussites expliquées donnent aussi des XP, jamais le temps passé.</li></ul>
      </Card>
    </>
  )
}
