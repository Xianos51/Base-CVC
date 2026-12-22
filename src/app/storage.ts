import type { AppState, DiagnosticDraft, QuestionProgress, Scenario } from '../domain/types'
import { DIAGNOSTIC_BLOCKS, DIAGNOSTIC_INITIAL_IDS } from '../domain/diagnostic'

export const STORAGE_KEY = 'cvc-execution-academy-state'
export const DIAGNOSTIC_DRAFT_KEY = 'cvc-execution-academy-diagnostic-draft'
export const STORAGE_VERSION = 1
export const MAX_INTERVAL_DAYS = 3650
export const DIAGNOSTIC_BADGE = 'Diagnostic initial terminé'

export const initialState = (): AppState => ({
  version: STORAGE_VERSION,
  xp: 0,
  theme: 'system',
  diagnosticCompleted: false,
  recommendedModules: [],
  scenarios: [],
  progress: {},
  completedCases: [],
  badges: [],
  lastVisited: null
})

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

const validDate = (value: unknown): value is string | null => {
  if (value === null) return true
  if (typeof value !== 'string') return false
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) return false
  return Number.isFinite(Date.parse(value))
}
const validRoute = (value: unknown): value is string | null => value === null || (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && value.length <= 1000 && !value.includes('#'))
const validCalculationValue = (value: unknown): boolean => (typeof value === 'number' && Number.isFinite(value)) || typeof value === 'string' || (Array.isArray(value) && value.length > 0 && value.every(item => typeof item === 'number' && Number.isFinite(item)))
const validResult = (value: unknown): boolean => isRecord(value) && isRecord(value.values) && Object.values(value.values).every(validCalculationValue) && Array.isArray(value.warnings) && value.warnings.every(warning => typeof warning === 'string')
const validScenario = (value: unknown): value is Scenario => {
  if (!isRecord(value)) return false
  return typeof value.id === 'string' && value.id.length > 0 && value.id.length <= 100 && typeof value.calculatorId === 'string' && typeof value.name === 'string' && value.name.length > 0 && value.name.length <= 100 && validDate(value.updatedAt) && value.updatedAt !== null && isRecord(value.inputs) && Object.values(value.inputs).every(input => typeof input === 'number' && Number.isFinite(input)) && validResult(value.results)
}
const validProgress = (value: unknown): boolean => {
  if (!isRecord(value)) return false
  return Number.isInteger(value.attempts) && Number(value.attempts) >= 0 && Number.isInteger(value.successes) && Number(value.successes) >= 0 && Number(value.successes) <= Number(value.attempts) && validDate(value.lastSuccessAt) && validDate(value.dueAt) && typeof value.intervalDays === 'number' && Number.isFinite(value.intervalDays) && value.intervalDays >= 0 && value.intervalDays <= MAX_INTERVAL_DAYS && typeof value.ease === 'number' && Number.isFinite(value.ease) && value.ease >= 1.3 && value.ease <= 3.5 && ['non évalué', 'à revoir', 'acquis', 'appliqué', 'maîtrisé'].includes(String(value.mastery))
}

const validDiagnosticDraft = (value: unknown): value is DiagnosticDraft => {
  if (!isRecord(value) || !Array.isArray(value.questionIds) || value.questionIds.length === 0 || value.questionIds.length > 8) return false
  if (!value.questionIds.every(id => typeof id === 'string') || new Set(value.questionIds).size !== value.questionIds.length) return false
  const questionIds = value.questionIds as string[]
  const currentBlock = DIAGNOSTIC_BLOCKS.find(block => questionIds.every(id => block.includes(id)))
  if (!currentBlock || !Number.isInteger(value.step) || Number(value.step) < 0 || Number(value.step) > questionIds.length || typeof value.adapted !== 'boolean') return false
  if ((value.adapted && currentBlock === DIAGNOSTIC_INITIAL_IDS) || (!value.adapted && currentBlock !== DIAGNOSTIC_INITIAL_IDS)) return false
  if (!isRecord(value.answers) || Object.keys(value.answers).length > 8) return false
  const allowedAnswerIds = value.adapted ? [...DIAGNOSTIC_INITIAL_IDS, ...questionIds] : DIAGNOSTIC_INITIAL_IDS
  const validSelections = value.selections === undefined || (isRecord(value.selections) && Object.entries(value.selections).every(([id, selection]) => allowedAnswerIds.includes(id) && Number.isInteger(selection) && Number(selection) >= 0 && Number(selection) <= 4))
  return validSelections && Object.entries(value.answers).every(([id, answer]) => allowedAnswerIds.includes(id) && (typeof answer === 'boolean' || answer === 'not_studied'))
}

export const parseDiagnosticDraft = (value: unknown): DiagnosticDraft | null => {
  if (value === null) return null
  assertImport(validDiagnosticDraft(value), 'Brouillon de diagnostic invalide')
  return { step: Number(value.step), questionIds: [...value.questionIds], answers: { ...value.answers }, ...(value.selections ? { selections: { ...value.selections } } : {}), adapted: value.adapted }
}

export const readDiagnosticDraft = (): DiagnosticDraft | null => {
  try {
    const raw = localStorage.getItem(DIAGNOSTIC_DRAFT_KEY)
    return raw ? parseDiagnosticDraft(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export const writeDiagnosticDraft = (draft: DiagnosticDraft | null): boolean => {
  try {
    if (draft) localStorage.setItem(DIAGNOSTIC_DRAFT_KEY, JSON.stringify(draft))
    else localStorage.removeItem(DIAGNOSTIC_DRAFT_KEY)
    return true
  } catch {
    return false
  }
}

export const parseState = (text: string): AppState => {
  assertImport(text.length <= 2_000_000, 'Le fichier dépasse la limite de 2 Mo')
  const parsed: unknown = JSON.parse(text)
  assertImport(isRecord(parsed), 'La racine du fichier doit être un objet')
  assertImport(parsed.version === STORAGE_VERSION, `Version de sauvegarde non prise en charge : ${String(parsed.version)}`)
  assertImport(typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) && parsed.xp >= 0, 'XP invalides')
  assertImport(['light', 'dark', 'system'].includes(String(parsed.theme)), 'Thème invalide')
  assertImport(typeof parsed.diagnosticCompleted === 'boolean', 'Diagnostic invalide')
  assertImport(validRoute(parsed.lastVisited), 'Dernière visite invalide')
  assertImport(Array.isArray(parsed.scenarios) && parsed.scenarios.length <= 50 && parsed.scenarios.every(validScenario), 'Scénarios invalides')
  assertImport(Array.isArray(parsed.recommendedModules) && parsed.recommendedModules.every(id => typeof id === 'string'), 'Recommandations invalides')
  assertImport(Array.isArray(parsed.completedCases) && parsed.completedCases.length <= 6 && parsed.completedCases.every(id => typeof id === 'string'), 'Cas terminés invalides')
  assertImport(Array.isArray(parsed.badges) && parsed.badges.every(id => typeof id === 'string'), 'Badges invalides')
  assertImport(isRecord(parsed.progress) && Object.values(parsed.progress).every(validProgress), 'Progression invalide')
  const state = parsed as unknown as AppState
  return {
    version: STORAGE_VERSION,
    xp: state.xp,
    theme: state.theme,
    diagnosticCompleted: state.diagnosticCompleted,
    lastVisited: state.lastVisited,
    scenarios: state.scenarios,
    recommendedModules: state.recommendedModules,
    completedCases: state.completedCases,
    badges: state.badges,
    progress: state.progress
  }
}

export const parseImport = (text: string): { state: AppState; diagnosticDraft: DiagnosticDraft | null } => {
  const state = parseState(text)
  const parsed: unknown = JSON.parse(text)
  const diagnosticDraft = isRecord(parsed) && Object.hasOwn(parsed, 'diagnosticDraft') ? parseDiagnosticDraft(parsed.diagnosticDraft) : null
  return { state, diagnosticDraft }
}

function assertImport(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

export const loadState = (): AppState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? parseState(stored) : initialState()
  } catch {
    return initialState()
  }
}

export const saveState = (state: AppState): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export const clearState = (): boolean => {
  let cleared = true
  for (const key of [STORAGE_KEY, DIAGNOSTIC_DRAFT_KEY]) {
    try {
      localStorage.removeItem(key)
    } catch {
      cleared = false
    }
  }
  return cleared
}

export const downloadFile = (name: string, content: string, type: string): void => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export const exportState = (state: AppState): void => {
  downloadFile(`cvc-academy-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ ...state, diagnosticDraft: readDiagnosticDraft() }, null, 2), 'application/json')
}

export const csv = (rows: Array<Record<string, unknown>>): string => {
  if (rows.length === 0) return ''
  const headers = [...new Set(rows.flatMap(row => Object.keys(row)))]
  const escape = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`
  return `\uFEFF${headers.map(escape).join(';')}\n${rows.map(row => headers.map(header => escape(row[header])).join(';')).join('\n')}`
}

export const recordAnswer = (state: AppState, questionId: string, correct: boolean, now = new Date()): AppState => {
  assertImport(Number.isFinite(now.getTime()), 'Date de réponse invalide')
  const previous = state.progress[questionId] ?? { attempts: 0, successes: 0, lastSuccessAt: null, dueAt: null, intervalDays: 0, ease: 2.5, mastery: 'non évalué' }
  const attempts = previous.attempts + 1
  const successes = previous.successes + (correct ? 1 : 0)
  const intervalDays = correct ? (previous.successes > 0 && previous.intervalDays > 0 ? Math.min(MAX_INTERVAL_DAYS, Math.max(1, Math.round(previous.intervalDays * previous.ease))) : 1) : 1
  const ease = Math.min(3.5, Math.max(1.3, previous.ease + (correct ? 0.1 : -0.2)))
  const due = new Date(now)
  due.setUTCDate(due.getUTCDate() + intervalDays)
  const mastery = successes >= 3 ? 'maîtrisé' : successes === 2 ? 'appliqué' : successes === 1 ? 'acquis' : 'à revoir'
  const progress: QuestionProgress = { attempts, successes, lastSuccessAt: correct ? now.toISOString() : previous.lastSuccessAt, dueAt: due.toISOString(), intervalDays, ease, mastery }
  const firstSuccess = correct && previous.successes === 0
  const totalSuccesses = Object.values(state.progress).reduce((sum, item) => sum + item.successes, 0) + (correct ? 1 : 0)
  const badges = new Set(state.badges)
  if (firstSuccess) badges.add('Première réussite expliquée')
  if (totalSuccesses >= 10) badges.add('Dix preuves de maîtrise')
  return { ...state, xp: state.xp + (firstSuccess ? 10 : correct ? 2 : 0), progress: { ...state.progress, [questionId]: progress }, badges: [...badges] }
}

export const completeDiagnostic = (state: AppState, recommendedModules: string[]): AppState => {
  const firstCompletion = !state.badges.includes(DIAGNOSTIC_BADGE)
  return {
    ...state,
    diagnosticCompleted: true,
    recommendedModules: [...new Set(recommendedModules)],
    xp: state.xp + (firstCompletion ? 20 : 0),
    badges: firstCompletion ? [...state.badges, DIAGNOSTIC_BADGE] : state.badges
  }
}

export const completeCase = (state: AppState, caseId: string): AppState => {
  if (state.completedCases.includes(caseId)) return state
  const badges = new Set(state.badges)
  badges.add(`Cas terminé : ${caseId}`)
  if (state.completedCases.length + 1 >= 6) badges.add('Six dossiers capitaux terminés')
  return { ...state, xp: state.xp + 50, completedCases: [...state.completedCases, caseId], badges: [...badges] }
}
