import { WebSocketRealtimeClient } from './WebSocketRealtimeClient'

import type { SyncEnvelope, SyncStatus } from './RealtimeClient'
import type { ShoppingList } from '../types'

class MockWebSocket {
  static readonly OPEN = 1
  static readonly CLOSED = 3
  static instances: MockWebSocket[] = []

  readonly url: string
  readyState = 0
  readonly sent: string[] = []
  onopen: (() => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onclose: (() => void) | null = null
  onerror: (() => void) | null = null

  constructor(url: string) {
    this.url = url
    MockWebSocket.instances.push(this)
  }

  send(payload: string): void {
    this.sent.push(payload)
  }

  close(): void {
    this.readyState = MockWebSocket.CLOSED
    this.onclose?.()
  }

  open(): void {
    this.readyState = MockWebSocket.OPEN
    this.onopen?.()
  }

  emit(message: unknown): void {
    this.onmessage?.({ data: JSON.stringify(message) })
  }

  emitRaw(raw: string): void {
    this.onmessage?.({ data: raw })
  }
}

const createList = (overrides: Partial<ShoppingList> = {}): ShoppingList => ({
  id: 'list-1',
  title: 'Продукты',
  ownerId: 'user-1',
  members: [{ id: 'user-1', name: 'Иван', email: 'ivan@example.com', role: 'owner' }],
  items: [],
  updatedAt: '2026-03-01T00:00:00.000Z',
  ...overrides
})

describe('WebSocketRealtimeClient', () => {
  const originalWebSocket = (globalThis as { WebSocket?: unknown }).WebSocket

  const current = (): MockWebSocket => MockWebSocket.instances[MockWebSocket.instances.length - 1]

  beforeEach(() => {
    MockWebSocket.instances = []
    ;(globalThis as { WebSocket?: unknown }).WebSocket = MockWebSocket
  })

  afterEach(() => {
    ;(globalThis as { WebSocket?: unknown }).WebSocket = originalWebSocket
    jest.useRealTimers()
  })

  it('подключается, меняет статус и отправляет приветствие', () => {
    const client = new WebSocketRealtimeClient('client-1', 'ws://localhost:4000')
    const statuses: SyncStatus[] = []

    client.onStatusChange((status) => statuses.push(status))

    client.connect()

    expect(MockWebSocket.instances).toHaveLength(1)
    expect(statuses).toEqual(['connecting'])

    current().open()

    expect(client.getStatus()).toBe('connected')
    expect(current().sent).toEqual([
      JSON.stringify({ type: 'lists:hello', senderId: 'client-1', lists: [] })
    ])

    client.disconnect()
  })

  it('отправляет накопленное состояние при подключении', () => {
    const client = new WebSocketRealtimeClient('client-1', 'ws://localhost:4000')
    const lists = [createList()]

    client.publish(lists)
    client.connect()
    current().open()

    expect(current().sent[0]).toBe(
      JSON.stringify({ type: 'lists:hello', senderId: 'client-1', lists })
    )

    client.disconnect()
  })

  it('публикует изменения и доставляет полученное состояние подписчикам', () => {
    const client = new WebSocketRealtimeClient('client-1', 'ws://localhost:4000')
    const received: SyncEnvelope[] = []

    client.onMessage((envelope) => received.push(envelope))

    client.connect()
    current().open()

    client.publish([createList({ title: 'Дача' })])

    expect(current().sent[1]).toBe(
      JSON.stringify({ type: 'lists:state', senderId: 'client-1', lists: [createList({ title: 'Дача' })] })
    )

    current().emit({ type: 'lists:state', senderId: 'client-2', lists: [createList()] })

    expect(received).toHaveLength(1)
    expect(received[0].senderId).toBe('client-2')

    client.disconnect()
  })

  it('игнорирует собственные и некорректные сообщения', () => {
    const client = new WebSocketRealtimeClient('client-1', 'ws://localhost:4000')
    const received: SyncEnvelope[] = []

    client.onMessage((envelope) => received.push(envelope))

    client.connect()
    current().open()

    current().emit({ type: 'lists:state', senderId: 'client-1', lists: [createList()] })
    current().emit({ type: 'welcome', clientId: 'x' })
    current().emitRaw('не-json')

    expect(received).toHaveLength(0)

    client.disconnect()
  })

  it('переподключается после разрыва связи', () => {
    jest.useFakeTimers()

    const client = new WebSocketRealtimeClient('client-1', 'ws://localhost:4000')

    client.connect()
    current().open()

    current().close()

    expect(client.getStatus()).toBe('connecting')
    expect(MockWebSocket.instances).toHaveLength(1)

    jest.advanceTimersByTime(1500)

    expect(MockWebSocket.instances).toHaveLength(2)

    client.disconnect()
  })

  it('прекращает переподключение после disconnect', () => {
    jest.useFakeTimers()

    const client = new WebSocketRealtimeClient('client-1', 'ws://localhost:4000')

    client.connect()
    current().open()

    client.disconnect()

    expect(client.getStatus()).toBe('disconnected')

    jest.advanceTimersByTime(5000)

    expect(MockWebSocket.instances).toHaveLength(1)
  })

  it('работает в локальном режиме без WebSocket', () => {
    ;(globalThis as { WebSocket?: unknown }).WebSocket = undefined

    const client = new WebSocketRealtimeClient('client-1', 'ws://localhost:4000')

    client.connect()

    expect(client.getStatus()).toBe('local')
  })
})
