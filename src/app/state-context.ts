import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { AppState } from '../domain/types'

export interface AppStateContextValue {
  state: AppState
  setState: Dispatch<SetStateAction<AppState>>
  storageAvailable: boolean
  reset: () => boolean
  exportData: () => void
  importData: (text: string) => void
}

export const AppStateContext = createContext<AppStateContextValue | null>(null)

export const useAppState = (): AppStateContextValue => {
  const context = useContext(AppStateContext)
  if (!context) throw new Error('useAppState doit être utilisé dans AppStateProvider')
  return context
}
