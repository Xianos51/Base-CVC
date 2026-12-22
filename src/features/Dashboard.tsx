import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { calculators, cases, manifest, modules, questions } from '../data'
import { readDiagnosticDraft } from '../app/storage'
import { summarizeDiagnostic } from '../domain/diagnostic'
import { Card, PageHeader } from '../components/UI'

export const Dashboard = () => {
  const { state } = useAppState()
  const due = Object.values(state.progress).filter(item => item.dueAt && new Date(item.dueAt) <= new Date()).length
  const statusCounts = manifest.reduce<Record<string, number>>((counts, item) => ({ ...counts, [item.content_status]: (counts[item.content_status] ?? 0) + 1 }), {})
  const storedDiagnostic = readDiagnosticDraft()
  const diagnostic = state.diagnosticCompleted && storedDiagnostic ? summarizeDiagnostic(storedDiagnostic, questions, modules) : null
  const nextId = diagnostic?.recommendedPath[0] ?? (state.diagnosticCompleted ? undefined : 'M00')
  const nextModule = nextId ? modules.find(module => module.id === nextId) : undefined
  return (
    <>
      <PageHeader eyebrow="Atelier local CVC" title="De la formule à la décision technique" description="Pour réviser : lisez une notion, refaites l’exemple avec le calculateur, puis vérifiez votre niveau avec le quiz. Aucun compte, aucune télémétrie." actions={<Link className="button primary" to="/diagnostic">{state.diagnosticCompleted ? 'Voir mon niveau et mon parcours' : 'Commencer le diagnostic'}</Link>} />
      <div className="stats-grid" aria-label="Votre progression et les contenus">
        <Card><strong className="stat-value">{state.xp}</strong><span>XP de réussites</span></Card>
        <Card><strong className="stat-value">{Object.keys(state.progress).length}</strong><span>Notions travaillées</span></Card>
        <Card><strong className="stat-value">{due}</strong><span>Révisions échues</span></Card>
        <Card><strong className="stat-value">{state.completedCases.length}/6</strong><span>Dossiers terminés</span></Card>
      </div>
      <div className="dashboard-grid">
        <Card title="Votre prochaine étape">
          {diagnostic ? <>
            <p>Niveau au diagnostic : <strong>{diagnostic.level}</strong> · {diagnostic.correct}/{diagnostic.total} bonnes réponses · {diagnostic.notStudied} notion(s) non étudiée(s).</p>
            {nextModule ? <><p>Commencez par <strong>{nextModule.id} · {nextModule.title_fr}</strong>.</p><ol className="path-list">{diagnostic.recommendedPath.slice(0, 3).map((id, index) => { const module = modules.find(item => item.id === id); return module ? <li key={id}><Link to={`/modules/${id}`}><span><strong>Étape {index + 1} · {id} · {module.title_fr}</strong><small>Leçon → exemple avec calculateur → quiz.</small></span></Link></li> : null })}</ol></> : <p>Choisissez un module pour confirmer vos acquis avec ses exercices.</p>}
            <div className="button-row">{nextId && <Link className="button primary" to={`/modules/${nextId}`}>Ouvrir {nextId}</Link>}<Link className="button secondary" to="/diagnostic">Voir le détail du diagnostic</Link></div>
          </> : state.diagnosticCompleted ? <>
            <p>Votre ancien diagnostic est terminé, mais il ne contient pas le détail des réponses. Refaites-le pour obtenir un niveau et un parcours personnalisé.</p>
            <Link className="button primary" to="/diagnostic">Voir mon résultat</Link>
          </> : <>
            <p>Vous débutez ou vous reprenez après plusieurs années ? Commencez par le diagnostic de prérequis, puis suivez le parcours indiqué.</p>
            <p>Vous pouvez aussi ouvrir directement <strong>M00 · Diagnostic et rappels ciblés</strong> pour revoir les unités, l’algèbre, la géométrie et la physique.</p>
            <div className="button-row"><Link className="button primary" to="/diagnostic">Faire le diagnostic</Link><Link className="button secondary" to="/modules/M00">Commencer par M00</Link></div>
          </>}
        </Card>
        <Card title="La méthode dans chaque module">
          <ol className="learning-steps"><li><strong>1. Comprendre</strong><span>Lisez l’explication et l’exemple résolu.</span></li><li><strong>2. Pratiquer</strong><span>Modifiez les données dans le calculateur et comparez.</span></li><li><strong>3. Vérifier</strong><span>Faites le quiz, lisez les corrections et rejouez les erreurs.</span></li></ol>
          <p>Les références BTS FED sont consultables dans chaque séquence. Elles indiquent le programme suivi, mais la leçon et les exercices sont là pour vous faire apprendre.</p>
          <Link to="/modules">Choisir un autre module</Link>
        </Card>
      </div>
      <Card title="Reprendre et sauvegarder">
        <p>{state.lastVisited ? <>Dernière page : <code>{state.lastVisited}</code></> : 'Votre progression et vos scénarios sont enregistrés uniquement dans ce navigateur.'}</p>
        <div className="button-row">{state.lastVisited && <Link className="button secondary" to={state.lastVisited}>Reprendre</Link>}<Link className="button secondary" to="/donnees">Exporter ou importer</Link></div>
        {state.badges.length > 0 && <div className="badge-list"><h3>Badges de preuve</h3>{state.badges.map(badge => <span className="badge" key={badge}>{badge}</span>)}</div>}
      </Card>
      <Card title="Bibliothèque validée par les scripts">
        <div className="library-grid">
          <Link to="/modules"><strong>{modules.length}</strong><span>modules métier</span></Link>
          <Link to="/calculateurs"><strong>{calculators.length}</strong><span>calculateurs documentés</span></Link>
          <Link to="/modules/M22"><strong>{questions.length}</strong><span>questions corrigées</span></Link>
          <Link to="/cas"><strong>{cases.length}</strong><span>études de cas complètes</span></Link>
          <Link to="/couverture"><strong>{manifest.length}</strong><span>entrées reliées aux référentiels</span></Link>
        </div>
        <p className="muted">Couverture par statut : {Object.entries(statusCounts).map(([status, count]) => `${status} ${count}`).join(' · ')}. Ces comptes sont calculés par le validateur, ils ne constituent pas une certification de qualité.</p>
      </Card>
      <Card title="Outils graphiques et hors ligne">
        <div className="card-grid">
          <Link className="module-card" to="/calculateurs/CALC-29"><strong>Diagramme de l’air humide</strong><span>Courbes, points, trajectoires et exports SVG, PNG, CSV.</span></Link>
          <Link className="module-card" to="/calculateurs/CALC-36"><strong>Diagramme pression-enthalpie</strong><span>Cycle à quatre points en données utilisateur validées.</span></Link>
          <Link className="module-card" to="/calculateurs/CALC-43"><strong>Simulation PID</strong><span>Consigne, perturbation, saturation et réponse temporelle.</span></Link>
          <Link className="module-card" to="/calculateurs/CALC-48"><strong>Suivi d’affaire</strong><span>Charge, avancement, coûts et indicateurs simples.</span></Link>
        </div>
      </Card>
    </>
  )
}
