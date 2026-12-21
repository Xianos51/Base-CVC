import type { ReactNode } from 'react'
import { Link } from '../app/router'
import { originLabels, sources } from '../data'
import type { Origin } from '../domain/types'

export const PageHeader = ({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description: string; actions?: ReactNode }) => (
  <div className="page-header">
    <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1><p className="page-description">{description}</p></div>
    {actions && <div className="page-actions">{actions}</div>}
  </div>
)

export const Card = ({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) => (
  <section className={`card ${className}`}>{title && <h2>{title}</h2>}{children}</section>
)

export const StatusBadge = ({ status }: { status: string }) => <span className={`badge status-${status.replaceAll(' ', '-').replaceAll('é', 'e')}`}>{status}</span>

export const OriginBadge = ({ origin }: { origin: Origin }) => <span className={`origin origin-${origin}`} title={originLabels[origin]}>{originLabels[origin]}</span>

export const SourceReferences = ({ ids }: { ids: string[] }) => (
  <ul className="source-list">
    {ids.map(id => {
      const source = sources.find(item => item.id === id)
      return <li key={id}>{source ? <><strong>{source.title}</strong><span>{source.version} · {source.locator} · consulté le {source.accessed_at}</span>{source.url.startsWith('http') && <a href={source.url} target="_blank" rel="noreferrer">Consulter la source</a>}</> : `Source inconnue : ${id}`}</li>
    })}
  </ul>
)

export const InternalLinks = ({ title, ids, base }: { title: string; ids: string[]; base: string }) => (
  <div className="internal-links"><h3>{title}</h3><ul>{ids.map(id => <li key={id}><Link to={`${base}/${id}`}>{id}</Link></li>)}</ul></div>
)

export const WarningList = ({ items, title = 'Points de vigilance' }: { items: string[]; title?: string }) => {
  if (items.length === 0) return null
  return <div className="warning" role="alert"><strong>{title}</strong><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></div>
}

export const DataTable = <T,>({ headers, rows, renderRow, caption }: { headers: string[]; rows: T[]; renderRow: (row: T) => ReactNode[]; caption?: string }) => (
  <div className="table-scroll"><table>{caption && <caption>{caption}</caption>}<thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{renderRow(row).map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>
)
