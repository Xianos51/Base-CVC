import { useEffect, useState } from 'react'

export interface Route {
  path: string
  segments: string[]
}

const readRoute = (): Route => {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const path = raw.startsWith('/') ? raw : `/${raw}`
  return { path, segments: path.split('/').filter(Boolean).map(decodeURIComponent) }
}

export const useHashRoute = (): Route => {
  const [route, setRoute] = useState<Route>(readRoute)
  useEffect(() => {
    const update = () => setRoute(readRoute())
    window.addEventListener('hashchange', update)
    if (!window.location.hash) window.history.replaceState(null, '', '#/')
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return route
}

export const navigate = (path: string): void => {
  window.location.hash = path.startsWith('/') ? path : `/${path}`
}
