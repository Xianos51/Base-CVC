import { readFile, readdir } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const open = async (page: Page, path = '/') => {
  await page.goto(`/Base-CVC/#${path}`)
  await expect(page.locator('main')).toBeVisible()
}

const loadQuestions = async () => {
  const directory = new URL('../content/questions/', import.meta.url)
  const files = (await readdir(directory)).filter(file => file.endsWith('.json') && file !== 'index.json')
  const entries = await Promise.all(files.map(async file => {
    const questions = JSON.parse(await readFile(new URL(file, directory), 'utf8')) as Array<{ id: string; prompt: string; correct_index: number; options: string[] }>
    return questions.map(question => [question.id, { prompt: question.prompt, correctIndex: question.correct_index, optionCount: question.options.length, options: question.options }] as const)
  }))
  return new Map(entries.flat())
}

test('les liens profonds, le calcul, le pied de version et le lien d’évitement fonctionnent', async ({ page }) => {
  const errors: string[] = []
  const externalRequests: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (new URL(request.url()).origin !== 'http://127.0.0.1:4173') externalRequests.push(request.url())
  })
  await open(page, '/calculateurs/CALC-24')
  await expect(page.getByRole('heading', { name: 'Propriétés de l’air humide', exact: true })).toBeVisible()
  await expect(page.locator('footer')).toContainText(/v\d+\.\d+\.\d+/)
  await expect(page.locator('footer')).toContainText('Commit')
  const manifest = await page.evaluate(() => fetch('/Base-CVC/manifest.webmanifest').then(response => response.json()))
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']))
  await page.getByLabel('Altitude, ou 0 pour utiliser la pression manuelle').fill('500')
  await page.getByRole('button', { name: 'Calculer et vérifier' }).click()
  await expect(page.locator('.results-card')).toContainText('95461')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Propriétés de l’air humide', exact: true })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip-link')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await expect(page).toHaveURL(/#\/calculateurs\/CALC-24$/)
  expect(errors).toEqual([])
  expect(externalRequests).toEqual([])
})

test('les scénarios persistent et les exports JSON et CSV sont lisibles', async ({ page }) => {
  await open(page, '/calculateurs/CALC-07')
  await page.getByRole('button', { name: 'Sauvegarder', exact: true }).click()
  await expect(page.locator('.scenario-list')).toContainText('CALC-07 · scénario')
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-state')!).scenarios.length)).toBe(1)
  const jsonEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exporter JSON', exact: true }).click()
  const jsonDownload = await jsonEvent
  expect(jsonDownload.suggestedFilename()).toBe('CALC-07-scenario.json')
  const json = JSON.parse(await readFile((await jsonDownload.path())!, 'utf8'))
  expect(json.tool.id).toBe('CALC-07')
  expect(json.inputs).toHaveLength(4)
  expect(json.results).toHaveLength(3)
  const csvEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exporter CSV', exact: true }).click()
  const csvDownload = await csvEvent
  const csv = await readFile((await csvDownload.path())!, 'utf8')
  expect(csv.charCodeAt(0)).toBe(0xFEFF)
  expect(csv).toContain('"type";"key";"label";"value";"unit";"origin"')
  expect(csv).toContain('"résultat";"r3"')
  await page.reload()
  await expect(page.locator('.scenario-list')).toContainText('CALC-07 · scénario')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-state')!).scenarios.length)).toBe(1)
})

test('le mode examen ne révèle ni correction ni progression avant le résultat final', async ({ page }) => {
  await open(page, '/exercices/M00-Q01')
  await page.getByLabel('Mode examen, sans indices ni correction intermédiaire').check()
  await page.locator('input[type="radio"]').first().check()
  await page.getByRole('button', { name: 'Valider ma réponse' }).click()
  await expect(page.locator('.correction')).toHaveCount(0)
  await expect(page.locator('.option.correct')).toHaveCount(0)
  await expect(page.locator('.option.incorrect')).toHaveCount(0)
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-state')!).progress)
  expect(before).toEqual({})
  await page.getByRole('button', { name: 'Voir le résultat' }).click()
  await expect(page.getByRole('heading', { name: /Résultat : [01] \/ 1/ })).toBeVisible()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-state')!).progress['M00-Q01']?.attempts ?? 0)).toBe(1)
})

test('le noyau et un lien profond restent utilisables hors ligne après la première visite', async ({ page, context }) => {
  await page.goto('/Base-CVC/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  const cachedUrls = await page.evaluate(async () => {
    const name = (await caches.keys()).find(key => key.startsWith('cvc-execution-academy-'))!
    const cache = await caches.open(name)
    return (await cache.keys()).map(request => request.url)
  })
  expect(cachedUrls.some(url => url.endsWith('/icon-192.png'))).toBe(true)
  expect(cachedUrls.some(url => url.endsWith('/icon-512.png'))).toBe(true)
  expect(cachedUrls.some(url => url.includes('/content-questions-'))).toBe(true)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'De la formule à la décision technique' })).toBeVisible()
  await page.goto('/Base-CVC/#/calculateurs/CALC-24')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Propriétés de l’air humide', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Calculer et vérifier' }).click()
  await expect(page.locator('.results-card')).toBeVisible()
})

test('le diagnostic adapte le second bloc et ne récompense que le premier parcours', async ({ page }) => {
  const questions = await loadQuestions()
  const answer = async (id: string, response: boolean | 'not-studied') => {
    const question = questions.get(id)!
    await expect(page.locator('legend')).toHaveText(question.prompt)
    if (response === 'not-studied') await page.getByLabel('Je n’ai pas encore étudié cette notion').check()
    else {
      const choice = response ? question.correctIndex : (question.correctIndex + 1) % question.optionCount
      await page.locator('input[name="diagnostic"]').nth(choice).check()
    }
    await page.getByRole('button', { name: 'Valider et continuer' }).click()
  }
  const initial = ['M00-Q01', 'M02-Q01', 'M03-Q01', 'M06-Q01']
  const remediation = ['M00-Q02', 'M02-Q02', 'M03-Q02', 'M06-Q02']
  const advanced = ['M16-Q08', 'M18-Q08', 'M01-Q08', 'M22-Q08']
  await open(page, '/diagnostic')
  await expect(page.locator('input[name="diagnostic"]')).toHaveCount(5)
  const initialResponses = [false, 'not-studied', false, 'not-studied'] as const
  for (const [index, id] of initial.entries()) await answer(id, initialResponses[index])
  const remediationDraft = await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-diagnostic-draft')!))
  expect(remediationDraft.questionIds).toEqual(remediation)
  expect(remediationDraft.adapted).toBe(true)
  expect(remediationDraft.answers['M02-Q01']).toBe('not_studied')
  expect(remediationDraft.answers['M06-Q01']).toBe('not_studied')
  for (const id of remediation) await answer(id, true)
  await expect(page.getByRole('heading', { name: 'Votre point de départ recommandé' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Votre niveau : Fondamentaux à consolider' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Correction détaillée de vos réponses' })).toBeVisible()
  await page.locator('.correction-item').first().locator('summary').click()
  await expect(page.locator('.correction-item').first()).toContainText('Votre réponse :')
  await expect(page.locator('.correction-item').first()).toContainText('Bonne réponse :')
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-state')!).xp)).toBe(20)
  const first = await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-state')!))
  expect(first.diagnosticCompleted).toBe(true)
  expect(first.badges.filter((badge: string) => badge === 'Diagnostic initial terminé')).toHaveLength(1)
  expect(first.recommendedModules.length).toBeGreaterThan(0)
  expect(first.recommendedModules).toEqual(expect.arrayContaining(['M00', 'M02', 'M03']))
  const completedDraft = await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-diagnostic-draft')!))
  expect(completedDraft.step).toBe(4)
  expect(Object.keys(completedDraft.answers)).toHaveLength(8)
  expect(Object.keys(completedDraft.selections)).toHaveLength(8)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Votre niveau : Fondamentaux à consolider' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Correction détaillée de vos réponses' })).toBeVisible()
  await open(page, '/')
  await expect(page.locator('main')).toContainText('Votre prochaine étape')
  await expect(page.locator('main')).toContainText('Fondamentaux à consolider')
  await open(page, '/diagnostic')
  await page.getByRole('button', { name: 'Refaire le diagnostic' }).click()
  for (const id of initial) await answer(id, true)
  const advancedDraft = await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-diagnostic-draft')!))
  expect(advancedDraft.questionIds).toEqual(advanced)
  for (const id of advanced) await answer(id, true)
  await expect(page.getByRole('heading', { name: 'Votre point de départ recommandé' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Votre niveau : Bases solides' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-state')!).diagnosticCompleted)).toBe(true)
  const second = await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-state')!))
  expect(second.recommendedModules).toEqual(['M04'])
  expect(second.xp).toBe(20)
  expect(second.badges.filter((badge: string) => badge === 'Diagnostic initial terminé')).toHaveLength(1)
})

test('la sauvegarde complète exporte, efface et restaure aussi le brouillon de diagnostic', async ({ page }) => {
  const questions = await loadQuestions()
  await open(page, '/diagnostic')
  await page.getByLabel('Je n’ai pas encore étudié cette notion').check()
  await page.getByRole('button', { name: 'Valider et continuer' }).click()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-diagnostic-draft')!).step)).toBe(1)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-diagnostic-draft')!).answers['M00-Q01'])).toBe('not_studied')
  await open(page, '/donnees')
  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exporter toutes les données JSON' }).click()
  const download = await downloadEvent
  const path = (await download.path())!
  const backup = JSON.parse(await readFile(path, 'utf8'))
  expect(backup.diagnosticDraft.step).toBe(1)
  expect(backup.diagnosticDraft.answers['M00-Q01']).toBe('not_studied')
  expect(backup.diagnosticDraft.selections['M00-Q01']).toBe(4)
  page.once('dialog', dialog => void dialog.accept())
  await page.getByRole('button', { name: 'Effacer mes données locales' }).click()
  await expect(page.getByRole('status')).toHaveText('Données locales effacées.')
  expect(await page.evaluate(() => localStorage.getItem('cvc-execution-academy-diagnostic-draft'))).toBeNull()
  await page.locator('input[type="file"]').setInputFiles(path)
  await expect(page.getByRole('status')).toHaveText('Sauvegarde importée et validée.')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-diagnostic-draft')!).step)).toBe(1)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-diagnostic-draft')!).answers['M00-Q01'])).toBe('not_studied')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cvc-execution-academy-diagnostic-draft')!).selections['M00-Q01'])).toBe(4)
  await open(page, '/diagnostic')
  await expect(page.locator('.quiz-toolbar')).toContainText('Situation 2 sur 4 · bloc 1')
  await expect(page.locator('legend')).toHaveText(questions.get('M02-Q01')!.prompt)
})

test('le module M00 guide la leçon, le calcul intégré et la reprise des erreurs du quiz', async ({ page }) => {
  const questions = await loadQuestions()
  await open(page, '/modules/M00')
  await expect(page.getByRole('heading', { name: 'Diagnostic et rappels ciblés', exact: true })).toBeVisible()
  await expect(page.locator('details.lesson-section').first()).toContainText('Une conversion multiplie ou divise par un facteur')
  await page.getByRole('button', { name: '2. Pratiquer', exact: true }).click()
  const panel = page.locator('.embedded-calculator')
  await expect(panel).toContainText('CALC-01')
  await panel.getByLabel('Valeur à convertir', { exact: false }).fill('2500')
  await panel.getByRole('button', { name: 'Calculer et vérifier' }).click()
  await expect(panel.locator('.results-card')).toContainText('2,5')
  await page.getByRole('button', { name: '3. Vérifier mon niveau', exact: true }).click()
  for (let index = 0; index < 5; index += 1) {
    const prompt = (await page.locator('legend').textContent())?.trim()
    const question = [...questions.values()].find(item => item.prompt === prompt)!
    const correctText = question.options[question.correctIndex]
    const options = page.locator('.question-options .option')
    let selected = false
    for (let optionIndex = 0; optionIndex < await options.count(); optionIndex += 1) {
      if (!(await options.nth(optionIndex).innerText()).includes(correctText)) {
        await options.nth(optionIndex).locator('input').check()
        selected = true
        break
      }
    }
    expect(selected).toBe(true)
    await page.getByRole('button', { name: 'Valider ma réponse' }).click()
    await expect(page.locator('.correction')).toBeVisible()
    await page.getByRole('button', { name: index === 4 ? 'Voir le résultat' : 'Question suivante' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Résultat : 0 / 5' })).toBeVisible()
  await expect(page.getByText('Niveau de ce quiz : À revoir', { exact: true })).toBeVisible()
  await expect(page.locator('.correction-item')).toHaveCount(5)
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(axe.violations.map(value => ({ id: value.id, impact: value.impact }))).toEqual([])
  await page.getByRole('button', { name: 'Rejouer les 5 question(s) ratée(s)' }).click()
  await expect(page.locator('.quiz-toolbar')).toContainText('reprise des erreurs')
  await expect(page.locator('.quiz-toolbar')).toContainText('Question 1 / 5')
})

test('les exports SVG, PNG et CSV du diagramme sont authentiques et conservent le ratio', async ({ page }) => {
  await open(page, '/calculateurs/CALC-29')
  const chart = page.locator('.chart-card')
  await expect(chart.getByRole('img', { name: 'Diagramme de l’air humide avec saturation, points et trajectoire' })).toBeVisible()
  const svgEvent = page.waitForEvent('download')
  await chart.getByRole('button', { name: 'Exporter SVG', exact: true }).click()
  const svgDownload = await svgEvent
  expect(svgDownload.suggestedFilename()).toBe('diagramme-air-humide.svg')
  const svg = await readFile((await svgDownload.path())!, 'utf8')
  expect(svg).toContain('<svg')
  expect(svg).toContain('viewBox="0 0 850 470"')
  const pngEvent = page.waitForEvent('download', { timeout: 30_000 })
  await chart.getByRole('button', { name: 'Exporter PNG', exact: true }).click()
  const pngDownload = await pngEvent
  expect(pngDownload.suggestedFilename()).toBe('diagramme-air-humide.png')
  const png = await readFile((await pngDownload.path())!)
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  expect(png.readUInt32BE(16)).toBe(1200)
  expect(png.readUInt32BE(20)).toBe(664)
  const csvEvent = page.waitForEvent('download')
  await chart.getByRole('button', { name: 'Exporter CSV', exact: true }).click()
  const csvDownload = await csvEvent
  const csv = await readFile((await csvDownload.path())!, 'utf8')
  expect(csv).toContain('"saturation"')
  expect(csv).toContain('"point-0"')
})

test('les pages représentatives ne présentent pas de violation axe WCAG A et AA', async ({ page }) => {
  for (const path of ['/', '/diagnostic', '/modules/M00', '/modules/M06', '/calculateurs/CALC-24', '/cas/CASE-01', '/donnees']) {
    await open(page, path)
    if (path === '/modules/M00') await page.getByRole('button', { name: '2. Pratiquer', exact: true }).click()
    if (path === '/modules/M06') {
      await page.getByRole('button', { name: '2. Pratiquer', exact: true }).click()
      await expect(page.locator('.embedded-calculator .chart-card')).toBeVisible()
    }
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(results.violations.map(value => ({ id: value.id, impact: value.impact, nodes: value.nodes.map(node => node.target) })), path).toEqual([])
  }
})

test('la mise en page mobile ne déborde pas horizontalement', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ['/', '/diagnostic', '/modules/M00', '/calculateurs/CALC-24', '/cas/CASE-01']) {
    await open(page, path)
    if (path === '/modules/M00') await page.getByRole('button', { name: '2. Pratiquer', exact: true }).click()
    const dimensions = await page.evaluate(() => ({ viewport: window.innerWidth, content: document.documentElement.scrollWidth }))
    expect(dimensions.content, path).toBeLessThanOrEqual(dimensions.viewport)
    const navigationVisible = await page.locator('.main-nav a, .module-tabs button').evaluateAll(items => items.every(item => {
      const bounds = item.getBoundingClientRect()
      return bounds.left >= 0 && bounds.right <= window.innerWidth
    }))
    expect(navigationVisible, `${path} : un lien ou une étape de navigation est tronqué`).toBe(true)
  }
})
