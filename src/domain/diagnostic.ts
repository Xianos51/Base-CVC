import type { DiagnosticAnswer, ModuleLesson, Question } from './types'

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
