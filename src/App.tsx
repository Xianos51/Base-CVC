import { AppStateProvider } from './app/state'
import { useHashRoute } from './app/navigation'
import { Layout } from './components/Layout'
import { Card } from './components/UI'
import { Dashboard } from './features/Dashboard'
import { Diagnostic } from './features/Diagnostic'
import { ModuleDetail, ModulesPage } from './features/Modules'
import { CalculatorDetail, CalculatorsPage, ValidationPage } from './features/Calculators'
import { CaseDetail, CasesPage } from './features/Cases'
import { CoveragePage } from './features/Coverage'
import { SourcesPage } from './features/SourcesPage'
import { ChangelogPage, DataPage, ExercisePage, LimitsPage, RevisionsPage, SearchPage } from './features/UtilityPages'
import { Link } from './app/router'

const NotFound = () => <Card title="Page introuvable"><p>Cette adresse ne correspond à aucune page de l’application.</p><Link className="button primary" to="/">Retour au tableau de bord</Link></Card>

const RoutedPage = () => {
  const route = useHashRoute()
  const [root, id, ...rest] = route.segments
  switch (root ?? '') {
    case '': return <Dashboard />
    case 'diagnostic': return <Diagnostic />
    case 'modules': return id ? <ModuleDetail id={id} /> : <ModulesPage />
    case 'calculateurs': return id ? <CalculatorDetail id={id} /> : <CalculatorsPage />
    case 'validation': return id ? <ValidationPage id={id} /> : <NotFound />
    case 'cas': return id ? <CaseDetail id={id} /> : <CasesPage />
    case 'couverture': return <CoveragePage selectedId={id} />
    case 'sources': return <SourcesPage selectedId={id} />
    case 'recherche': return <SearchPage query={[id, ...rest].filter(Boolean).join('/')} />
    case 'exercices': return id ? <ExercisePage id={id} /> : <NotFound />
    case 'revisions': return <RevisionsPage />
    case 'limites': return <LimitsPage />
    case 'journal': return <ChangelogPage />
    case 'donnees': return <DataPage />
    default: return <NotFound />
  }
}

function App() {
  return <AppStateProvider><Layout><RoutedPage /></Layout></AppStateProvider>
}

export default App
