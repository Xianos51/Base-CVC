import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readJson = async relative => JSON.parse(await readFile(path.join(root, relative), 'utf8'))
const errors = []
const check = (condition, message) => { if (!condition) errors.push(message) }
const unique = (values, label) => {
  const seen = new Set()
  for (const value of values) {
    check(!seen.has(value), `${label} dupliqué : ${value}`)
    seen.add(value)
  }
}

const required = ['content/official-inventory.json', 'content/manifest.json', 'content/sources.json', 'content/calculators.json', 'content/meta.json', 'content/flashcards.json', 'public/manifest.webmanifest', 'public/sw.js', 'public/icon-192.png', 'public/icon-512.png', 'public/THIRD_PARTY_NOTICES.txt']
for (const file of required) check(await readFile(path.join(root, file), 'utf8').then(() => true).catch(() => false), `Fichier obligatoire absent : ${file}`)
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}

const [inventory, manifest, sources, calculators, meta, flashcards, regulatoryValues, packageJson] = await Promise.all([
  readJson('content/official-inventory.json'), readJson('content/manifest.json'), readJson('content/sources.json'), readJson('content/calculators.json'), readJson('content/meta.json'), readJson('content/flashcards.json'), readJson('content/regulatory-values.json'), readJson('package.json')
])
const moduleFiles = (await readdir(path.join(root, 'content/modules'))).filter(file => file.endsWith('.json'))
const questionFiles = (await readdir(path.join(root, 'content/questions'))).filter(file => file.endsWith('.json') && file !== 'index.json')
const caseFiles = (await readdir(path.join(root, 'content/cases'))).filter(file => file.endsWith('.json'))
const modules = await Promise.all(moduleFiles.map(file => readJson(`content/modules/${file}`)))
const questionGroups = await Promise.all(questionFiles.map(file => readJson(`content/questions/${file}`)))
const questions = questionGroups.flat()
const cases = await Promise.all(caseFiles.map(file => readJson(`content/cases/${file}`)))
const entries = inventory.entries
const entryIds = new Set(entries.map(entry => entry.id))
const sourceIds = new Set(sources.map(source => source.id))
const moduleIds = new Set(modules.map(module => module.id))
const questionIds = new Set(questions.map(question => question.id))
const calculatorIds = new Set(calculators.map(calculator => calculator.id))
const caseIds = new Set(cases.map(item => item.id))
const manifestIds = new Set(manifest.map(item => item.official_id))

unique(entries.map(entry => entry.id), 'Identifiant officiel')
unique(manifest.map(item => item.official_id), 'Identifiant du manifeste')
unique(sources.map(source => source.id), 'Identifiant de source')
unique(modules.map(module => module.id), 'Identifiant de module')
unique(questions.map(question => question.id), 'Identifiant de question')
unique(calculators.map(calculator => calculator.id), 'Identifiant de calculateur')
unique(cases.map(item => item.id), 'Identifiant de cas')
unique(flashcards.map(card => card.id), 'Identifiant de carte')

check(entries.length === manifest.length, `Inventaire et manifeste de tailles différentes : ${entries.length} et ${manifest.length}`)
for (const id of entryIds) check(manifestIds.has(id), `Entrée officielle absente du manifeste : ${id}`)
for (const id of manifestIds) check(entryIds.has(id), `Entrée du manifeste inconnue : ${id}`)
check(!entryIds.has('S8.A-A6'), 'A6 ne doit pas être inventé')
check(!entryIds.has('S10.4'), 'S10.4 ne doit pas être inventé')
check(entryIds.has('S8.A-A8'), 'A8, présent dans le PDF, doit être couvert')
check(entryIds.has('S10.7'), 'S10.7, présent dans le PDF, doit être couvert')
check(inventory.calendar_status === 'non confirmé', 'Le conflit de calendrier doit rester explicitement non confirmé')

const allowedParents = new Set(['ETUDE', 'PREPARATION', 'EXECUTION', 'RELATION CLIENT', 'COMMUNICATION', 'Annexe I.b', 'Modules métier EXE', 'RNCP43120', 'RNCP43163', 'RNCP43165', 'RNCP37292'])
const statuses = new Set(['approfondi', 'essentiel', 'repere', 'hors_perimetre'])
const manifestFields = ['official_id', 'source_id', 'official_label', 'title_fr', 'parent_id', 'domain', 'options', 'priority', 'priority_rationale', 'lesson_ids', 'exercise_ids', 'calculator_ids', 'case_ids', 'source_ids', 'reviewed_at', 'content_status', 'prerequisites', 'mastery_level', 'tags']
for (const item of manifest) {
  for (const field of manifestFields) check(Object.hasOwn(item, field), `${item.official_id} : champ manifeste absent ${field}`)
  check(statuses.has(item.content_status), `${item.official_id} : statut inconnu ${item.content_status}`)
  check(Boolean(item.reviewed_at), `${item.official_id} : date de revue absente`)
  check(sourceIds.has(item.source_id), `${item.official_id} : source principale inconnue ${item.source_id}`)
  for (const sourceId of item.source_ids) check(sourceIds.has(sourceId), `${item.official_id} : source inconnue ${sourceId}`)
  for (const id of item.lesson_ids) check(moduleIds.has(id), `${item.official_id} : leçon inconnue ${id}`)
  for (const id of item.exercise_ids) check(questionIds.has(id), `${item.official_id} : exercice inconnu ${id}`)
  for (const id of item.calculator_ids) check(calculatorIds.has(id), `${item.official_id} : calculateur inconnu ${id}`)
  for (const id of item.case_ids) check(caseIds.has(id), `${item.official_id} : cas inconnu ${id}`)
  if (item.parent_id && !allowedParents.has(item.parent_id)) check(entryIds.has(item.parent_id), `${item.official_id} : parent inconnu ${item.parent_id}`)
  if (item.content_status === 'approfondi') {
    check(item.lesson_ids.length > 0, `${item.official_id} : approfondi sans leçon`)
    check(item.exercise_ids.length > 0, `${item.official_id} : approfondi sans exercice`)
    check(item.case_ids.length > 0, `${item.official_id} : approfondi sans étude de cas`)
  }
  if (item.content_status === 'essentiel') {
    check(item.lesson_ids.length > 0, `${item.official_id} : essentiel sans fiche`)
    check(item.exercise_ids.length > 0, `${item.official_id} : essentiel sans exercice`)
  }
  if (item.content_status === 'hors_perimetre') {
    check(Boolean(item.context_note), `${item.official_id} : hors périmètre sans fiche de contexte`)
    check(Boolean(item.entry_conditions), `${item.official_id} : hors périmètre sans conditions d’entrée`)
  }
}

for (const entry of entries) {
  check(sourceIds.has(entry.source_id), `${entry.id} : source d’inventaire inconnue ${entry.source_id}`)
  check(Boolean(entry.official_id && entry.official_label && entry.locator), `${entry.id} : identifiant, libellé ou localisateur officiel absent`)
}
for (const module of modules) {
  const expected = module.status === 'approfondi' ? 12 : module.status === 'essentiel' ? 5 : 3
  const count = questions.filter(question => question.module_id === module.id).length
  check(count >= expected, `${module.id} : ${count} questions, minimum ${expected}`)
  check(module.sections.length > 0 && module.objectives.length >= 3, `${module.id} : leçon incomplète`)
  check(Boolean(module.introduction), `${module.id} : introduction pédagogique absente`)
  for (const section of module.sections) {
    check(Boolean(section.summary && section.formula && section.decision), `${section.id} : explication ou méthode absente`)
    check(Array.isArray(section.key_points) && section.key_points.length >= 2, `${section.id} : points clés insuffisants`)
    check(Boolean(section.example?.statement && section.example?.solution), `${section.id} : exemple résolu absent`)
    check(!section.summary.startsWith('Cette séquence replace'), `${section.id} : texte générique de séquence détecté`)
  }
  for (const id of module.official_ids) check(entryIds.has(id), `${module.id} : identifiant officiel inconnu ${id}`)
  for (const id of module.calculator_ids) check(calculatorIds.has(id), `${module.id} : calculateur inconnu ${id}`)
  for (const id of module.case_ids) check(caseIds.has(id), `${module.id} : cas inconnu ${id}`)
}
const legacyDistractors = ['Appliquer une valeur par défaut sans vérifier le dossier ni les unités.', 'Choisir un équipement avant d’avoir défini le besoin et les contraintes.', 'Conclure à la conformité à partir du seul ordre de grandeur obtenu.', 'Une conclusion sans hypothèses ni source.', 'Une valeur normative inventée pour accélérer le dossier.', 'Un choix équipement sans vérification.']
for (const question of questions) {
  check(Boolean(question.prompt && question.explanation), `${question.id} : énoncé ou explication absent`)
  check(Array.isArray(question.options) && question.options.length === 4 && new Set(question.options).size === 4, `${question.id} : quatre propositions distinctes requises`)
  check(Number.isInteger(question.correct_index) && question.correct_index >= 0 && question.correct_index < 4, `${question.id} : index de bonne réponse invalide`)
  check(!question.options.some(option => legacyDistractors.includes(option)), `${question.id} : ancien distracteur générique détecté`)
}
for (const item of cases) {
  const count = questions.filter(question => question.case_id === item.id).length
  check(count >= 20, `${item.id} : ${count} questions, minimum 20`)
  check(item.cctp.length >= 5 && item.rooms.length >= 4 && item.equipment.length >= 3, `${item.id} : dossier incomplet`)
  check(item.correction.length >= 20 && item.self_assessment.length >= 6, `${item.id} : correction ou autoévaluation incomplète`)
  for (const correction of item.correction) {
    const question = questions.find(itemQuestion => itemQuestion.id === correction.question_id)
    check(Boolean(question && correction.expected === question.options[question.correct_index]), `${item.id} : correction incohérente pour ${correction.question_id}`)
  }
  check(item.data_status === 'educational_default', `${item.id} : origine pédagogique non explicitement déclarée`)
  check(Boolean(item.exports.calculation_note && item.exports.reservations && item.exports.dpgf && item.exports.test_report), `${item.id} : exports incomplets`)
}
check(flashcards.length >= 150, `Nombre de cartes insuffisant : ${flashcards.length}`)
check(cases.length >= 6, `Nombre de cas insuffisant : ${cases.length}`)
check(modules.length === 23, `Nombre de modules incorrect : ${modules.length}`)
check(calculators.length === 48, `Nombre de calculateurs incorrect : ${calculators.length}`)

for (let index = 1; index <= 48; index += 1) {
  const id = `CALC-${String(index).padStart(2, '0')}`
  const calculator = calculators.find(item => item.id === id)
  check(Boolean(calculator), `Calculateur obligatoire absent : ${id}`)
  if (!calculator) continue
  check(Boolean(calculator.objective && calculator.method && calculator.formula && calculator.validity), `${id} : méthode ou domaine de validité absent`)
  check(calculator.source_ids.length > 0 && calculator.source_ids.every(sourceId => sourceIds.has(sourceId)), `${id} : source de méthode absente ou inconnue`)
  check(calculator.limitations.length > 0, `${id} : limites absentes`)
  check(calculator.fields.length > 0 && calculator.outputs.length > 0, `${id} : entrées ou sorties absentes`)
  for (const field of calculator.fields) {
    check(Boolean(field.label && field.unit && field.origin), `${id} : champ sans libellé, unité ou origine ${field.key}`)
    check(['normative', 'manufacturer', 'assumption', 'educational_default', 'personal_rule', 'user_data'].includes(field.origin), `${id} : origine invalide ${field.origin}`)
    check(Number.isFinite(field.default), `${id} : valeur par défaut non finie ${field.key}`)
  }
  check(calculator.exercise_ids.length >= 2 && calculator.exercise_ids.every(idValue => questionIds.has(idValue)), `${id} : il faut au moins deux exercices existants`)
  check(calculator.case_ids.length >= 1 && calculator.case_ids.every(idValue => caseIds.has(idValue)), `${id} : étude de cas absente ou inconnue`)
  check(Boolean(calculator.validation_anchor), `${id} : ancres de validation absentes`)
  for (const kind of ['nominal', 'limit', 'error']) check(Boolean(calculator.tests?.[kind]?.inputs), `${id} : vecteur ${kind} absent`)
}

for (const source of sources) {
  for (const field of ['id', 'title', 'issuer', 'url', 'source_type', 'version', 'accessed_at', 'reviewed_at', 'next_review_at', 'access_status', 'locator', 'scope', 'jurisdiction', 'credibility', 'notes', 'license_or_use_restriction']) check(Object.hasOwn(source, field), `Source ${source.id} : champ ${field} absent`)
}
for (const value of regulatoryValues.filter(item => item.origin === 'normative')) {
  const source = sources.find(item => item.id === value.source_id)
  check(Boolean(source), `${value.id} : source normative inconnue`)
  if (source) {
    check(source.version && source.version !== 'Non daté', `${value.id} : source normative sans version`)
    check(Boolean(source.publication_date || source.consolidation_date), `${value.id} : source normative sans date`)
    check(Boolean(value.locator && source.locator), `${value.id} : localisateur normatif absent`)
    check(Boolean(value.reviewed_at && value.scope), `${value.id} : revue ou périmètre absent`)
  }
}
check(Boolean(meta.reviewed_at && meta.next_review_at && meta.content_version && meta.app_version), 'Métadonnées de contenu incomplètes')
check(Boolean(packageJson.version), 'Version package absente')
check(meta.app_version === packageJson.version, `Version application incohérente : package ${packageJson.version}, métadonnées ${meta.app_version}`)
const serviceWorker = await readFile(path.join(root, 'public/sw.js'), 'utf8')
check(serviceWorker.includes(`v${packageJson.version.replaceAll('.', '-')}`), 'Le cache du service worker ne correspond pas à la version package')
const pwaManifest = await readJson('public/manifest.webmanifest')
check(pwaManifest.lang === 'fr' && pwaManifest.display === 'standalone' && pwaManifest.start_url === './' && pwaManifest.scope === './', 'Manifeste PWA incomplet')
for (const size of ['192x192', '512x512']) check(pwaManifest.icons.some(icon => icon.sizes === size && icon.type === 'image/png'), `Icône PWA PNG absente : ${size}`)
for (const icon of ['icon-192.png', 'icon-512.png']) check(serviceWorker.includes(`localUrl('${icon}')`), `Icône absente du précache : ${icon}`)

const visibleContent = `${JSON.stringify({ inventory, manifest, sources, calculators, meta, flashcards, regulatoryValues, modules, questions, cases })}`
check(!visibleContent.includes('—'), 'Tiret cadratin détecté dans les contenus visibles')
const sourceFiles = await Promise.all(['src/App.tsx', 'src/components/Footer.tsx'].map(file => readFile(path.join(root, file), 'utf8').catch(() => '')))
check(sourceFiles[1].includes('content/meta.json') || sourceFiles[1].includes('meta.json'), 'Le pied de page doit utiliser content/meta.json')
check(sourceFiles[1].includes('package.json'), 'Le pied de page doit utiliser package.json')
check(sourceFiles[1].includes('VITE_BUILD_TIME') && sourceFiles[1].includes('VITE_COMMIT'), 'Le pied de page doit utiliser les métadonnées de build et commit')
check(!sourceFiles.join('\n').includes('dangerouslySetInnerHTML'), 'Injection HTML non fiable détectée')

const counts = {}
const byReferential = {}
const byOption = {}
for (const item of manifest) {
  counts[item.content_status] = (counts[item.content_status] ?? 0) + 1
  const entry = entries.find(value => value.id === item.official_id)
  byReferential[entry.referential] = (byReferential[entry.referential] ?? 0) + 1
  byOption[entry.option] = (byOption[entry.option] ?? 0) + 1
}
const report = [`# Couverture des contenus`, '', `Généré le ${meta.reviewed_at} par \`npm run validate:content\`.`, '', `Total des entrées : **${manifest.length}**.`, '', '## Comptes par statut', '', '| Statut | Nombre |', '|---|---:|', ...Object.entries(counts).map(([key, value]) => `| ${key} | ${value} |`), '', '## Comptes par référentiel', '', '| Référentiel | Nombre |', '|---|---:|', ...Object.entries(byReferential).map(([key, value]) => `| ${key} | ${value} |`), '', '## Comptes par option', '', '| Option | Nombre |', '|---|---:|', ...Object.entries(byOption).map(([key, value]) => `| ${key} | ${value} |`), '', '## Volumes pédagogiques', '', `- Modules : ${modules.length}`, `- Calculateurs : ${calculators.length}`, `- Questions : ${questions.length}`, `- Études de cas : ${cases.length}`, `- Cartes de révision : ${flashcards.length}`, '', 'Ces comptes prouvent la présence et les liens validés, pas la validation réglementaire ou pédagogique de chaque contenu.']
await mkdir(path.join(root, 'docs'), { recursive: true })
await writeFile(path.join(root, 'docs/COVERAGE.md'), `${report.join('\n')}\n`)

if (errors.length) {
  console.error(`Validation de contenu échouée avec ${errors.length} erreur(s) :\n${errors.map(error => `- ${error}`).join('\n')}`)
  process.exit(1)
}
console.log(`Contenu valide : ${manifest.length} entrées, ${modules.length} modules, ${calculators.length} calculateurs, ${questions.length} questions, ${cases.length} cas, ${flashcards.length} cartes.`)
