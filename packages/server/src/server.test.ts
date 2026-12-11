import { WebSocket } from 'ws'

import { createRealtimeServer } from './server.js'

import type { RealtimeServer } from './server.js'
import type { ServerMessage } from './types.js'

class TestClient {
  readonly socket: WebSocket
  private readonly queue: ServerMessage[] = []
  private readonly waiters: Array<(message: ServerMessage) => void> = []

  constructor(url: string) {
    this.socket = new WebSocket(url)
    this.socket.on('message', (data) => {
      const message = JSON.parse(data.toString()) as ServerMessage
      const waiter = this.waiters.shift()

      if (waiter) {
        waiter(message)

        return
      }

      this.queue.push(message)
    })
  }

  open(): Promise<void> {
    return new Promise((resolve) => {
      this.socket.once('open', () => resolve())
    })
  }

  next(): Promise<ServerMessage> {
    const queued = this.queue.shift()

    if (queued) {
      return Promise.resolve(queued)
    }

    return new Promise((resolve) => {
      this.waiters.push(resolve)
    })
  }

  send(payload: unknown): void {
    this.socket.send(JSON.stringify(payload))
  }

  raw(payload: string): void {
    this.socket.send(payload)
  }

  close(): void {
    this.socket.close()
  }
}

describe('realtime server', () => {
  let server: RealtimeServer
  let port = 0
  let clients: TestClient[] = []

  const connect = async (): Promise<TestClient> => {
    const client = new TestClient(`ws://localhost:${port}`)

    clients.push(client)
    await client.open()

    return client
  }

  beforeEach(async () => {
    server = createRealtimeServer()
    port = await server.listen(0)
    clients = []
  })

  afterEach(async () => {
    clients.forEach((client) => client.close())
    await server.close()
  })

  it('отвечает на HTTP-запрос состоянием хранилища', async () => {
    server.store.create({ title: 'Продукты', ownerId: 'user-1' })

    const response = await fetch(`http://localhost:${port}/`)
    const body = (await response.json()) as { status: string, lists: number }

    expect(response.status).toBe(200)
    expect(body).toEqual({ status: 'ok', lists: 1 })
  })

  it('отправляет приветствие при подключении', async () => {
    const client = await connect()

    const message = await client.next()

    expect(message.type).toBe('welcome')
  })

  it('синхронизирует добавление товара между участниками списка', async () => {
    const list = server.store.create({ title: 'Продукты', ownerId: 'user-1' })
    const first = await connect()
    const second = await connect()

    await first.next()
    await second.next()

    first.send({ type: 'join', listId: list.id, userId: 'user-1' })
    expect(await first.next()).toEqual({ type: 'list:snapshot', list })

    second.send({ type: 'join', listId: list.id, userId: 'user-2' })
    await second.next()

    first.send({ type: 'item:add', listId: list.id, title: 'Молоко', quantity: 2 })

    const firstUpdate = await first.next()
    const secondUpdate = await second.next()

    expect(firstUpdate.type).toBe('list:updated')
    expect(secondUpdate).toEqual(firstUpdate)
    expect(server.store.get(list.id)?.items).toHaveLength(1)
  })

  it('синхронизирует переключение статуса товара', async () => {
    const list = server.store.create({ title: 'Продукты', ownerId: 'user-1' })
    const item = server.store.addItem(list.id, { title: 'Хлеб', quantity: 1 })
    const client = await connect()

    await client.next()
    client.send({ type: 'join', listId: list.id, userId: 'user-1' })
    await client.next()

    client.send({ type: 'item:toggle', listId: list.id, itemId: item?.id ?? '', done: true })

    const update = await client.next()

    expect(update.type).toBe('list:updated')
    expect(server.store.get(list.id)?.items[0].done).toBe(true)
  })

  it('синхронизирует удаление товара', async () => {
    const list = server.store.create({ title: 'Продукты', ownerId: 'user-1' })
    const item = server.store.addItem(list.id, { title: 'Сыр', quantity: 1 })
    const client = await connect()

    await client.next()
    client.send({ type: 'join', listId: list.id, userId: 'user-1' })
    await client.next()

    client.send({ type: 'item:remove', listId: list.id, itemId: item?.id ?? '' })

    const update = await client.next()

    expect(update.type).toBe('list:updated')
    expect(server.store.get(list.id)?.items).toHaveLength(0)
  })

  it('позволяет повторно присоединиться после выхода из комнаты', async () => {
    const list = server.store.create({ title: 'Продукты', ownerId: 'user-1' })
    const client = await connect()

    await client.next()
    client.send({ type: 'join', listId: list.id, userId: 'user-1' })
    await client.next()

    client.send({ type: 'leave', listId: list.id })
    client.send({ type: 'join', listId: list.id, userId: 'user-1' })

    expect((await client.next()).type).toBe('list:snapshot')
  })

  it('возвращает ошибку на неразбираемый JSON', async () => {
    const client = await connect()

    await client.next()
    client.raw('не-json')

    expect(await client.next()).toEqual({ type: 'error', message: 'Некорректное сообщение' })
  })

  it('возвращает ошибку на неизвестный тип сообщения', async () => {
    const client = await connect()

    await client.next()
    client.send({ type: 'unknown' })

    expect(await client.next()).toEqual({ type: 'error', message: 'Некорректное сообщение' })
  })

  it('возвращает ошибку при присоединении к неизвестному списку', async () => {
    const client = await connect()

    await client.next()
    client.send({ type: 'join', listId: 'missing', userId: 'user-1' })

    expect(await client.next()).toEqual({ type: 'error', message: 'Список missing не найден' })
  })

  it('возвращает ошибку при добавлении товара в неизвестный список', async () => {
    const client = await connect()

    await client.next()
    client.send({ type: 'item:add', listId: 'missing', title: 'Молоко', quantity: 1 })

    expect(await client.next()).toEqual({ type: 'error', message: 'Список missing не найден' })
  })

  it('возвращает ошибку при переключении неизвестного товара', async () => {
    const list = server.store.create({ title: 'Продукты', ownerId: 'user-1' })
    const client = await connect()

    await client.next()
    client.send({ type: 'item:toggle', listId: list.id, itemId: 'missing', done: true })

    expect(await client.next()).toEqual({ type: 'error', message: 'Товар missing не найден' })
  })

  it('возвращает ошибку при удалении неизвестного товара', async () => {
    const list = server.store.create({ title: 'Продукты', ownerId: 'user-1' })
    const client = await connect()

    await client.next()
    client.send({ type: 'item:remove', listId: list.id, itemId: 'missing' })

    expect(await client.next()).toEqual({ type: 'error', message: 'Товар missing не найден' })
  })

  it('отклоняет частично заполненные сообщения', async () => {
    const client = await connect()

    await client.next()
    client.send({ type: 'item:add', listId: 'x' })

    expect(await client.next()).toEqual({ type: 'error', message: 'Некорректное сообщение' })
  })

  it('синхронизирует полное состояние списков через lists:state', async () => {
    const first = await connect()
    const second = await connect()

    await first.next()
    await second.next()

    const lists = [
      {
        id: 'list-1',
        title: 'Продукты',
        ownerId: 'user-1',
        members: [{ id: 'user-1', name: 'Иван', email: 'ivan@example.com', role: 'owner' }],
        items: [],
        updatedAt: '2026-03-01T10:00:00.000Z'
      }
    ]

    first.send({ type: 'lists:state', senderId: 'client-1', lists })

    const echo = await first.next()
    const relayed = await second.next()

    expect(echo).toMatchObject({ type: 'lists:state', senderId: 'server' })
    expect(relayed).toMatchObject({ type: 'lists:state', senderId: 'client-1' })
    expect(server.store.get('list-1')?.title).toBe('Продукты')
  })

  it('отдаёт текущее состояние сервера в ответ на lists:hello', async () => {
    const list = server.store.create({ title: 'Продукты', ownerId: 'user-1' })
    const client = await connect()

    await client.next()
    client.send({ type: 'lists:hello', senderId: 'client-1', lists: [] })

    const state = await client.next()

    expect(state.type).toBe('lists:state')

    if (state.type === 'lists:state') {
      expect(state.lists.map((entry) => entry.id)).toContain(list.id)
    }
  })

  it('отклоняет lists:state с некорректным набором списков', async () => {
    const client = await connect()

    await client.next()
    client.send({ type: 'lists:state', senderId: 'client-1', lists: 'не массив' })

    expect(await client.next()).toEqual({ type: 'error', message: 'Некорректное сообщение' })
  })
})
