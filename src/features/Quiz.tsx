import { useMemo, useState } from 'react'
import { useAppState } from '../app/state-context'
import { recordAnswer } from '../app/storage'
import { shuffle } from '../domain/common/math'
import type { Question } from '../domain/types'
import { WarningList } from '../components/UI'

interface QuizProps {
  questions: Question[]
  title?: string
  examDefault?: boolean
  onFinished?: (score: number, total: number) => void
}

interface QuizAnswer {
  questionId: string
  selectedText: string
  correct: boolean
}

export const Quiz = ({ questions, title = 'Quiz d’application', examDefault = false, onFinished }: QuizProps) => {
  const { setState } = useAppState()
  const [seed, setSeed] = useState(2026)
  const [exam, setExam] = useState(examDefault)
  const [run, setRun] = useState(0)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [validated, setValidated] = useState(false)
  const [hintCount, setHintCount] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswer[]>([])
  const [retryIds, setRetryIds] = useState<string[] | null>(null)
  const [finished, setFinished] = useState(false)
  const available = useMemo(() => retryIds ? questions.filter(question => retryIds.includes(question.id)) : questions, [questions, retryIds])
  const ordered = useMemo(() => shuffle(available, seed + run), [available, seed, run])
  const question = ordered[index]
  const optionItems = useMemo(() => question ? shuffle(question.options.map((text, optionIndex) => ({ text, correct: optionIndex === question.correct_index })), seed + run + index * 17) : [], [question, seed, run, index])

  if (!question) return <p>Aucune question disponible.</p>

  const validate = () => {
    if (selected === null || validated) return
    const option = optionItems[selected]
    setAnswers(value => [...value, { questionId: question.id, selectedText: option.text, correct: option.correct }])
    setValidated(true)
    if (!exam) setState(previous => recordAnswer(previous, question.id, option.correct))
  }

  const next = () => {
    if (index + 1 >= ordered.length) {
      if (exam) setState(previous => answers.reduce((state, answer) => recordAnswer(state, answer.questionId, answer.correct), previous))
      setFinished(true)
      onFinished?.(answers.filter(answer => answer.correct).length, ordered.length)
      return
    }
    setIndex(value => value + 1)
    setSelected(null)
    setValidated(false)
    setHintCount(0)
  }

  const restart = (wrongOnly: boolean) => {
    setRetryIds(wrongOnly ? answers.filter(answer => !answer.correct).map(answer => answer.questionId) : null)
    setRun(value => value + 1)
    setIndex(0)
    setSelected(null)
    setValidated(false)
    setHintCount(0)
    setAnswers([])
    setFinished(false)
  }

  if (finished) {
    const score = answers.filter(answer => answer.correct).length
    const wrong = ordered.length - score
    const ratio = ordered.length > 0 ? score / ordered.length : 0
    const level = ratio >= 0.8 ? 'Acquis' : ratio >= 0.5 ? 'En construction' : 'À revoir'
    return (
      <section className="card quiz-card">
        <h2>Résultat : {score} / {ordered.length}</h2>
        <p><strong>Niveau de ce quiz : {level}</strong></p>
        <p>{wrong === 0 ? 'Toutes les réponses sont justes. Ouvrez les corrections pour consolider les méthodes, puis passez à un autre module.' : 'Ouvrez le détail ci-dessous pour comprendre chaque erreur, puis rejouez uniquement les questions ratées.'}</p>
        <div className="quiz-review">{ordered.map((item, answerIndex) => {
          const answer = answers.find(value => value.questionId === item.id)
          return <details key={item.id} className="correction-item"><summary>Question {answerIndex + 1} · {answer?.correct ? 'Réussie' : 'À revoir'}</summary><h3>{item.prompt}</h3><p><strong>Votre réponse :</strong> {answer?.selectedText ?? 'Non répondue'}</p><p><strong>Bonne réponse :</strong> {item.options[item.correct_index]}</p><p><strong>Explication :</strong> {item.explanation}</p></details>
        })}</div>
        <div className="button-row">{wrong > 0 && <button className="button primary" onClick={() => restart(true)}>Rejouer les {wrong} question(s) ratée(s)</button>}<button className="button secondary" onClick={() => restart(false)}>Nouvelle variante avec la même graine</button></div>
      </section>
    )
  }

  return (
    <section className="card quiz-card" aria-labelledby={`quiz-${question.id}`}>
      <div className="quiz-toolbar">
        <h2 id={`quiz-${question.id}`}>{title}{retryIds ? ' · reprise des erreurs' : ''}</h2>
        <span>Question {index + 1} / {ordered.length}</span>
      </div>
      <div className="quiz-settings">
        <label>Graine de variante<input type="number" value={seed} onChange={event => { setSeed(Number(event.target.value)); restart(false) }} disabled={validated} /></label>
        <label className="checkbox-label"><input type="checkbox" checked={exam} onChange={event => setExam(event.target.checked)} disabled={validated || index > 0} /> Mode examen, sans indices ni correction intermédiaire</label>
      </div>
      <progress value={index} max={ordered.length} aria-label="Progression du quiz" />
      <fieldset className="question-fieldset" disabled={validated}>
        <legend>{question.prompt}</legend>
        <div className="question-options">
          {optionItems.map((option, optionIndex) => (
            <label key={option.text} className={`option ${selected === optionIndex ? 'selected' : ''} ${validated && !exam && option.correct ? 'correct' : ''} ${validated && !exam && selected === optionIndex && !option.correct ? 'incorrect' : ''}`}>
              <input type="radio" name={question.id} checked={selected === optionIndex} onChange={() => setSelected(optionIndex)} />
              <span>{option.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {!exam && hintCount > 0 && <div className="hints"><strong>Indices</strong><ul>{question.hints.slice(0, hintCount).map(hint => <li key={hint}>{hint}</li>)}</ul></div>}
      {validated && !exam && <div className={`correction ${optionItems[selected ?? 0].correct ? 'success' : 'error'}`}>
        <h3>{optionItems[selected ?? 0].correct ? 'Réussite expliquée' : 'Correction expliquée'}</h3>
        <p>{question.explanation}</p>
        <WarningList items={question.common_errors} title="Erreurs fréquentes et interprétation" />
      </div>}
      <div className="button-row">
        {!validated ? <button className="button primary" onClick={validate} disabled={selected === null}>Valider ma réponse</button> : <button className="button primary" onClick={next}>{index + 1 === ordered.length ? 'Voir le résultat' : 'Question suivante'}</button>}
        {!exam && !validated && hintCount < question.hints.length && <button className="button secondary" onClick={() => setHintCount(value => value + 1)}>Indice {hintCount + 1}</button>}
      </div>
    </section>
  )
}
