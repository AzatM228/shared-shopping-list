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

  create(input: CreateListInput): ShoppingList {
    const list: ShoppingList = {
      id: randomUUID(),
      title: input.title,
      ownerId: input.ownerId,
      members: [input.ownerId],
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

    if (!list.members.includes(userId)) {
      list.members.push(userId)
      list.updatedAt = new Date().toISOString()
    }

    return list
  }
}
