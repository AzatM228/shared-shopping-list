import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { RealtimeClient } from './RealtimeClient'
import { RealtimeContext } from './RealtimeContext'
import { WebSocketRealtimeClient } from './WebSocketRealtimeClient'
import { resolveRealtimeUrl } from '../config/appConfig'
import { createId } from '../utils/id'

import type { RealtimeTransport, SyncEnvelope, SyncStatus } from './RealtimeClient'
import type { RealtimeContextValue } from './RealtimeContext'
import type { ShoppingList } from '../types'

export interface RealtimeProviderProps {
  readonly children: ReactNode
}

/**
 * Выбирает транспорт синхронизации: сетевой WebSocket, если задан адрес
 * сервера Node.js, иначе — локальный BroadcastChannel.
 */
const createRealtimeClient = (): RealtimeTransport => {
  const clientId = createId('client')
  const url = resolveRealtimeUrl()

  return url ? new WebSocketRealtimeClient(clientId, url) : new RealtimeClient(clientId)
}

export function RealtimeProvider({ children }: RealtimeProviderProps) {
  const [client] = useState<RealtimeTransport>(() => createRealtimeClient())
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
