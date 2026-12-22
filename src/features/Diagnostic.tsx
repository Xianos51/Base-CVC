import { useState } from 'react'
import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { getModule, getQuestions, modules } from '../data'
import { PageHeader, Card, WarningList } from '../components/UI'
import { completeDiagnostic, readDiagnosticDraft, writeDiagnosticDraft } from '../app/storage'
import { DIAGNOSTIC_ADVANCED_IDS, DIAGNOSTIC_INITIAL_IDS, DIAGNOSTIC_NOT_STUDIED, DIAGNOSTIC_REMEDIATION_IDS, diagnosticNeedsRemediation, summarizeDiagnostic } from '../domain/diagnostic'
import type { DiagnosticAnswer, DiagnosticDraft, Question } from '../domain/types'

type Draft = DiagnosticDraft

const allQuestions = modules.flatMap(module => getQuestions(module.id))
const newDraft = (): Draft => ({ step: 0, questionIds: [...DIAGNOSTIC_INITIAL_IDS], answers: {}, selections: {}, adapted: false })
const loadDraft = (): Draft => {
  const value = readDiagnosticDraft()
  if (!value || !value.questionIds.every(id => allQuestions.some(question => question.id === id))) return newDraft()
  return value
}

const answerLabel = (draft: Draft, question: Question, answer: DiagnosticAnswer): string => {
  if (answer === DIAGNOSTIC_NOT_STUDIED) return 'Je n’ai pas encore étudié cette notion'
  const selection = draft.selections?.[question.id]
  if (selection !== undefined) return question.options[selection] ?? 'Réponse enregistrée'
  return answer ? 'Bonne réponse, ancien enregistrement' : 'Réponse incorrecte, ancien enregistrement'
}

export const Diagnostic = () => {
  const { state, setState } = useAppState()
  const [draft, setDraft] = useState<Draft>(loadDraft)
  const [selected, setSelected] = useState<number | null>(null)
  const question = allQuestions.find(item => item.id === draft.questionIds[draft.step])
  const finished = draft.step >= draft.questionIds.length
  const summary = summarizeDiagnostic(draft, allQuestions, modules)
  const recommendations = summary.recommendedPath.length ? summary.recommendedPath : state.recommendedModules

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
    const next: Draft = { step, questionIds, answers, selections: { ...draft.selections, [question.id]: selected }, adapted }
    if (step >= questionIds.length) {
      const result = summarizeDiagnostic(next, allQuestions, modules)
      setState(previous => completeDiagnostic(previous, result.recommendedPath))
    }
    persist(next)
    setSelected(null)
  }

  const restart = () => {
    writeDiagnosticDraft(null)
    setDraft(newDraft())
    setState(previous => ({ ...previous, diagnosticCompleted: false, recommendedModules: [] }))
    setSelected(null)
  }

  return (
    <>
      <PageHeader eyebrow="Parcours adaptatif" title="Diagnostic de prérequis" description="Huit situations courtes de calcul, d’unités et de lecture de données. À la fin, vous obtenez votre niveau, la correction de chaque réponse et un parcours de révision personnalisé." />
      {!state.diagnosticCompleted && !finished && question && <Card>
        <div className="quiz-toolbar"><h2>Situation {draft.step + 1} sur {draft.questionIds.length} · bloc {draft.adapted ? '2' : '1'}</h2><span>{question.domain}</span></div>
        <progress value={draft.step} max={draft.questionIds.length} />
        <fieldset className="question-fieldset"><legend>{question.prompt}</legend><div className="question-options">{question.options.map((option, index) => <label key={option} className={`option ${selected === index ? 'selected' : ''}`}><input type="radio" name="diagnostic" checked={selected === index} onChange={() => setSelected(index)} /><span>{option}</span></label>)}<label className={`option ${selected === question.options.length ? 'selected' : ''}`}><input type="radio" name="diagnostic" checked={selected === question.options.length} onChange={() => setSelected(question.options.length)} /><span>Je n’ai pas encore étudié cette notion</span></label></div></fieldset>
        <p className="muted">Si vous découvrez le contexte, choisissez « Je n’ai pas encore étudié cette notion » : cela oriente le parcours sans compter comme une erreur.</p>
        <button className="button primary" disabled={selected === null} onClick={answer}>Valider et continuer</button>
      </Card>}
      {(finished || state.diagnosticCompleted) && <>
        <Card title="Votre point de départ recommandé">
          {summary.total === 0 ? <p>Ce diagnostic a été terminé avant l’ajout des corrections détaillées. Refaites-le pour obtenir votre niveau et le détail des réponses.</p> : <>
            <div className="diagnostic-level"><h3>Votre niveau : {summary.level}</h3><p className="stat-value">{summary.correct} / {summary.total}</p><p><strong>{summary.correct}</strong> bonne(s) réponse(s) · <strong>{summary.incorrect}</strong> erreur(s) · <strong>{summary.notStudied}</strong> notion(s) pas encore étudiée(s)</p><p>{summary.levelDetail}</p></div>
            <h3>Votre niveau par domaine</h3>
            <div className="table-scroll"><table><thead><tr><th scope="col">Domaine</th><th scope="col">Niveau</th><th scope="col">Réussites</th><th scope="col">Erreurs</th><th scope="col">Non étudié</th></tr></thead><tbody>{summary.domains.map(domain => <tr key={domain.domain}><th scope="row">{domain.domain}</th><td>{domain.status}</td><td>{domain.correct}/{domain.total}</td><td>{domain.incorrect}</td><td>{domain.notStudied}</td></tr>)}</tbody></table></div>
            <h3>Votre parcours conseillé</h3>
            <p className="muted">Les étapes priorisent les notions à découvrir ou revoir et leurs prérequis. Si tout est acquis, le premier module non étudié dont les prérequis sont validés est proposé.</p>
            {recommendations.length === 0 ? <p>Les acquis de ce diagnostic sont solides. Choisissez un module pour confirmer votre niveau avec ses exercices.</p> : <ol className="path-list">{recommendations.map((id, index) => { const module = getModule(id); return module ? <li key={id}><Link to={`/modules/${id}`}><span><strong>Étape {index + 1} · {id} · {module.title_fr}</strong><small>Lire la leçon, faire l’exemple avec le calculateur, puis passer le quiz.</small></span></Link></li> : null })}</ol>}
            <div className="button-row">{recommendations[0] && <Link className="button primary" to={`/modules/${recommendations[0]}`}>Commencer par {recommendations[0]}</Link>}<Link className="button secondary" to="/modules">Voir tous les modules</Link><button className="button secondary" onClick={restart}>Refaire le diagnostic</button></div>
          </>}
          <WarningList items={['Ce diagnostic indique un point de départ pédagogique, pas une certification de maîtrise.', '« Pas encore étudié » oriente le parcours sans être compté comme une erreur.']} />
        </Card>
        {summary.total > 0 && <Card title="Correction détaillée de vos réponses">
          <p>Ouvrez chaque situation pour comparer votre réponse à la correction et revoir la notion associée.</p>
          {Object.entries(draft.answers).map(([id, answer], index) => {
            const item = allQuestions.find(question => question.id === id)
            if (!item) return null
            const status = answer === true ? 'Réussi' : answer === false ? 'À revoir' : 'Pas encore étudié'
            return <details key={id} className="correction-item"><summary>{index + 1}. {item.domain} · {status}</summary><h4>{item.prompt}</h4><p><strong>Votre réponse :</strong> {answerLabel(draft, item, answer)}</p><p><strong>Bonne réponse :</strong> {item.options[item.correct_index]}</p><p><strong>Explication :</strong> {item.explanation}</p><Link to={`/modules/${item.module_id}`}>Revoir {item.module_id} · {getModule(item.module_id)?.title_fr}</Link></details>
          })}
        </Card>}
      </>}
      <Card title="Fonctionnement de l’adaptation">
        <ul><li>Les quatre premières situations portent sur des prérequis de calcul, d’unités et de lecture de données, sans exiger un module CVC déjà suivi.</li><li>Le second bloc propose des rappels ou une synthèse selon les réponses, y compris pour les notions non étudiées.</li><li>Les 20 XP et le badge ne sont attribués qu’au premier diagnostic terminé. Les réussites expliquées donnent aussi des XP, jamais le temps passé.</li></ul>
      </Card>
    </>
  )
}
