import { createContext, useContext } from 'react'

import type { ShoppingList } from '../types'
import type { SyncEnvelope, SyncStatus } from './RealtimeClient'

export interface RealtimeContextValue {
  readonly status: SyncStatus
  readonly clientId: string
  readonly publish: (lists: readonly ShoppingList[]) => void
  readonly subscribe: (listener: (envelope: SyncEnvelope) => void) => () => void
}

export const RealtimeContext = createContext<RealtimeContextValue | null>(null)

export const useRealtime = (): RealtimeContextValue => {
  const context = useContext(RealtimeContext)

  if (!context) {
    throw new Error('useRealtime должен вызываться внутри RealtimeProvider')
  }

  return context
}
