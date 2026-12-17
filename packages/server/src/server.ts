import { randomUUID } from 'node:crypto'
import { createServer as createHttpServer } from 'node:http'

import { WebSocket, WebSocketServer } from 'ws'

import { ShoppingListStore } from './store.js'

import type { ClientMessage, ServerMessage, ShoppingList } from './types.js'
import type { Server as HttpServer } from 'node:http'

export interface RealtimeServer {
  readonly store: ShoppingListStore
  readonly httpServer: HttpServer
  readonly wss: WebSocketServer
  listen: (port: number) => Promise<number>
  close: () => Promise<void>
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isShoppingListArray = (value: unknown): value is ShoppingList[] =>
  Array.isArray(value) &&
  value.every(
    (entry) =>
      isRecord(entry) &&
      typeof entry.id === 'string' &&
      typeof entry.title === 'string' &&
      typeof entry.updatedAt === 'string' &&
      Array.isArray(entry.members) &&
      Array.isArray(entry.items)
  )

export const parseClientMessage = (raw: string): ClientMessage | null => {
  let parsed: unknown

  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }

  if (!isRecord(parsed) || typeof parsed.type !== 'string') {
    return null
  }

  switch (parsed.type) {
    case 'join':
      return typeof parsed.listId === 'string' && typeof parsed.userId === 'string'
        ? { type: 'join', listId: parsed.listId, userId: parsed.userId }
        : null
    case 'leave':
      return typeof parsed.listId === 'string'
        ? { type: 'leave', listId: parsed.listId }
        : null
    case 'item:add':
      return typeof parsed.listId === 'string' && typeof parsed.title === 'string' && typeof parsed.quantity === 'number'
        ? { type: 'item:add', listId: parsed.listId, title: parsed.title, quantity: parsed.quantity }
        : null
    case 'item:toggle':
      return typeof parsed.listId === 'string' && typeof parsed.itemId === 'string' && typeof parsed.done === 'boolean'
        ? { type: 'item:toggle', listId: parsed.listId, itemId: parsed.itemId, done: parsed.done }
        : null
    case 'item:remove':
      return typeof parsed.listId === 'string' && typeof parsed.itemId === 'string'
        ? { type: 'item:remove', listId: parsed.listId, itemId: parsed.itemId }
        : null
    case 'lists:hello':
      return typeof parsed.senderId === 'string' && isShoppingListArray(parsed.lists)
        ? { type: 'lists:hello', senderId: parsed.senderId, lists: parsed.lists }
        : null
    case 'lists:state':
      return typeof parsed.senderId === 'string' && isShoppingListArray(parsed.lists)
        ? { type: 'lists:state', senderId: parsed.senderId, lists: parsed.lists }
        : null
    default:
      return null
  }
}

export function createRealtimeServer(store: ShoppingListStore = new ShoppingListStore()): RealtimeServer {
  const httpServer = createHttpServer((_request, response) => {
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
    response.end(JSON.stringify({ status: 'ok', lists: store.list().length }))
  })

  const wss = new WebSocketServer({ server: httpServer })
  const rooms = new Map<string, Set<WebSocket>>()

  const send = (socket: WebSocket, message: ServerMessage): void => {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message))
    }
  }

  const broadcast = (listId: string, message: ServerMessage): void => {
    rooms.get(listId)?.forEach((socket) => send(socket, message))
  }

  const handleMessage = (socket: WebSocket, message: ClientMessage): void => {
    switch (message.type) {
      case 'join': {
        const room = rooms.get(message.listId) ?? new Set<WebSocket>()

        room.add(socket)
        rooms.set(message.listId, room)

        const list = store.get(message.listId)

        if (list) {
          send(socket, { type: 'list:snapshot', list })
        } else {
          send(socket, { type: 'error', message: `Список ${message.listId} не найден` })
        }

        break
      }

      case 'leave': {
        rooms.get(message.listId)?.delete(socket)
        break
      }

      case 'item:add': {
        const item = store.addItem(message.listId, { title: message.title, quantity: message.quantity })

        if (!item) {
          send(socket, { type: 'error', message: `Список ${message.listId} не найден` })
          break
        }

        const list = store.get(message.listId)

        if (list) {
          broadcast(message.listId, { type: 'list:updated', list })
        }

        break
      }

      case 'item:toggle': {
        const item = store.toggleItem(message.listId, message.itemId, message.done)

        if (!item) {
          send(socket, { type: 'error', message: `Товар ${message.itemId} не найден` })
          break
        }

        const list = store.get(message.listId)

        if (list) {
          broadcast(message.listId, { type: 'list:updated', list })
        }

        break
      }

      case 'item:remove': {
        const removed = store.removeItem(message.listId, message.itemId)

        if (!removed) {
          send(socket, { type: 'error', message: `Товар ${message.itemId} не найден` })
          break
        }

        const list = store.get(message.listId)

        if (list) {
          broadcast(message.listId, { type: 'list:updated', list })
        }

        break
      }
      case 'lists:hello':
      // falls through
      case 'lists:state': {
        // Синхронизация полного состояния: объединяем присланные списки
        // с хранилищем и рассылаем актуальную версию всем участникам.
        const merged = store.mergeState(message.lists)

        send(socket, { type: 'lists:state', senderId: 'server', lists: merged })

        wss.clients.forEach((client) => {
          if (client !== socket) {
            send(client, { type: 'lists:state', senderId: message.senderId, lists: merged })
          }
        })

        break
      }
    }
  }

  wss.on('connection', (socket) => {
    send(socket, { type: 'welcome', clientId: randomUUID() })

    socket.on('message', (data) => {
      const message = parseClientMessage(data.toString())

      if (!message) {
        send(socket, { type: 'error', message: 'Некорректное сообщение' })

        return
      }

      handleMessage(socket, message)
    })

    socket.on('close', () => {
      rooms.forEach((room) => room.delete(socket))
    })
  })

  const listen = (port: number): Promise<number> =>
    new Promise((resolve) => {
      httpServer.listen(port, () => {
        const address = httpServer.address()

        resolve(typeof address === 'object' && address !== null ? address.port : port)
      })
    })

  const close = (): Promise<void> =>
    new Promise((resolve, reject) => {
      wss.clients.forEach((client) => client.terminate())
      wss.close(() => {
        httpServer.close((error) => {
          if (error) {
            reject(error)

            return
          }

          resolve()
        })
      })
    })

  return { store, httpServer, wss, listen, close }
}
