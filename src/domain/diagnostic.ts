import type { DiagnosticAnswer, DiagnosticDraft, ModuleLesson, Question } from './types'

export const DIAGNOSTIC_NOT_STUDIED = 'not_studied'
export const DIAGNOSTIC_INITIAL_IDS: readonly string[] = ['M00-Q01', 'M02-Q01', 'M03-Q01', 'M06-Q01']
export const DIAGNOSTIC_REMEDIATION_IDS: readonly string[] = ['M00-Q02', 'M02-Q02', 'M03-Q02', 'M06-Q02']
export const DIAGNOSTIC_ADVANCED_IDS: readonly string[] = ['M16-Q08', 'M18-Q08', 'M01-Q08', 'M22-Q08']
export const DIAGNOSTIC_BLOCKS: readonly (readonly string[])[] = [DIAGNOSTIC_INITIAL_IDS, DIAGNOSTIC_REMEDIATION_IDS, DIAGNOSTIC_ADVANCED_IDS]
export const DIAGNOSTIC_QUESTION_IDS: readonly string[] = DIAGNOSTIC_BLOCKS.flat()

export const diagnosticNeedsRemediation = (answers: Record<string, DiagnosticAnswer>): boolean => Object.values(answers).filter(answer => answer !== true).length >= 2

export const diagnosticRecommendationIds = (answers: Record<string, DiagnosticAnswer>, questions: Question[], modules: ModuleLesson[]): string[] => {
  const moduleIds = [...new Set(Object.entries(answers).filter(([, answer]) => answer !== true).map(([id]) => questions.find(question => question.id === id)?.module_id).filter((id): id is string => Boolean(id)))]
  const prerequisites = moduleIds.flatMap(id => modules.find(module => module.id === id)?.prerequisite_ids ?? [])
  return [...new Set([...moduleIds, ...prerequisites])]
}

export interface DiagnosticDomainSummary {
  domain: string
  moduleIds: string[]
  correct: number
  incorrect: number
  notStudied: number
  total: number
  status: 'Acquis' | 'En construction' | 'À revoir' | 'À découvrir'
}

export interface DiagnosticSummary {
  correct: number
  incorrect: number
  notStudied: number
  total: number
  level: string
  levelDetail: string
  domains: DiagnosticDomainSummary[]
  recommendedPath: string[]
}

export const summarizeDiagnostic = (draft: DiagnosticDraft, questions: Question[], modules: ModuleLesson[]): DiagnosticSummary => {
  const entries = Object.entries(draft.answers).flatMap(([id, answer]) => {
    const question = questions.find(item => item.id === id)
    return question ? [{ question, answer }] : []
  })
  const total = entries.length
  const correct = entries.filter(entry => entry.answer === true).length
  const incorrect = entries.filter(entry => entry.answer === false).length
  const notStudied = entries.filter(entry => entry.answer === DIAGNOSTIC_NOT_STUDIED).length
  const domains: DiagnosticDomainSummary[] = [...new Set(entries.map(entry => entry.question.domain))].map(domain => {
    const selected = entries.filter(entry => entry.question.domain === domain)
    const domainCorrect = selected.filter(entry => entry.answer === true).length
    const domainIncorrect = selected.filter(entry => entry.answer === false).length
    const domainNotStudied = selected.filter(entry => entry.answer === DIAGNOSTIC_NOT_STUDIED).length
    const status: DiagnosticDomainSummary['status'] = domainCorrect === selected.length ? 'Acquis' : domainCorrect === 0 && domainIncorrect === 0 ? 'À découvrir' : domainCorrect === 0 ? 'À revoir' : 'En construction'
    return {
      domain,
      moduleIds: [...new Set(selected.map(entry => entry.question.module_id))],
      correct: domainCorrect,
      incorrect: domainIncorrect,
      notStudied: domainNotStudied,
      total: selected.length,
      status
    }
  })
  const level = total === 0 ? 'Résultat indisponible' : correct === total && notStudied === 0 ? 'Bases solides' : correct >= 6 && notStudied <= 1 ? 'Bases en construction' : correct >= 4 ? 'Fondamentaux à consolider' : 'Parcours débutant recommandé'
  const levelDetail = total === 0 ? 'Refaire le diagnostic pour obtenir une correction détaillée.' : correct === total && notStudied === 0 ? 'Les situations de ce diagnostic sont réussies. Passez aux exercices des modules pour confirmer ces acquis.' : 'Le parcours ci-dessous reprend les notions non acquises ou pas encore étudiées. Une notion non étudiée ne compte pas comme une erreur.'
  const answeredModuleIds = new Set(entries.map(entry => entry.question.module_id))
  const acquiredModuleIds = new Set(domains.filter(domain => domain.status === 'Acquis').flatMap(domain => domain.moduleIds))
  const recommended = new Set(diagnosticRecommendationIds(draft.answers, questions, modules))
  let recommendedPath = modules.filter(module => recommended.has(module.id)).map(module => module.id)
  if (total > 0 && correct === total && notStudied === 0) {
    const next = modules.find(module => !answeredModuleIds.has(module.id) && module.prerequisite_ids.every(id => acquiredModuleIds.has(id)))
    recommendedPath = next ? [next.id] : []
  } else if ((level === 'Parcours débutant recommandé' || level === 'Fondamentaux à consolider') && !recommendedPath.includes('M00')) recommendedPath = ['M00', ...recommendedPath]
  return { correct, incorrect, notStudied, total, level, levelDetail, domains, recommendedPath: recommendedPath.slice(0, 4) }
}
