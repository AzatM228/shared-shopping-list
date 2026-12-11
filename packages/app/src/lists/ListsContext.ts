import { createContext, useContext } from 'react'

import type { MemberRole, ShoppingList } from '../types'

export interface ListsContextValue {
  readonly lists: readonly ShoppingList[]
  readonly getList: (listId: string) => ShoppingList | undefined
  readonly createList: (title: string) => ShoppingList
  readonly renameList: (listId: string, title: string) => void
  readonly removeList: (listId: string) => void
  readonly addItem: (listId: string, title: string, quantity: number) => void
  readonly toggleItem: (listId: string, itemId: string) => void
  readonly removeItem: (listId: string, itemId: string) => void
  readonly addMember: (listId: string, name: string, email: string, role: MemberRole) => void
  readonly removeMember: (listId: string, memberId: string) => void
}

export const ListsContext = createContext<ListsContextValue | null>(null)

export const useLists = (): ListsContextValue => {
  const context = useContext(ListsContext)

  if (!context) {
    throw new Error('useLists должен вызываться внутри ListsProvider')
  }

  return context
}

export const summarizeProgress = (list: ShoppingList): number => {
  if (list.items.length === 0) {
    return 0
  }

  const completed = list.items.filter((item) => item.done).length

  return Math.round((completed / list.items.length) * 100)
}

export const mergeLists = (
  current: readonly ShoppingList[],
  incoming: readonly ShoppingList[]
): ShoppingList[] => {
  const merged = new Map(current.map((list) => [list.id, list]))

  incoming.forEach((list) => {
    const existing = merged.get(list.id)
    const isNewer =
      !existing ||
      new Date(list.updatedAt).getTime() > new Date(existing.updatedAt).getTime()

    if (isNewer) {
      merged.set(list.id, list)
    }
  })

  return Array.from(merged.values())
}
