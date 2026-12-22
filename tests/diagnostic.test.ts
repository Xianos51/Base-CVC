import { describe, expect, it } from 'vitest'
import { modules, questions } from '../src/data'
import { DIAGNOSTIC_BLOCKS, diagnosticNeedsRemediation, diagnosticRecommendationIds, summarizeDiagnostic } from '../src/domain/diagnostic'
import type { DiagnosticDraft } from '../src/domain/types'

const blocks = {
  initial: ['M00-Q01', 'M02-Q01', 'M03-Q01', 'M06-Q01'],
  remédiation: ['M00-Q02', 'M02-Q02', 'M03-Q02', 'M06-Q02'],
  synthèse: ['M16-Q08', 'M18-Q08', 'M01-Q08', 'M22-Q08']
}
const diagnosticIds = DIAGNOSTIC_BLOCKS.flat()
const diagnosticQuestions = diagnosticIds.map(id => questions.find(question => question.id === id)!)

describe('banque dédiée du diagnostic', () => {
  for (const [name, ids] of Object.entries(blocks)) {
    it(`fait varier les situations et les positions des bonnes réponses du bloc ${name}`, () => {
      const selected = ids.map(id => questions.find(question => question.id === id)!)
      expect(new Set(selected.map(question => question.prompt)).size).toBe(4)
      expect(new Set(selected.map(question => JSON.stringify(question.options))).size).toBe(4)
      expect(selected.map(question => question.correct_index).sort()).toEqual([0, 1, 2, 3])
      for (const question of selected) {
        expect(question.options).toHaveLength(4)
        expect(new Set(question.options).size).toBe(4)
        expect(question.prompt).not.toContain('quelle démarche est la plus défendable')
      }
    })
  }

  it('associe chaque situation à sa réponse exacte', () => {
    const expected = {
      'M00-Q01': '2 500 W',
      'M02-Q01': '25 K',
      'M03-Q01': '2 m/s',
      'M06-Q01': 'Par kilogramme de matière considérée',
      'M00-Q02': 'x = 4',
      'M02-Q02': '1,5',
      'M03-Q02': '0,01 m³/s',
      'M06-Q02': '5 kg',
      'M16-Q08': '8 400 €',
      'M18-Q08': '15',
      'M01-Q08': 'Demander une clarification et consigner la réponse',
      'M22-Q08': 'Convertir dans la même unité et vérifier le domaine de validité'
    }
    for (const question of diagnosticQuestions) expect(question.options[question.correct_index]).toBe(expected[question.id as keyof typeof expected])
  })

  it('ne recycle pas les anciens distracteurs génériques', () => {
    const generic = [
      'Appliquer une valeur par défaut sans vérifier le dossier ni les unités.',
      'Choisir un équipement avant d’avoir défini le besoin et les contraintes.',
      'Conclure à la conformité à partir du seul ordre de grandeur obtenu.'
    ]
    expect(new Set(diagnosticQuestions.map(question => JSON.stringify(question.options))).size).toBe(12)
    for (const question of diagnosticQuestions) expect(question.options.some(option => generic.includes(option))).toBe(false)
  })
})

describe('règles du diagnostic de prérequis', () => {
  it('adapte le second bloc aux erreurs et aux notions non étudiées', () => {
    expect(diagnosticNeedsRemediation({ a: true, b: true, c: true, d: true })).toBe(false)
    expect(diagnosticNeedsRemediation({ a: true, b: true, c: true, d: false })).toBe(false)
    expect(diagnosticNeedsRemediation({ a: true, b: true, c: 'not_studied', d: 'not_studied' })).toBe(true)
    expect(diagnosticNeedsRemediation({ a: true, b: true, c: false, d: 'not_studied' })).toBe(true)
  })

  it('recommande les notions à découvrir ou revoir avec leurs prérequis', () => {
    const recommended = diagnosticRecommendationIds({ 'M00-Q01': true, 'M02-Q01': 'not_studied', 'M03-Q01': false, 'M06-Q01': true }, questions, modules)
    expect(recommended).toHaveLength(3)
    expect(new Set(recommended)).toEqual(new Set(['M00', 'M02', 'M03']))
  })

  it('calcule un niveau global, des niveaux par domaine et un module suivant si tout est acquis', () => {
    const ids = [...blocks.initial, ...blocks.synthèse]
    const draft: DiagnosticDraft = { step: 4, questionIds: blocks.synthèse, answers: Object.fromEntries(ids.map(id => [id, true])), selections: {}, adapted: true }
    const summary = summarizeDiagnostic(draft, questions, modules)
    expect(summary.correct).toBe(8)
    expect(summary.level).toBe('Bases solides')
    expect(summary.domains.every(domain => domain.status === 'Acquis')).toBe(true)
    expect(summary.recommendedPath).toEqual(['M04'])
  })

  it('distingue les erreurs des notions non étudiées dans le résultat', () => {
    const draft: DiagnosticDraft = {
      step: 4,
      questionIds: blocks.remédiation,
      answers: { 'M00-Q01': true, 'M02-Q01': 'not_studied', 'M03-Q01': false, 'M06-Q01': true, 'M00-Q02': false, 'M02-Q02': true, 'M03-Q02': 'not_studied', 'M06-Q02': true },
      selections: {},
      adapted: true
    }
    const summary = summarizeDiagnostic(draft, questions, modules)
    expect(summary).toMatchObject({ correct: 4, incorrect: 2, notStudied: 2, level: 'Fondamentaux à consolider' })
    expect(summary.domains.find(domain => domain.domain === 'Hydraulique')?.status).toBe('À revoir')
    expect(summary.domains.find(domain => domain.domain === 'Psychrométrie')?.status).toBe('Acquis')
    expect(summary.recommendedPath).toEqual(expect.arrayContaining(['M00', 'M02', 'M03']))
    expect(summary.recommendedPath).not.toContain('M06')
  })

  it('propose un parcours débutant sans transformer les notions non étudiées en erreurs', () => {
    const ids = [...blocks.initial, ...blocks.remédiation]
    const draft: DiagnosticDraft = { step: 4, questionIds: blocks.remédiation, answers: Object.fromEntries(ids.map(id => [id, 'not_studied' as const])), selections: {}, adapted: true }
    const summary = summarizeDiagnostic(draft, questions, modules)
    expect(summary.incorrect).toBe(0)
    expect(summary.notStudied).toBe(8)
    expect(summary.level).toBe('Parcours débutant recommandé')
    expect(summary.recommendedPath[0]).toBe('M00')
  })
})
