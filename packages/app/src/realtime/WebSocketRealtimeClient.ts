import { RealtimeClient } from './RealtimeClient'

import type { RealtimeTransport, SyncEnvelope, SyncStatus } from './RealtimeClient'
import type { ShoppingList } from '../types'

const RECONNECT_DELAY_MS = 1500
const MAX_RECONNECT_ATTEMPTS = 3

interface IncomingMessage {
  readonly type?: string
  readonly senderId?: string
  readonly lists?: ShoppingList[]
}

/**
 * Сетевой транспорт синхронизации на WebSocket.
 * Подключается к Node.js-серверу, обменивается полным состоянием списков
 * (`lists:hello` при подключении, `lists:state` при изменениях) и
 * автоматически переподключается при разрыве связи.
 *
 * Если после нескольких неудачных попыток сервер недоступен, транспорт
 * переключается на локальный канал `BroadcastChannel` (сценарий A6 из mvp.md).
 */
export class WebSocketRealtimeClient implements RealtimeTransport {
  readonly clientId: string
  private readonly url: string
  private status: SyncStatus = 'disconnected'
  private socket: WebSocket | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private shouldReconnect = false
  private reconnectAttempts = 0
  private lastState: ShoppingList[] = []
  private fallback: RealtimeClient | null = null
  private readonly messageListeners = new Set<(envelope: SyncEnvelope) => void>()
  private readonly statusListeners = new Set<(status: SyncStatus) => void>()

  constructor(clientId: string, url: string) {
    this.clientId = clientId
    this.url = url
  }

  getStatus(): SyncStatus {
    return this.status
  }

  connect(): void {
    if (typeof WebSocket === 'undefined') {
      this.activateFallback()

      return
    }

    this.shouldReconnect = true
    this.reconnectAttempts = 0
    this.open()
  }

  disconnect(): void {
    this.shouldReconnect = false

    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    const socket = this.socket

    this.socket = null

    if (socket) {
      socket.onclose = null
      socket.close()
    }

    if (this.fallback) {
      this.fallback.disconnect()
      this.fallback = null
    }

    this.setStatus('disconnected')
  }

  publish(lists: readonly ShoppingList[]): void {
    this.lastState = [...lists]

    if (this.fallback) {
      this.fallback.publish(this.lastState)

      return
    }

    this.send({ type: 'lists:state', senderId: this.clientId, lists: this.lastState })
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

  private open(): void {
    this.setStatus('connecting')

    const socket = new WebSocket(this.url)

    this.socket = socket

    socket.onopen = () => {
      this.reconnectAttempts = 0
      this.setStatus('connected')
      this.send({ type: 'lists:hello', senderId: this.clientId, lists: this.lastState })
    }

    socket.onmessage = (event: MessageEvent<string>) => {
      this.receive(event.data)
    }

    socket.onclose = () => {
      this.socket = null

      if (!this.shouldReconnect) {
        this.setStatus('disconnected')

        return
      }

      this.reconnectAttempts += 1

      if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
        this.activateFallback()

        return
      }

      this.setStatus('connecting')
      this.scheduleReconnect()
    }

    socket.onerror = () => {
      socket.close()
    }
  }

  private receive(raw: string): void {
    let parsed: IncomingMessage

    try {
      parsed = JSON.parse(raw) as IncomingMessage
    } catch {
      return
    }

    if (parsed.type !== 'lists:state' || !Array.isArray(parsed.lists)) {
      return
    }

    if (parsed.senderId === this.clientId) {
      return
    }

    this.lastState = parsed.lists

    const envelope: SyncEnvelope = {
      type: 'lists:state',
      senderId: parsed.senderId ?? 'server',
      lists: parsed.lists
    }

    this.messageListeners.forEach((listener) => listener(envelope))
  }

  /**
   * Переключает транспорт на локальный канал `BroadcastChannel`, когда
   * сетевое подключение установить не удалось. Так приложение продолжает
   * синхронизировать состояние между вкладками без сервера, а индикатор
   * показывает «Локальная синхронизация» вместо бесконечного «Подключение…».
   */
  private activateFallback(): void {
    if (this.fallback) {
      return
    }

    this.shouldReconnect = false

    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    const socket = this.socket

    this.socket = null

    if (socket) {
      socket.onclose = null
      socket.close()
    }

    const fallback = new RealtimeClient(this.clientId)

    fallback.onMessage((envelope) => {
      this.messageListeners.forEach((listener) => listener(envelope))
    })
    fallback.connect()
    fallback.publish(this.lastState)
    this.fallback = fallback

    this.setStatus('local')
  }

  private send(message: unknown): void {
    if (this.socket !== null && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message))
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null) {
      return
    }

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null

      if (this.shouldReconnect) {
        this.open()
      }
    }, RECONNECT_DELAY_MS)
  }

  private setStatus(status: SyncStatus): void {
    this.status = status
    this.statusListeners.forEach((listener) => listener(status))
  }
}
