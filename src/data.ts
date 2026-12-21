import inventoryJson from '../content/official-inventory.json'
import manifestJson from '../content/manifest.json'
import sourcesJson from '../content/sources.json'
import calculatorsJson from '../content/calculators.json'
import metaJson from '../content/meta.json'
import flashcardsJson from '../content/flashcards.json'
import regulatoryValuesJson from '../content/regulatory-values.json'
import type { CaseStudy, CalculatorSpec, ManifestEntry, ModuleLesson, OfficialEntry, Question, Source } from './domain/types'

const moduleGlobs = import.meta.glob('../content/modules/*.json', { eager: true, import: 'default' }) as Record<string, ModuleLesson>
const questionGlobs = import.meta.glob('../content/questions/*.json', { eager: true, import: 'default' }) as Record<string, Question[] | Array<{ id: string; module_id: string; case_id: string | null; file: string }>>
const caseGlobs = import.meta.glob('../content/cases/*.json', { eager: true, import: 'default' }) as Record<string, CaseStudy>

export const inventory = inventoryJson as { metadata: Record<string, unknown>; entries: OfficialEntry[]; schedules: unknown[]; correspondences: unknown[]; calendar_status: string }
export const manifest = manifestJson as ManifestEntry[]
export const sources = sourcesJson as Source[]
export const calculators = calculatorsJson as unknown as CalculatorSpec[]
export const contentMeta = metaJson
export const flashcards = flashcardsJson as Array<{ id: string; module_id: string; front: string; back: string; tags: string[]; reviewed_at: string }>
export const regulatoryValues = regulatoryValuesJson as Array<{ id: string; value: string; origin: string; source_id: string; locator: string; effective_date: string; scope: string; reviewed_at: string }>
export const modules = Object.values(moduleGlobs).sort((a, b) => a.id.localeCompare(b.id))
export const cases = Object.values(caseGlobs).sort((a, b) => a.id.localeCompare(b.id))
export const questions = Object.entries(questionGlobs).flatMap(([file, value]) => file.endsWith('/index.json') ? [] : value as Question[])

export const getModule = (id: string) => modules.find(module => module.id === id)
export const getCalculator = (id: string) => calculators.find(calculator => calculator.id === id)
export const getCase = (id: string) => cases.find(item => item.id === id)
export const getSource = (id: string) => sources.find(source => source.id === id)
export const getQuestions = (moduleId: string) => questions.filter(question => question.module_id === moduleId && !question.case_id)
export const getCaseQuestions = (caseId: string) => questions.filter(question => question.case_id === caseId)

export const originLabels = {
  normative: 'Valeur normative sourcée',
  manufacturer: 'Donnée fabricant sourcée',
  assumption: 'Hypothèse modifiable',
  educational_default: 'Valeur pédagogique non normative',
  personal_rule: 'Règle personnelle à valider',
  user_data: 'Donnée utilisateur requise'
} as const
