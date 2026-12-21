import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from '../app/router'
import { navigate, useHashRoute } from '../app/navigation'
import { useAppState } from '../app/state-context'
import { Footer } from './Footer'

const navigation = [
  ['/', 'Tableau de bord'], ['/diagnostic', 'Diagnostic'], ['/modules', 'Modules'], ['/calculateurs', 'Calculateurs'], ['/cas', 'Études de cas'], ['/revisions', 'Révisions'], ['/couverture', 'Couverture'], ['/sources', 'Sources']
]

export const Layout = ({ children }: { children: ReactNode }) => {
  const { state, setState, storageAvailable } = useAppState()
  const route = useHashRoute()
  const [query, setQuery] = useState('')
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  useEffect(() => {
    setState(previous => ({ ...previous, lastVisited: route.path }))
    document.title = 'CVC Exécution Academy'
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [route.path, setState])

  const search = (event: FormEvent) => {
    event.preventDefault()
    if (query.trim()) navigate(`/recherche/${encodeURIComponent(query.trim())}`)
  }

  const cycleTheme = () => {
    const next = state.theme === 'system' ? 'light' : state.theme === 'light' ? 'dark' : 'system'
    setState(previous => ({ ...previous, theme: next }))
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenu" onClick={event => { event.preventDefault(); document.getElementById('contenu')?.focus() }}>Aller au contenu</a>
      <header className="header">
        <div className="header-main">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">CVC</span>
            <span><strong>Exécution Academy</strong><small>Réviser, calculer, décider</small></span>
          </Link>
          <div className="header-actions">
            <span className={`status-pill ${online ? '' : 'offline'}`} title="État du réseau, les fonctions locales restent disponibles">{online ? 'En ligne' : 'Hors ligne'}</span>
            <span className="status-pill" title="État du stockage local">{storageAvailable ? 'Sauvegarde locale active' : 'Stockage local indisponible'}</span>
            <button className="button secondary compact" onClick={cycleTheme}>Thème : {state.theme === 'system' ? 'système' : state.theme === 'light' ? 'clair' : 'sombre'}</button>
          </div>
        </div>
        <div className="header-tools">
          <nav className="main-nav" aria-label="Navigation principale">
            {navigation.map(([to, label]) => <Link key={to} to={to} className={route.path === to || (to !== '/' && route.path.startsWith(`${to}/`)) ? 'active' : ''}>{label}</Link>)}
          </nav>
          <form className="search-form" role="search" onSubmit={search}>
            <label className="sr-only" htmlFor="global-search">Rechercher dans les leçons, formulaires, calculateurs et sources</label>
            <input id="global-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Rechercher une notion, un outil…" />
            <button className="button secondary compact" type="submit">Rechercher</button>
          </form>
        </div>
      </header>
      <div className="confidentiality-banner" role="note">Ne saisissez pas de données confidentielles de projet. Les calculs restent dans ce navigateur.</div>
      <main id="contenu" className="main-content" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  )
}
