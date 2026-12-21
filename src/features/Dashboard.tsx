import { Link } from '../app/router'
import { useAppState } from '../app/state-context'
import { calculators, cases, manifest, modules, questions } from '../data'
import { Card, PageHeader, StatusBadge } from '../components/UI'

export const Dashboard = () => {
  const { state } = useAppState()
  const due = Object.values(state.progress).filter(item => item.dueAt && new Date(item.dueAt) <= new Date()).length
  const statusCounts = manifest.reduce<Record<string, number>>((counts, item) => ({ ...counts, [item.content_status]: (counts[item.content_status] ?? 0) + 1 }), {})
  return (
    <>
      <PageHeader eyebrow="Atelier local CVC" title="De la formule à la décision technique" description="Révisez les situations d’exécution, vérifiez vos calculs et gardez la trace des hypothèses, des limites et des validations. Aucun compte, aucune télémétrie." actions={<Link className="button primary" to={state.diagnosticCompleted ? '/modules' : '/diagnostic'}>{state.diagnosticCompleted ? 'Ouvrir mes parcours' : 'Commencer le diagnostic'}</Link>} />
      <div className="stats-grid" aria-label="Votre progression et les contenus">
        <Card><strong className="stat-value">{state.xp}</strong><span>XP de réussites</span></Card>
        <Card><strong className="stat-value">{Object.keys(state.progress).length}</strong><span>Notions travaillées</span></Card>
        <Card><strong className="stat-value">{due}</strong><span>Révisions échues</span></Card>
        <Card><strong className="stat-value">{state.completedCases.length}/6</strong><span>Dossiers terminés</span></Card>
      </div>
      <div className="dashboard-grid">
        <Card title="Reprendre votre atelier">
          <p>{state.lastVisited ? <>Dernière page : <code>{state.lastVisited}</code></> : 'Votre progression et vos scénarios sont enregistrés uniquement dans ce navigateur.'}</p>
          <div className="button-row">{state.lastVisited && <Link className="button secondary" to={state.lastVisited}>Reprendre</Link>}<Link className="button secondary" to="/donnees">Exporter ou importer</Link></div>
          {state.badges.length > 0 && <div className="badge-list"><h3>Badges de preuve</h3>{state.badges.map(badge => <span className="badge" key={badge}>{badge}</span>)}</div>}
        </Card>
        <Card title="Parcours prioritaires">
          <div className="path-list">{['M01', 'M03', 'M06', 'M18', 'M22'].map(id => { const module = modules.find(item => item.id === id); return module ? <Link to={`/modules/${id}`} key={id}><span><strong>{id} · {module.title_fr}</strong><small>{module.sections.length} séquences · {module.duration_minutes} min</small></span><StatusBadge status={module.status} /></Link> : null })}</div>
        </Card>
      </div>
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
