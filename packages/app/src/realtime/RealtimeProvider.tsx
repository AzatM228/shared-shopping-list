import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { RealtimeClient } from './RealtimeClient'
import type { SyncEnvelope, SyncStatus } from './RealtimeClient'
import { RealtimeContext } from './RealtimeContext'
import type { RealtimeContextValue } from './RealtimeContext'
import type { ShoppingList } from '../types'
import { createId } from '../utils/id'

export interface RealtimeProviderProps {
  readonly children: ReactNode
}

export function RealtimeProvider({ children }: RealtimeProviderProps) {
  const [client] = useState(() => new RealtimeClient(createId('client')))
  const [status, setStatus] = useState<SyncStatus>(() => client.getStatus())

  useEffect(() => {
    client.connect()
    setStatus(client.getStatus())

    const unsubscribe = client.onStatusChange((next) => setStatus(next))

    return () => {
      unsubscribe()
      client.disconnect()
    }
  }, [client])

  const publish = useCallback(
    (lists: readonly ShoppingList[]) => client.publish(lists),
    [client]
  )

  const subscribe = useCallback(
    (listener: (envelope: SyncEnvelope) => void) => client.onMessage(listener),
    [client]
  )

  const value = useMemo<RealtimeContextValue>(() => ({
    status,
    clientId: client.clientId,
    publish,
    subscribe
  }), [status, client.clientId, publish, subscribe])

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>
}
