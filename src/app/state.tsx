import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppState } from '../domain/types'
import { clearState, exportState, initialState, loadState, parseImport, saveState, writeDiagnosticDraft } from './storage'
import { AppStateContext, type AppStateContextValue } from './state-context'

export const AppStateProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(loadState)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [importError, setImportError] = useState('')

  useEffect(() => {
    const timeout = window.setTimeout(() => setStorageAvailable(saveState(state)), 0)
    return () => window.clearTimeout(timeout)
  }, [state])
  useEffect(() => {
    const root = document.documentElement
    const dark = state.theme === 'dark' || (state.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    root.dataset.theme = dark ? 'dark' : 'light'
    root.style.colorScheme = dark ? 'dark' : 'light'
  }, [state.theme])

  const value = useMemo<AppStateContextValue>(() => ({
    state,
    setState,
    storageAvailable: storageAvailable && !importError,
    reset: () => {
      const cleared = clearState()
      setState(initialState())
      setImportError(cleared ? '' : 'Effacement local incomplet')
      return cleared
    },
    exportData: () => exportState(state),
    importData: (text: string) => {
      try {
        const { state: imported, diagnosticDraft } = parseImport(text)
        if (!writeDiagnosticDraft(diagnosticDraft)) throw new Error('Le brouillon de diagnostic ne peut pas être restauré')
        setState(imported)
        setImportError('')
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Import invalide'
        setImportError(message)
        throw error
      }
    }
  }), [state, storageAvailable, importError])

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}
