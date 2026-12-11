import { randomUUID } from 'node:crypto'

import type { ShoppingItem, ShoppingList } from './types.js'

export interface CreateListInput {
  readonly title: string
  readonly ownerId: string
}

export interface AddItemInput {
  readonly title: string
  readonly quantity: number
}

export class ShoppingListStore {
  private readonly lists = new Map<string, ShoppingList>()

  list(): ShoppingList[] {
    return Array.from(this.lists.values())
  }

  get(listId: string): ShoppingList | undefined {
    return this.lists.get(listId)
  }

  /**
   * Объединяет входящее состояние с текущим хранилищем, оставляя
   * для каждого списка строго более свежую версию (по полю updatedAt).
   * При равных отметках времени сохраняется текущая версия, чтобы не
   * затирать данные одинакового возраста.
   * Используется протоколом реального времени (`lists:hello`/`lists:state`).
   */
  mergeState(incoming: readonly ShoppingList[]): ShoppingList[] {
    incoming.forEach((list) => {
      const existing = this.lists.get(list.id)
      const isNewer =
        !existing ||
        new Date(list.updatedAt).getTime() > new Date(existing.updatedAt).getTime()

      if (isNewer) {
        this.lists.set(list.id, list)
      }
    })

    return this.list()
  }

  create(input: CreateListInput): ShoppingList {
    const list: ShoppingList = {
      id: randomUUID(),
      title: input.title,
      ownerId: input.ownerId,
      members: [{ id: input.ownerId, name: input.ownerId, email: '', role: 'owner' }],
      items: [],
      updatedAt: new Date().toISOString()
    }

    this.lists.set(list.id, list)

    return list
  }

  addItem(listId: string, input: AddItemInput): ShoppingItem | undefined {
    const list = this.lists.get(listId)

    if (!list) {
      return undefined
    }

    const item: ShoppingItem = {
      id: randomUUID(),
      title: input.title,
      quantity: input.quantity,
      done: false
    }

    list.items.push(item)
    list.updatedAt = new Date().toISOString()

    return item
  }

  toggleItem(listId: string, itemId: string, done: boolean): ShoppingItem | undefined {
    const list = this.lists.get(listId)
    const item = list?.items.find((entry) => entry.id === itemId)

    if (!list || !item) {
      return undefined
    }

    item.done = done
    list.updatedAt = new Date().toISOString()

    return item
  }

  removeItem(listId: string, itemId: string): boolean {
    const list = this.lists.get(listId)

    if (!list) {
      return false
    }

    const index = list.items.findIndex((entry) => entry.id === itemId)

    if (index === -1) {
      return false
    }

    list.items.splice(index, 1)
    list.updatedAt = new Date().toISOString()

    return true
  }

  addMember(listId: string, userId: string): ShoppingList | undefined {
    const list = this.lists.get(listId)

    if (!list) {
      return undefined
    }

    if (!list.members.some((member) => member.id === userId)) {
      list.members.push({ id: userId, name: userId, email: '', role: 'editor' })
      list.updatedAt = new Date().toISOString()
    }

    return list
  }
}
