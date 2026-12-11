import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { ListsContext, mergeLists } from './ListsContext'
import { CURRENT_USER, createInitialLists } from '../data/mockData'
import { useRealtime } from '../realtime/RealtimeContext'
import { createId } from '../utils/id'

import type { ListsContextValue } from './ListsContext'
import type { MemberRole, ShoppingList } from '../types'

export interface ListsProviderProps {
  readonly children: ReactNode
}

const touch = (list: ShoppingList): ShoppingList => ({
  ...list,
  updatedAt: new Date().toISOString()
})

export function ListsProvider({ children }: ListsProviderProps) {
  const [lists, setLists] = useState<ShoppingList[]>(() => createInitialLists())
  const { publish, subscribe } = useRealtime()
  const listsRef = useRef<ShoppingList[]>(lists)

  useEffect(() => {
    const unsubscribe = subscribe((envelope) => {
      const merged = mergeLists(listsRef.current, envelope.lists)

      listsRef.current = merged
      setLists(merged)
    })

    return unsubscribe
  }, [subscribe])

  // Публикуем стартовое состояние, чтобы сервер и другие клиенты
  // получили текущие списки при подключении.
  useEffect(() => {
    publish(listsRef.current)
  }, [publish])

  const commit = useCallback((next: ShoppingList[]) => {
    listsRef.current = next
    setLists(next)
    publish(next)
  }, [publish])

  const getList = useCallback(
    (listId: string) => listsRef.current.find((list) => list.id === listId),
    []
  )

  const mapList = useCallback(
    (listId: string, updater: (list: ShoppingList) => ShoppingList) => {
      const next = listsRef.current.map((list) =>
        list.id === listId ? touch(updater(list)) : list
      )

      commit(next)
    },
    [commit]
  )

  const createList = useCallback((title: string): ShoppingList => {
    const list: ShoppingList = {
      id: createId('list'),
      title,
      ownerId: CURRENT_USER.id,
      members: [{ ...CURRENT_USER, role: 'owner' }],
      items: [],
      updatedAt: new Date().toISOString()
    }

    commit([...listsRef.current, list])

    return list
  }, [commit])

  const renameList = useCallback(
    (listId: string, title: string) => mapList(listId, (list) => ({ ...list, title })),
    [mapList]
  )

  const removeList = useCallback((listId: string) => {
    commit(listsRef.current.filter((list) => list.id !== listId))
  }, [commit])

  const addItem = useCallback(
    (listId: string, title: string, quantity: number) =>
      mapList(listId, (list) => ({
        ...list,
        items: [...list.items, { id: createId('item'), title, quantity, done: false }]
      })),
    [mapList]
  )

  const toggleItem = useCallback(
    (listId: string, itemId: string) =>
      mapList(listId, (list) => ({
        ...list,
        items: list.items.map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item
        )
      })),
    [mapList]
  )

  const removeItem = useCallback(
    (listId: string, itemId: string) =>
      mapList(listId, (list) => ({
        ...list,
        items: list.items.filter((item) => item.id !== itemId)
      })),
    [mapList]
  )

  const addMember = useCallback(
    (listId: string, name: string, email: string, role: MemberRole) =>
      mapList(listId, (list) => ({
        ...list,
        members: [...list.members, { id: createId('user'), name, email, role }]
      })),
    [mapList]
  )

  const removeMember = useCallback(
    (listId: string, memberId: string) =>
      mapList(listId, (list) => ({
        ...list,
        members: list.members.filter((member) => member.id !== memberId)
      })),
    [mapList]
  )

  const value = useMemo<ListsContextValue>(() => ({
    lists,
    getList,
    createList,
    renameList,
    removeList,
    addItem,
    toggleItem,
    removeItem,
    addMember,
    removeMember
  }), [
    lists,
    getList,
    createList,
    renameList,
    removeList,
    addItem,
    toggleItem,
    removeItem,
    addMember,
    removeMember
  ])

  return <ListsContext.Provider value={value}>{children}</ListsContext.Provider>
}
