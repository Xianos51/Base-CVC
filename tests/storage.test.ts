import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearState, completeCase, completeDiagnostic, csv, DIAGNOSTIC_BADGE, DIAGNOSTIC_DRAFT_KEY, downloadFile, exportState, initialState, loadState, MAX_INTERVAL_DAYS, parseImport, parseState, readDiagnosticDraft, recordAnswer, saveState, STORAGE_KEY, STORAGE_VERSION, writeDiagnosticDraft } from '../src/app/storage'
import { seededRandom, shuffle } from '../src/domain/common/math'

class LocalStorageMock {
  private values = new Map<string, string>()
  getItem(key: string) { return this.values.get(key) ?? null }
  setItem(key: string, value: string) { this.values.set(key, value) }
  removeItem(key: string) { this.values.delete(key) }
  clear() { this.values.clear() }
}

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', { value: new LocalStorageMock(), configurable: true })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('stockage local versionné', () => {
  it('accepte un aller-retour de la sauvegarde initiale', () => {
    const state = initialState()
    const restored = parseState(JSON.stringify(state))
    expect(restored).toEqual(state)
    expect(restored.version).toBe(STORAGE_VERSION)
  })

  it('refuse version, racine, scénarios et tailles invalides', () => {
    expect(() => parseState('[]')).toThrow()
    expect(() => parseState(JSON.stringify({ ...initialState(), version: 99 }))).toThrow(/Version/)
    expect(() => parseState(JSON.stringify({ ...initialState(), scenarios: [{ id: 'x', calculatorId: 'CALC-01', name: 'x', updatedAt: 'date', inputs: { value: null }, results: {} }] }))).toThrow(/Scénarios/)
    expect(() => parseState(`{"version":1,"xp":0,"pad":"${'x'.repeat(2_000_001)}"}`)).toThrow(/2 Mo/)
  })

  it('conserve les scénarios finis lors import', () => {
    const state = { ...initialState(), scenarios: [{ id: 'scenario', calculatorId: 'CALC-01', name: 'Nominal', updatedAt: '2026-12-21T00:00:00Z', inputs: { value: 1000, toSi: 1, fromSi: 1000 }, results: { values: { r1: 1 }, warnings: [] } }] }
    expect(parseState(JSON.stringify(state)).scenarios[0].results.values.r1).toBe(1)
  })
})

describe('progression et révision espacée', () => {
  it('attribue XP et niveaux sur preuves, pas sur le temps', () => {
    const now = new Date('2026-01-01T00:00:00Z')
    let state = recordAnswer(initialState(), 'Q1', false, now)
    expect(state.xp).toBe(0)
    expect(state.progress.Q1.mastery).toBe('à revoir')
    expect(state.progress.Q1.intervalDays).toBe(1)
    state = recordAnswer(state, 'Q1', true, now)
    expect(state.xp).toBe(10)
    expect(state.progress.Q1.mastery).toBe('acquis')
    expect(state.progress.Q1.intervalDays).toBe(1)
    expect(state.progress.Q1.dueAt).toBe('2026-01-02T00:00:00.000Z')
    state = recordAnswer(state, 'Q1', true, now)
    state = recordAnswer(state, 'Q1', true, now)
    expect(state.progress.Q1.mastery).toBe('maîtrisé')
    expect(state.badges).toContain('Première réussite expliquée')
  })

  it('borne la facilité et réinitialise intervalle après erreur', () => {
    const now = new Date('2026-01-01T00:00:00Z')
    let state = initialState()
    for (let index = 0; index < 20; index += 1) state = recordAnswer(state, 'Q1', true, now)
    expect(state.progress.Q1.intervalDays).toBe(MAX_INTERVAL_DAYS)
    expect(Number.isFinite(new Date(state.progress.Q1.dueAt!).getTime())).toBe(true)
    expect(state.progress.Q1.ease).toBeLessThanOrEqual(3.5)
    state = recordAnswer(state, 'Q1', false, now)
    expect(state.progress.Q1.intervalDays).toBe(1)
    expect(state.progress.Q1.ease).toBeGreaterThanOrEqual(1.3)
  })

  it('rend completion de cas idempotente', () => {
    const first = completeCase(initialState(), 'CASE-01')
    const second = completeCase(first, 'CASE-01')
    expect(second.xp).toBe(50)
    expect(second.completedCases).toEqual(['CASE-01'])
  })

  it('ne récompense le diagnostic initial qu’une fois, même après un nouveau départ', () => {
    const first = completeDiagnostic(initialState(), ['M00', 'M00', 'M02'])
    expect(first.xp).toBe(20)
    expect(first.recommendedModules).toEqual(['M00', 'M02'])
    expect(first.badges).toContain(DIAGNOSTIC_BADGE)
    expect(completeDiagnostic(first, ['M00', 'M02'])).toEqual(first)
    const restarted = { ...first, diagnosticCompleted: false, recommendedModules: [] }
    const second = completeDiagnostic(restarted, ['M03'])
    expect(second.xp).toBe(20)
    expect(second.badges.filter(badge => badge === DIAGNOSTIC_BADGE)).toHaveLength(1)
  })
})

describe('graine et exports CSV', () => {
  it('reproduit les variantes par graine', () => {
    const items = Array.from({ length: 20 }, (_, index) => index)
    expect(shuffle(items, 42)).toEqual(shuffle(items, 42))
    expect(shuffle(items, 42)).not.toEqual(shuffle(items, 43))
    const random = seededRandom(42)
    expect(random()).toBe(seededRandom(42)())
  })

  it('échappe séparateurs, guillemets et retours à ligne', () => {
    const result = csv([{ name: 'Débit; air', value: 'il dit "oui"', note: 'ligne 1\nligne 2' }])
    expect(result.charCodeAt(0)).toBe(0xFEFF)
    expect(result).toContain('"Débit; air"')
    expect(result).toContain('"il dit ""oui"""')
    expect(result).toContain('"ligne 1\nligne 2"')
  })
})

describe('persistance, corruption et téléchargements', () => {
  it('charge, enregistre et efface les données applicatives et le brouillon', () => {
    expect(loadState()).toEqual(initialState())
    const state = { ...initialState(), xp: 20 }
    expect(saveState(state)).toBe(true)
    expect(loadState()).toEqual(state)
    localStorage.setItem(DIAGNOSTIC_DRAFT_KEY, '{"step":0}')
    expect(clearState()).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(localStorage.getItem(DIAGNOSTIC_DRAFT_KEY)).toBeNull()
    localStorage.setItem(STORAGE_KEY, '{invalide')
    expect(loadState()).toEqual(initialState())
  })

  it('signale un stockage en écriture indisponible', () => {
    Object.defineProperty(globalThis, 'localStorage', { value: { setItem: () => { throw new Error('quota') } }, configurable: true })
    expect(saveState(initialState())).toBe(false)
  })

  it('refuse les dates, compteurs et résultats de scénario invalides', () => {
    const valid = recordAnswer(initialState(), 'Q1', true, new Date('2026-01-01T00:00:00Z'))
    expect(() => parseState(JSON.stringify({ ...valid, progress: { Q1: { ...valid.progress.Q1, dueAt: 'date invalide' } } }))).toThrow(/Progression/)
    expect(() => parseState(JSON.stringify({ ...valid, progress: { Q1: { ...valid.progress.Q1, successes: 2 } } }))).toThrow(/Progression/)
    expect(() => parseState(JSON.stringify({ ...initialState(), diagnosticCompleted: 'oui' }))).toThrow(/Diagnostic/)
    expect(() => parseState('{')).toThrow()
  })

  it('télécharge un fichier et exporte la sauvegarde sans exécuter de HTML', async () => {
    const click = vi.fn()
    const remove = vi.fn()
    const appendChild = vi.fn()
    const anchor = { href: '', download: '', click, remove }
    const createObjectURL = vi.fn(() => 'blob:local')
    const revokeObjectURL = vi.fn()
    let blob: Blob | undefined
    vi.stubGlobal('document', { createElement: vi.fn(() => anchor), body: { appendChild } })
    vi.stubGlobal('URL', { createObjectURL: vi.fn((value: Blob) => { blob = value; return createObjectURL() }), revokeObjectURL })
    downloadFile('note.txt', '<b>texte</b>', 'text/plain')
    expect(anchor.href).toBe('blob:local')
    expect(anchor.download).toBe('note.txt')
    expect(click).toHaveBeenCalledOnce()
    expect(remove).toHaveBeenCalledOnce()
    expect(appendChild).toHaveBeenCalledWith(anchor)
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:local')
    expect(await blob!.text()).toBe('<b>texte</b>')
    exportState(initialState())
    expect(anchor.download).toMatch(/^cvc-academy-sauvegarde-.*\.json$/)
  })
})

describe('rejet systématique des sauvegardes malformées', () => {
  it.each([
    [{ xp: -1 }, /XP/],
    [{ theme: 'bleu' }, /Thème/],
    [{ lastVisited: 42 }, /Dernière visite/],
    [{ lastVisited: '//example.eu' }, /Dernière visite/],
    [{ lastVisited: '/modules#fragment' }, /Dernière visite/],
    [{ recommendedModules: [1] }, /Recommandations/],
    [{ completedCases: ['1', '2', '3', '4', '5', '6', '7'] }, /Cas terminés/],
    [{ badges: [null] }, /Badges/],
  ])('refuse la propriété invalide %j', (patch, message) => {
    expect(() => parseState(JSON.stringify({ ...initialState(), ...patch }))).toThrow(message)
  })

  it.each([
    { attempts: 1.5 },
    { attempts: -1 },
    { successes: -1 },
    { successes: 2 },
    { lastSuccessAt: 'invalide' },
    { lastSuccessAt: '01/01/2026' },
    { dueAt: 'invalide' },
    { intervalDays: -1 },
    { intervalDays: MAX_INTERVAL_DAYS + 1 },
    { ease: 1.2 },
    { ease: 3.6 },
    { mastery: 'inconnu' },
  ])('refuse la progression invalide %j', patch => {
    const valid = recordAnswer(initialState(), 'Q1', true, new Date('2026-01-01T00:00:00Z'))
    expect(() => parseState(JSON.stringify({ ...valid, progress: { Q1: { ...valid.progress.Q1, ...patch } } }))).toThrow(/Progression/)
  })

  it.each([
    null,
    {},
    { values: [], warnings: [] },
    { values: { r1: null }, warnings: [] },
    { values: { r1: [] }, warnings: [] },
    { values: { r1: ['invalide'] }, warnings: [] },
    { values: { r1: 1 }, warnings: [1] },
  ])('refuse le résultat de scénario invalide %j', results => {
    const scenario = { id: 'scenario', calculatorId: 'CALC-01', name: 'Nominal', updatedAt: '2026-12-21T00:00:00Z', inputs: { value: 1000 }, results }
    expect(() => parseState(JSON.stringify({ ...initialState(), scenarios: [scenario] }))).toThrow(/Scénarios/)
  })

  it('accepte les résultats textuels et les séries finies dans un scénario', () => {
    const scenario = { id: 'scenario', calculatorId: 'CALC-38', name: 'Limites', updatedAt: '2026-12-21T00:00:00Z', inputs: { l1: 80 }, results: { values: { r1: 'Indéfinie', r2: [1, 2] }, warnings: ['À vérifier'] } }
    const restored = parseState(JSON.stringify({ ...initialState(), scenarios: [scenario], lastVisited: '/calculateurs/CALC-38', extra: 'ignoré' }))
    expect(restored.scenarios[0].results).toEqual(scenario.results)
    expect(restored.lastVisited).toBe('/calculateurs/CALC-38')
    expect(restored).not.toHaveProperty('extra')
  })

  it('refuse une date de réponse invalide et borne les révisions', () => {
    expect(() => recordAnswer(initialState(), 'Q1', true, new Date('invalide'))).toThrow(/Date/)
    let state = initialState()
    for (const id of ['CASE-01', 'CASE-02', 'CASE-03', 'CASE-04', 'CASE-05', 'CASE-06']) state = completeCase(state, id)
    expect(state.badges).toContain('Six dossiers capitaux terminés')
    expect(state.xp).toBe(300)
    expect(csv([])).toBe('')
  })
})

describe('brouillon de diagnostic dans la sauvegarde', () => {
  const draft = { step: 1, questionIds: ['M00-Q01', 'M02-Q01'], answers: { 'M00-Q01': true }, adapted: false }

  it('le relit, le valide et le restaure avec la progression', () => {
    expect(writeDiagnosticDraft(draft)).toBe(true)
    expect(readDiagnosticDraft()).toEqual(draft)
    const imported = parseImport(JSON.stringify({ ...initialState(), diagnosticDraft: draft }))
    expect(imported.state).toEqual(initialState())
    expect(imported.diagnosticDraft).toEqual(draft)
    expect(writeDiagnosticDraft(null)).toBe(true)
    expect(readDiagnosticDraft()).toBeNull()
  })

  it('conserve une notion marquée comme pas encore étudiée', () => {
    const draftWithUnstudied = { ...draft, answers: { 'M00-Q01': 'not_studied' as const }, selections: { 'M00-Q01': 4 } }
    expect(writeDiagnosticDraft(draftWithUnstudied)).toBe(true)
    expect(readDiagnosticDraft()).toEqual(draftWithUnstudied)
    expect(parseImport(JSON.stringify({ ...initialState(), diagnosticDraft: draftWithUnstudied })).diagnosticDraft).toEqual(draftWithUnstudied)
  })

  it('accepte les deux blocs dans un brouillon adapté et refuse les mélanges incohérents', () => {
    const adaptedDraft = { step: 1, questionIds: ['M00-Q02', 'M02-Q02'], answers: { 'M00-Q01': true, 'M02-Q01': 'not_studied' as const, 'M00-Q02': false }, adapted: true }
    expect(writeDiagnosticDraft(adaptedDraft)).toBe(true)
    expect(readDiagnosticDraft()).toEqual(adaptedDraft)
    expect(parseImport(JSON.stringify({ ...initialState(), diagnosticDraft: adaptedDraft })).diagnosticDraft).toEqual(adaptedDraft)
    expect(() => parseImport(JSON.stringify({ ...initialState(), diagnosticDraft: { ...adaptedDraft, answers: { ...adaptedDraft.answers, 'M16-Q08': true } } }))).toThrow(/Brouillon/)
    expect(() => parseImport(JSON.stringify({ ...initialState(), diagnosticDraft: { ...adaptedDraft, adapted: false } }))).toThrow(/Brouillon/)
  })

  it('refuse un brouillon incohérent sans remplacer la progression', () => {
    expect(() => parseImport(JSON.stringify({ ...initialState(), diagnosticDraft: { ...draft, step: 3 } }))).toThrow(/Brouillon/)
    localStorage.setItem(DIAGNOSTIC_DRAFT_KEY, JSON.stringify({ ...draft, answers: { 'M00-Q01': 'oui' } }))
    expect(readDiagnosticDraft()).toBeNull()
    localStorage.setItem(DIAGNOSTIC_DRAFT_KEY, JSON.stringify({ ...draft, selections: { 'M00-Q01': 9 } }))
    expect(readDiagnosticDraft()).toBeNull()
  })
})
