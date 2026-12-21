import { readFile, writeFile } from 'node:fs/promises'

const readJson = async path => JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'))
const [calculators, sources, meta] = await Promise.all([readJson('content/calculators.json'), readJson('content/sources.json'), readJson('content/meta.json')])
const errors = []
const check = (condition, message) => { if (!condition) errors.push(message) }
const sourceMap = new Map(sources.map(source => [source.id, source]))

check(calculators.length === 48, `Registre de ${calculators.length} calculateurs au lieu de 48`)
for (const calculator of calculators) {
  check(Boolean(calculator.validation_anchor), `${calculator.id} : ancre absente`)
  for (const field of calculator.fields) {
    check(Number.isFinite(field.default), `${calculator.id}.${field.key} : défaut non fini`)
    check(field.min === null || Number.isFinite(field.min), `${calculator.id}.${field.key} : borne min invalide`)
    check(field.max === null || Number.isFinite(field.max), `${calculator.id}.${field.key} : borne max invalide`)
    check(field.min === null || field.default >= field.min, `${calculator.id}.${field.key} : défaut sous la borne min`)
    check(field.max === null || field.default <= field.max, `${calculator.id}.${field.key} : défaut au-dessus de la borne max`)
    if (field.origin === 'normative') {
      const source = sourceMap.get(calculator.source_ids[0])
      check(Boolean(source?.publication_date || source?.consolidation_date), `${calculator.id}.${field.key} : valeur normative sans source datée`)
      check(Boolean(source?.locator), `${calculator.id}.${field.key} : valeur normative sans localisateur`)
    }
  }
  for (const kind of ['nominal', 'limit', 'error']) {
    const vector = calculator.tests[kind]
    check(Boolean(vector?.inputs), `${calculator.id} : vecteur ${kind} absent`)
    if (!vector?.inputs) continue
    for (const field of calculator.fields) check(Object.hasOwn(vector.inputs, field.key), `${calculator.id} : vecteur ${kind} incomplet pour ${field.key}`)
    for (const [key, value] of Object.entries(vector.expected ?? {})) {
      check(Number.isFinite(value), `${calculator.id} : attente non finie ${kind}.${key}`)
      check(calculator.outputs.some(output => output.key === key), `${calculator.id} : sortie attendue inconnue ${key}`)
    }
  }
  for (const sourceId of calculator.source_ids) check(sourceMap.has(sourceId), `${calculator.id} : source inconnue ${sourceId}`)
}

const document = ['# Validation numérique des calculateurs', '', `Registre revu le ${meta.reviewed_at}. Les contrôles statiques sont exécutés par \`npm run validate:calculators\`. Les cas nominal, limite et erreur sont exécutés par \`npm test\`.`, '', 'Tolérances : pour les vecteurs génériques, écart maximal accepté = max(1e-6, 1e-5 × valeur attendue). Les vecteurs PSU, PsychroLib et les invariants ont des tolérances propres consignées dans tests/. Les tolérances ne démontrent pas la validité hors domaine.', '']
for (const calculator of calculators) {
  document.push(`<a id="${calculator.validation_anchor}"></a>`, `## ${calculator.id} · ${calculator.title}`, '', `**Statut :** registre et vecteurs statiques validés. Validation dynamique reproductible avec \`npm test\`.`, '', `**Objectif :** ${calculator.objective}`, '', `**Méthode :** ${calculator.method}`, '', `**Formule :** ${calculator.formula}`, '', `**Domaine :** ${calculator.validity}`, '', `**Sources :** ${calculator.source_ids.map(id => `\`${id}\``).join(', ')}`, '', `**Mode :** ${calculator.mode}`, '', '**Vecteurs :**', '')
  for (const kind of ['nominal', 'limit', 'error']) {
    const vector = calculator.tests[kind]
    const expected = Object.keys(vector.expected ?? {}).length ? JSON.stringify(vector.expected) : 'Résultats finis, invariants et comportement d’erreur dans les tests unitaires'
    document.push(`- ${kind} : entrées \`${JSON.stringify(vector.inputs)}\`. Attentes : ${expected}.`)
  }
  document.push('', '**Limites :**', ...calculator.limitations.map(limit => `- ${limit}`), '')
}

if (errors.length) {
  console.error(`Validation des calculateurs échouée :\n${errors.map(error => `- ${error}`).join('\n')}`)
  process.exit(1)
}
await writeFile(new URL('../docs/CALCULATION_VALIDATION.md', import.meta.url), document.join('\n'))
console.log(`Calculateurs valides statiquement : ${calculators.length}. Dossier généré dans docs/CALCULATION_VALIDATION.md.`)
