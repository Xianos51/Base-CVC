import packageInfo from '../../package.json'
import contentMeta from '../../content/meta.json'
import { Link } from '../app/router'

export const Footer = () => {
  const buildTime = import.meta.env.VITE_BUILD_TIME || 'build local non horodaté'
  const commit = import.meta.env.VITE_COMMIT || 'commit non injecté'
  return (
    <footer className="footer">
      <div>
        <strong>CVC Exécution Academy</strong>
        <span>Outil pédagogique local, sans validation réglementaire automatique.</span>
      </div>
      <p className="version-line">
        v{packageInfo.version} | Contenus revus le {contentMeta.reviewed_at} | Build {buildTime} | Commit {commit}
      </p>
      <nav aria-label="Liens de version et sources">
        <Link to="/journal">Journal des versions</Link>
        <Link to="/sources">Sources</Link>
        <Link to="/limites">Limites</Link>
      </nav>
    </footer>
  )
}
