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

export const Quiz = ({ questions, title = 'Quiz d’application', examDefault = false, onFinished }: QuizProps) => {
  const { setState } = useAppState()
  const [seed, setSeed] = useState(2026)
  const [exam, setExam] = useState(examDefault)
  const [run, setRun] = useState(0)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [validated, setValidated] = useState(false)
  const [hintCount, setHintCount] = useState(0)
  const [score, setScore] = useState(0)
  const [examAnswers, setExamAnswers] = useState<Array<{ questionId: string; correct: boolean }>>([])
  const [finished, setFinished] = useState(false)
  const ordered = useMemo(() => shuffle(questions, seed + run), [questions, seed, run])
  const question = ordered[index]
  const optionItems = useMemo(() => question ? shuffle(question.options.map((text, optionIndex) => ({ text, correct: optionIndex === question.correct_index })), seed + run + index * 17) : [], [question, seed, run, index])

  if (!question) return <p>Aucune question disponible.</p>

  const validate = () => {
    if (selected === null || validated) return
    const correct = optionItems[selected].correct
    setValidated(true)
    if (correct) setScore(value => value + 1)
    if (exam) setExamAnswers(value => [...value, { questionId: question.id, correct }])
    else setState(previous => recordAnswer(previous, question.id, correct))
  }

  const next = () => {
    if (index + 1 >= ordered.length) {
      if (exam) setState(previous => examAnswers.reduce((state, answer) => recordAnswer(state, answer.questionId, answer.correct), previous))
      setFinished(true)
      onFinished?.(score, ordered.length)
      return
    }
    setIndex(value => value + 1)
    setSelected(null)
    setValidated(false)
    setHintCount(0)
  }

  const restart = () => {
    setRun(value => value + 1)
    setIndex(0)
    setSelected(null)
    setValidated(false)
    setHintCount(0)
    setScore(0)
    setExamAnswers([])
    setFinished(false)
  }

  if (finished) return (
    <section className="card quiz-card">
      <h2>Résultat : {score} / {ordered.length}</h2>
      <p>Les réussites alimentent votre maîtrise locale et la révision espacée. Les erreurs orientent les rappels ciblés.</p>
      <button className="button primary" onClick={restart}>Nouvelle variante avec la même graine</button>
    </section>
  )

  return (
    <section className="card quiz-card" aria-labelledby={`quiz-${question.id}`}>
      <div className="quiz-toolbar">
        <h2 id={`quiz-${question.id}`}>{title}</h2>
        <span>Question {index + 1} / {ordered.length}</span>
      </div>
      <div className="quiz-settings">
        <label>Graine de variante<input type="number" value={seed} onChange={event => { setSeed(Number(event.target.value)); restart() }} disabled={validated} /></label>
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
