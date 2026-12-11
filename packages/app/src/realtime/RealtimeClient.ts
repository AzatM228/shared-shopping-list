import type { ShoppingList } from '../types'

export type SyncStatus = 'connecting' | 'connected' | 'disconnected' | 'local'

export interface SyncEnvelope {
  readonly type: 'lists:state'
  readonly senderId: string
  readonly lists: ShoppingList[]
}

const SYNC_CHANNEL_NAME = 'shopping-list-sync'

/**
 * Общий контракт транспорта синхронизации.
 * Реализуется локальным (`BroadcastChannel`) и сетевым (`WebSocket`) клиентами,
 * чтобы провайдер и страницы не зависели от способа связи.
 */
export interface RealtimeTransport {
  readonly clientId: string
  getStatus: () => SyncStatus
  connect: () => void
  disconnect: () => void
  publish: (lists: readonly ShoppingList[]) => void
  onMessage: (listener: (envelope: SyncEnvelope) => void) => () => void
  onStatusChange: (listener: (status: SyncStatus) => void) => () => void
}

export const isSyncEnvelope = (value: unknown): value is SyncEnvelope => {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    candidate.type === 'lists:state' &&
    typeof candidate.senderId === 'string' &&
    Array.isArray(candidate.lists)
  )
}

export class RealtimeClient implements RealtimeTransport {
  readonly clientId: string
  private status: SyncStatus = 'disconnected'
  private channel: BroadcastChannel | null = null
  private readonly messageListeners = new Set<(envelope: SyncEnvelope) => void>()
  private readonly statusListeners = new Set<(status: SyncStatus) => void>()

  constructor(clientId: string) {
    this.clientId = clientId
  }

  getStatus(): SyncStatus {
    return this.status
  }

  connect(): void {
    if (typeof BroadcastChannel === 'undefined') {
      this.setStatus('local')

      return
    }

    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME)

    channel.onmessage = (event: MessageEvent<unknown>) => {
      const envelope = event.data

      if (isSyncEnvelope(envelope) && envelope.senderId !== this.clientId) {
        this.messageListeners.forEach((listener) => listener(envelope))
      }
    }

    this.channel = channel
    this.setStatus('local')
  }

  disconnect(): void {
    this.channel?.close()
    this.channel = null
    this.setStatus('disconnected')
  }

  publish(lists: readonly ShoppingList[]): void {
    if (!this.channel) {
      return
    }

    const envelope: SyncEnvelope = {
      type: 'lists:state',
      senderId: this.clientId,
      lists: [...lists]
    }

    this.channel.postMessage(envelope)
  }

  onMessage(listener: (envelope: SyncEnvelope) => void): () => void {
    this.messageListeners.add(listener)

    return () => {
      this.messageListeners.delete(listener)
    }
  }

  onStatusChange(listener: (status: SyncStatus) => void): () => void {
    this.statusListeners.add(listener)

    return () => {
      this.statusListeners.delete(listener)
    }
  }

  private setStatus(status: SyncStatus): void {
    this.status = status
    this.statusListeners.forEach((listener) => listener(status))
  }
}
