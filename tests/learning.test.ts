import { describe, expect, it } from 'vitest'
import { cases, flashcards, modules, questions } from '../src/data'
import packageInfo from '../package.json'

const legacy = [
  'Appliquer une valeur par défaut sans vérifier le dossier ni les unités.',
  'Choisir un équipement avant d’avoir défini le besoin et les contraintes.',
  'Conclure à la conformité à partir du seul ordre de grandeur obtenu.',
  'Une conclusion sans hypothèses ni source.',
  'Une valeur normative inventée pour accélérer le dossier.',
  'Un choix équipement sans vérification.'
]

describe('parcours pédagogique des modules', () => {
  it('donne à chaque module une introduction, des objectifs et un exemple par séquence', () => {
    expect(modules).toHaveLength(23)
    for (const module of modules) {
      expect(module.introduction.length).toBeGreaterThan(40)
      expect(module.objectives.length).toBeGreaterThanOrEqual(3)
      expect(module.version).toBe(packageInfo.version)
      for (const section of module.sections) {
        expect(section.summary).not.toContain('Cette séquence replace')
        expect(section.key_points.length).toBeGreaterThanOrEqual(2)
        expect(section.example.statement.length).toBeGreaterThan(20)
        expect(section.example.solution.length).toBeGreaterThan(20)
      }
    }
  })

  it('contient six leçons M00 et cinq exercices M00 avec leurs réponses exactes', () => {
    const module = modules.find(item => item.id === 'M00')!
    expect(module.sections.map(section => section.title)).toEqual(['Unités et conversions', 'Algèbre et résolution d’équations', 'Géométrie et trigonométrie', 'Dérivées et intégrales utiles', 'Statistiques et incertitudes', 'Physique et thermodynamique'])
    const expected = {
      'M00-Q01': '2 500 W',
      'M00-Q02': 'x = 4',
      'M00-Q03': '0,007854 m²',
      'M00-Q04': '20 kWh/h',
      'M00-Q05': 'Moyenne 15 ; u ≈ 1,87'
    }
    const moduleQuestions = questions.filter(question => question.module_id === 'M00' && !question.case_id)
    expect(moduleQuestions).toHaveLength(5)
    expect(new Set(moduleQuestions.map(question => JSON.stringify(question.options))).size).toBe(5)
    for (const question of moduleQuestions) expect(question.options[question.correct_index]).toBe(expected[question.id as keyof typeof expected])
  })
})

describe('qualité des questions et corrections', () => {
  it('conserve 333 questions avec quatre options distinctes et sans ancien distracteur', () => {
    expect(questions).toHaveLength(333)
    for (const question of questions) {
      expect(question.options).toHaveLength(4)
      expect(new Set(question.options).size).toBe(4)
      expect(question.correct_index).toBeGreaterThanOrEqual(0)
      expect(question.correct_index).toBeLessThan(4)
      expect(question.options.some(option => legacy.includes(option))).toBe(false)
    }
    for (const index of [0, 1, 2, 3]) expect(questions.filter(question => question.correct_index === index).length).toBeGreaterThan(50)
  })

  it('aligne les outils sur les thèmes et conserve les valeurs nominales', () => {
    expect(questions.find(question => question.id === 'M03-Q03')?.prompt).toContain('CALC-10')
    expect(questions.find(question => question.id === 'M03-Q03')?.options[2]).toBe('0,021593 sans unité')
    expect(questions.find(question => question.id === 'M03-Q04')?.prompt).toContain('CALC-11')
    expect(questions.find(question => question.id === 'M06-Q03')?.prompt).toContain('CALC-25')
  })

  it('fait correspondre chaque correction de cas à la bonne option', () => {
    for (const item of cases) {
      const caseQuestions = questions.filter(question => question.case_id === item.id)
      expect(new Set(caseQuestions.map(question => JSON.stringify(question.options))).size).toBe(20)
      expect(new Set(caseQuestions.map(question => question.correct_index)).size).toBe(4)
      for (const correction of item.correction) {
        const question = caseQuestions.find(value => value.id === correction.question_id)!
        expect(correction.expected).toBe(question.options[question.correct_index])
      }
    }
  })

  it('utilise les leçons dans les 150 cartes de révision', () => {
    expect(flashcards).toHaveLength(150)
    for (const card of flashcards) {
      expect(card.back.length).toBeGreaterThan(40)
      expect(card.back).not.toBe('Les documents, les hypothèses, les unités, la méthode, le domaine de validité, les écarts et la validation attendue.')
    }
  })
})
