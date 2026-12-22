import { useMemo, useState, type ChangeEvent } from 'react'
import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { calculators, cases, contentMeta, flashcards, getModule, manifest, modules, questions, sources } from '../data'
import { recordAnswer } from '../app/storage'
import { shuffle } from '../domain/common/math'
import { Card, PageHeader, StatusBadge, WarningList } from '../components/UI'
import { Quiz } from './Quiz'

interface SearchResult {
  title: string
  meta: string
  excerpt: string
  to: string
}

export const SearchPage = ({ query }: { query: string }) => {
  const results = useMemo<SearchResult[]>(() => {
    const needle = query.toLowerCase()
    if (!needle) return []
    const moduleResults = modules.flatMap<SearchResult>(module => [
      { title: `${module.id} · ${module.title_fr}`, meta: 'Module', excerpt: module.objectives.join(' '), to: `/modules/${module.id}` },
      ...module.sections.filter(section => `${section.title} ${section.summary} ${section.formula}`.toLowerCase().includes(needle)).map(section => ({ title: section.title, meta: `Leçon ${module.id}`, excerpt: section.summary, to: `/modules/${module.id}` }))
    ]).filter(result => `${result.title} ${result.excerpt}`.toLowerCase().includes(needle))
    const calculatorResults = calculators.filter(calculator => `${calculator.title} ${calculator.objective} ${calculator.formula} ${calculator.method}`.toLowerCase().includes(needle)).map<SearchResult>(calculator => ({ title: `${calculator.id} · ${calculator.title}`, meta: 'Calculateur et formulaire', excerpt: calculator.objective, to: `/calculateurs/${calculator.id}` }))
    const caseResults = cases.filter(item => `${item.title} ${item.context} ${item.cctp.join(' ')}`.toLowerCase().includes(needle)).map<SearchResult>(item => ({ title: `${item.id} · ${item.title}`, meta: 'Étude de cas', excerpt: item.context, to: `/cas/${item.id}` }))
    const sourceResults = sources.filter(source => `${source.title} ${source.issuer} ${source.notes} ${source.scope}`.toLowerCase().includes(needle)).map<SearchResult>(source => ({ title: `${source.id} · ${source.title}`, meta: 'Source', excerpt: source.scope, to: `/sources/${source.id}` }))
    const coverageResults = manifest.filter(item => `${item.official_id} ${item.official_label}`.toLowerCase().includes(needle)).slice(0, 30).map<SearchResult>(item => ({ title: `${item.official_id} · ${item.official_label}`, meta: 'Référentiel', excerpt: item.priority_rationale, to: `/couverture/${encodeURIComponent(item.official_id)}` }))
    return [...moduleResults, ...calculatorResults, ...caseResults, ...sourceResults, ...coverageResults].slice(0, 100)
  }, [query])
  return <><PageHeader eyebrow="Recherche locale" title={`Résultats pour « ${query} »`} description="Recherche dans les leçons, formules, calculateurs, cas, référentiels et sources. Aucun texte n’est envoyé à un serveur." /><p>{results.length} résultat(s), limité à 100.</p><div className="search-results">{results.map((result, index) => <Card key={`${result.to}-${index}`}><Link to={result.to}><h2>{result.title}</h2></Link><StatusBadge status={result.meta} /><p>{result.excerpt}</p></Card>)}</div>{results.length === 0 && <Card><p>Aucun résultat. Essayez un identifiant comme CALC-24, S8.A ou un terme comme condensation.</p></Card>}</>
}

export const ExercisePage = ({ id }: { id: string }) => {
  const question = questions.find(item => item.id === id)
  if (!question) return <Card title="Exercice introuvable"><Link to="/modules">Retour aux modules</Link></Card>
  return <><PageHeader eyebrow={`${question.id} · ${question.domain}`} title="Exercice corrigé" description={question.prompt} /><Quiz questions={[question]} title="Une situation, une correction expliquée" /><Card title="Liens du parcours"><p>Module : <Link to={`/modules/${question.module_id}`}>{question.module_id} · {getModule(question.module_id)?.title_fr}</Link></p>{question.case_id && <p>Cas : <Link to={`/cas/${question.case_id}`}>{question.case_id}</Link></p>}<p>Outils : {question.calculator_ids.map(calculatorId => <Link key={calculatorId} to={`/calculateurs/${calculatorId}`}>{calculatorId} </Link>)}</p></Card></>
}

export const RevisionsPage = () => {
  const { state, setState } = useAppState()
  const [showAll, setShowAll] = useState(false)
  const [moduleId, setModuleId] = useState('')
  const [visible, setVisible] = useState<string[]>([])
  const [seed, setSeed] = useState(42)
  const dueCards = flashcards.filter(card => {
    const progress = state.progress[card.id]
    return showAll || !progress?.dueAt || new Date(progress.dueAt) <= new Date()
  }).filter(card => !moduleId || card.module_id === moduleId)
  const ordered = useMemo(() => shuffle(dueCards, seed), [dueCards, seed])
  const toggle = (id: string) => setVisible(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id])
  const successes = Object.values(state.progress).reduce((sum, item) => sum + item.successes, 0)
  const attempts = Object.values(state.progress).reduce((sum, item) => sum + item.attempts, 0)
  return (
    <>
      <PageHeader eyebrow="Révision espacée locale" title="Cartes et notions à retravailler" description="Algorithme documenté : intervalle initial de 1 jour, puis intervalle × facilité bornée entre 1,3 et 3,5 et plafonné à 3650 jours. Une erreur ramène l’intervalle à 1 jour. Les dates sont locales à ce navigateur." actions={<button className="button danger" onClick={() => setState(previous => ({ ...previous, progress: {} }))}>Réinitialiser les échéances</button>} />
      <div className="stats-grid"><Card><strong className="stat-value">{successes}</strong><span>réussites</span></Card><Card><strong className="stat-value">{attempts - successes}</strong><span>erreurs enregistrées</span></Card><Card><strong className="stat-value">{dueCards.length}</strong><span>cartes dans la file</span></Card><Card><strong className="stat-value">{flashcards.length}</strong><span>cartes au total</span></Card></div>
      <Card className="filters"><label><input type="checkbox" checked={showAll} onChange={event => setShowAll(event.target.checked)} /> Afficher aussi les cartes non échues</label><label>Module<select value={moduleId} onChange={event => setModuleId(event.target.value)}><option value="">Tous</option>{modules.map(module => <option key={module.id} value={module.id}>{module.id} · {module.title_fr}</option>)}</select></label><label>Graine<input type="number" value={seed} onChange={event => setSeed(Number(event.target.value))} /></label></Card>
      <div className="card-grid">{ordered.map(card => <Card key={card.id} className="flashcard"><div className="module-card-top"><span className="module-id">{card.module_id}</span><StatusBadge status={state.progress[card.id]?.mastery ?? 'non évalué'} /></div><h2>{card.front}</h2>{visible.includes(card.id) && <p className="flashcard-back">{card.back}</p>}<p className="muted">Échéance : {state.progress[card.id]?.dueAt ? new Date(state.progress[card.id].dueAt!).toLocaleDateString('fr-FR') : 'nouvelle carte'}</p><div className="button-row"><button className="button secondary compact" onClick={() => toggle(card.id)}>{visible.includes(card.id) ? 'Masquer' : 'Voir la réponse'}</button><button className="button danger compact" onClick={() => setState(previous => recordAnswer(previous, card.id, false))}>À revoir</button><button className="button primary compact" onClick={() => setState(previous => recordAnswer(previous, card.id, true))}>Acquis</button></div></Card>)}</div>
      {ordered.length === 0 && <Card><p>Aucune carte dans cette file. Activez l’affichage de toutes les cartes ou choisissez un autre module.</p></Card>}
    </>
  )
}

export const LimitsPage = () => (
  <>
    <PageHeader eyebrow="À lire avant utilisation" title="Limites et règles de décision" description="Ce site est un outil de révision et de calcul pédagogique. Il ne valide ni une installation, ni un dossier réglementaire, ni une conformité contractuelle." />
    <div className="detail-layout"><div>
      <Card title="Priorité des documents"><ol><li>Les hypothèses et les contraintes réelles du projet.</li><li>Les textes contractuels et réglementaires applicables, dans leur version confirmée.</li><li>Les notices et courbes du fabricant pour l’équipement et le point de fonctionnement retenus.</li><li>La validation par un professionnel compétent et les essais sur site.</li></ol></Card>
      <Card title="Origines de données"><ul><li><strong>normative :</strong> texte identifié, daté et localisé.</li><li><strong>manufacturer :</strong> documentation fabricant identifiée.</li><li><strong>assumption :</strong> hypothèse modifiable.</li><li><strong>educational_default :</strong> valeur pédagogique non normative.</li><li><strong>personal_rule :</strong> règle personnelle à valider.</li><li><strong>user_data :</strong> donnée obligatoirement fournie et vérifiée par l’utilisateur.</li></ul></Card>
      <Card title="Limites numériques"><ul><li>Les modèles simplifiés en régime permanent ne remplacent pas une simulation dynamique.</li><li>Les solveurs signalent les entrées invalides, divisions par zéro, non-convergences et résultats non finis.</li><li>Les tolérances de tests ne prouvent pas la validité physique hors du domaine documenté.</li><li>Les courbes équipement illustratives ne sont pas des courbes fabricant.</li><li>Les propriétés de fluides frigorigènes et les coefficients propriétaires ne sont pas inventés.</li></ul></Card>
      <Card title="Air humide"><p>Le solveur utilise PsychroLib 2.5.0 en SI. La température humide affichée est thermodynamique. Elle ne doit pas être confondue avec la température humide adiabatique ou la température du thermomètre mouillé. Vérifier la pression, la saturation et les bilans de masse et d’énergie.</p></Card>
      <Card title="Accessibilité, performance et hors ligne"><p>L’interface vise WCAG 2.2 AA avec navigation clavier, focus visible, contrastes et respect de prefers-reduced-motion. Les tests automatisés ne couvrent pas tous les critères. Les indicateurs LCP, CLS et INP doivent être mesurés sur un appareil mobile représentatif avant une affirmation de performance. Le service worker met en cache le noyau après la première visite, sans garantie pour les ressources jamais visitées.</p></Card>
    </div><aside><Card title="Confidentialité"><WarningList items={['Aucun compte.', 'Aucune télémétrie par défaut.', 'Aucun cookie publicitaire.', 'Aucun envoi de vos calculs à un serveur.', 'Ne saisissez pas de données confidentielles de projet.']} /><p>Utilisez l’export JSON pour conserver vos données et l’effacement local pour les supprimer.</p></Card><Card title="Documentation"><Link to="/sources">Registre des sources</Link><br /><Link to="/couverture">Matrice de couverture</Link><br /><Link to="/journal">Journal des versions</Link><br /><Link to="/donnees">Données locales</Link></Card></aside></div>
  </>
)

export const ChangelogPage = () => (
  <><PageHeader eyebrow="Versions et traçabilité" title="Journal des versions" description={`Version des contenus : ${contentMeta.content_version}. Revue : ${contentMeta.reviewed_at}. Prochaine revue : ${contentMeta.next_review_at}.`} /><Card title="1.1.0 · Apprendre en pratiquant"><ul><li>Diagnostic avec niveau global, niveaux par domaine et correction de chaque réponse.</li><li>Modules organisés en trois étapes : comprendre, pratiquer avec un calculateur ou diagramme, vérifier avec le quiz.</li><li>Leçons et exemples alimentés par les méthodes des 48 calculateurs ; M00 entièrement réécrit.</li><li>333 questions sans anciens distracteurs génériques et quiz avec reprise des erreurs.</li></ul></Card><Card title="1.0.1 · Diagnostic de prérequis"><ul><li>12 situations dédiées, avec des propositions variées et des bonnes réponses réparties sur les quatre positions.</li><li>Option « Je n’ai pas encore étudié cette notion », conservée dans les sauvegardes.</li><li>Recommandations distinguant les notions à découvrir ou à revoir, avec leurs prérequis.</li><li>Diagnostic ajouté aux contrôles axe et mobile sur les trois navigateurs.</li></ul></Card><Card title="1.0.0 · Noyau CVC Exécution Academy"><ul><li>23 modules, 48 calculateurs, 6 études de cas et 150 cartes.</li><li>Diagnostic adaptatif, quiz reproductibles, XP, badges et révision espacée.</li><li>Matrice de {manifest.length} entrées avec validation automatique.</li><li>Diagrammes interactifs, exports JSON CSV SVG PNG et impression.</li><li>Stockage local versionné, import validé et noyau hors ligne.</li><li>Workflow GitHub Pages et publication avec Actions.</li></ul></Card><Card title="0.0.0 · Socle technique"><p>Initialisation React, TypeScript et Vite sur la branche main, commit 18dbd67. Les dépendances sont épinglées et le fichier de verrouillage npm est conservé.</p></Card></>
)

export const DataPage = () => {
  const { state, storageAvailable, reset, exportData, importData } = useAppState()
  const [message, setMessage] = useState('')
  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      importData(await file.text())
      setMessage('Sauvegarde importée et validée.')
    } catch (error) {
      setMessage(error instanceof Error ? `Import refusé : ${error.message}` : 'Import refusé.')
    } finally {
      event.target.value = ''
    }
  }
  return (
    <><PageHeader eyebrow="Vos données restent locales" title="Sauvegarde, import et effacement" description="Le stockage est versionné. L’import vérifie la version, la structure, les nombres finis, le brouillon de diagnostic et la limite de 2 Mo avant tout remplacement." /><div className="stats-grid"><Card><strong className="stat-value">{state.scenarios.length}</strong><span>scénarios</span></Card><Card><strong className="stat-value">{Object.keys(state.progress).length}</strong><span>progressions</span></Card><Card><strong className="stat-value">{state.badges.length}</strong><span>badges</span></Card><Card><strong className="stat-value">{storageAvailable ? 'Active' : 'Limitée'}</strong><span>sauvegarde locale</span></Card></div><Card title="Exporter ou importer"><div className="button-row"><button className="button primary" onClick={exportData}>Exporter toutes les données JSON</button><label className="button secondary file-button">Importer un fichier JSON<input type="file" accept="application/json,.json" onChange={importFile} /></label></div>{message && <p role="status">{message}</p>}<WarningList items={['L’import remplace la sauvegarde locale actuelle après validation. Exportez-la d’abord si nécessaire.', 'Aucun fichier importé n’est exécuté. Les contenus sont rendus comme texte React, pas comme HTML.']} /></Card><Card title="Effacement définitif"><p>Cette action supprime les scénarios, la progression, les XP, les badges, le brouillon de diagnostic et les préférences de ce navigateur. Elle ne supprime pas les fichiers déjà exportés.</p><button className="button danger" onClick={() => { if (window.confirm('Effacer définitivement toutes les données locales de CVC Exécution Academy ?')) { const cleared = reset(); setMessage(cleared ? 'Données locales effacées.' : 'Effacement local incomplet. Vérifiez les réglages de confidentialité du navigateur.') } }}>Effacer mes données locales</button></Card><Card title="Confidentialité et hors ligne"><p>Aucun compte, aucune télémétrie et aucun cookie publicitaire. Le service worker utilise un cache versionné pour le noyau et les calculs principaux après la première visite. Les exports restent sous votre contrôle.</p></Card></>
  )
}
