export type Origin = 'normative' | 'manufacturer' | 'assumption' | 'educational_default' | 'personal_rule' | 'user_data'
export type CoverageStatus = 'approfondi' | 'essentiel' | 'repere' | 'hors_perimetre'
export type Mastery = 'non évalué' | 'à revoir' | 'acquis' | 'appliqué' | 'maîtrisé'

export interface OfficialEntry {
  id: string
  official_id: string
  official_label: string
  parent_id: string | null
  referential: string
  option: string
  source_id: string
  locator: string
  verification_status: string
}

export interface ManifestEntry {
  official_id: string
  source_id: string
  official_label: string
  title_fr: string
  parent_id: string | null
  domain: string
  options: string[]
  priority: string
  priority_rationale: string
  lesson_ids: string[]
  exercise_ids: string[]
  calculator_ids: string[]
  case_ids: string[]
  source_ids: string[]
  reviewed_at: string
  content_status: CoverageStatus
  prerequisites: string[]
  mastery_level: Mastery
  tags: string[]
  context_note?: string
  entry_conditions?: string
}

export interface Source {
  id: string
  title: string
  issuer: string
  url: string
  source_type: string
  version: string
  publication_date: string | null
  consolidation_date: string | null
  effective_dates: string[]
  accessed_at: string
  reviewed_at: string
  next_review_at: string
  access_status: string
  locator: string
  scope: string
  jurisdiction: string
  credibility: string
  notes: string
  license_or_use_restriction: string
}

export interface LessonSection {
  id: string
  title: string
  summary: string
  key_points: string[]
  formula: string
  decision: string
  limits: string[]
  example: {
    statement: string
    solution: string
  }
  source_ids: string[]
}

export interface ModuleLesson {
  id: string
  module_id: string
  title_fr: string
  status: CoverageStatus
  domain: string
  duration_minutes: number
  introduction: string
  objectives: string[]
  official_ids: string[]
  prerequisite_ids: string[]
  calculator_ids: string[]
  case_ids: string[]
  sections: LessonSection[]
  examples: Array<{ id: string; title: string; statement: string; solution: string; expected_deliverable: string }>
  exercise_ids: string[]
  reviewed_at: string
  version: string
}

export interface Question {
  id: string
  module_id: string
  case_id?: string
  official_ids: string[]
  calculator_ids: string[]
  case_ids: string[]
  domain: string
  difficulty: string
  prompt: string
  options: string[]
  correct_index: number
  hints: string[]
  explanation: string
  common_errors: string[]
  source_ids: string[]
  reviewed_at: string
}

export interface CaseStudy {
  id: string
  title: string
  domain: string
  module_id: string
  context: string
  constraints: string[]
  cctp: string[]
  rooms: Array<{ name: string; area_m2: number; heating_w: number; cooling_w: number; airflow_m3h: number; origin: Origin }>
  equipment: Array<{ name: string; characteristic: string; origin: string }>
  calculators: string[]
  official_ids: string[]
  data_status: Origin
  confidentiality: string
  schematic_url: string
  question_ids: string[]
  deliverables: string[]
  correction: Array<{ question_id: string; expected: string; explanation: string; acceptable_variants: string[] }>
  self_assessment: string[]
  exports: {
    calculation_note: unknown
    reservations: unknown[]
    dpgf: unknown[]
    test_report: unknown[]
  }
  reviewed_at: string
  version: string
}

export interface CalculatorField {
  key: string
  label: string
  unit: string
  default: number
  origin: Origin
  min: number | null
  max: number | null
}

export interface CalculatorOutput {
  key: string
  label: string
  unit: string
  rounding: number
}

export interface CalculatorSpec {
  id: string
  title: string
  module_id: string
  domain: string
  objective: string
  method: string
  source_ids: string[]
  validity: string
  limitations: string[]
  mode: 'standard' | 'user_data'
  formula: string
  fields: CalculatorField[]
  outputs: CalculatorOutput[]
  exercise_ids: string[]
  case_ids: string[]
  validation_anchor: string
  tests: Record<'nominal' | 'limit' | 'error', { inputs: Record<string, number>; expected?: Record<string, number> }>
}

export type CalculationValue = number | string | number[]
export interface CalculationResult {
  values: Record<string, CalculationValue>
  warnings: string[]
}

export interface Scenario {
  id: string
  calculatorId: string
  name: string
  updatedAt: string
  inputs: Record<string, number>
  results: CalculationResult
}

export interface QuestionProgress {
  attempts: number
  successes: number
  lastSuccessAt: string | null
  dueAt: string | null
  intervalDays: number
  ease: number
  mastery: Mastery
}

export type DiagnosticAnswer = boolean | 'not_studied'

export interface DiagnosticDraft {
  step: number
  questionIds: string[]
  answers: Record<string, DiagnosticAnswer>
  selections?: Record<string, number>
  adapted: boolean
}

export interface AppState {
  version: number
  xp: number
  theme: 'light' | 'dark' | 'system'
  diagnosticCompleted: boolean
  recommendedModules: string[]
  scenarios: Scenario[]
  progress: Record<string, QuestionProgress>
  completedCases: string[]
  badges: string[]
  lastVisited: string | null
}
