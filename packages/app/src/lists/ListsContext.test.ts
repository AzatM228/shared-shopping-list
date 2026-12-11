import { mergeLists, summarizeProgress } from './ListsContext'

import type { ShoppingList } from '../types'

const createList = (overrides: Partial<ShoppingList>): ShoppingList => ({
  id: 'list-1',
  title: 'Список',
  ownerId: 'user-1',
  members: [],
  items: [],
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides
})

describe('summarizeProgress', () => {
  it('возвращает 0 для пустого списка', () => {
    expect(summarizeProgress(createList({ items: [] }))).toBe(0)
  })

  it('считает процент выполненных товаров', () => {
    const list = createList({
      items: [
        { id: 'item-1', title: 'Молоко', quantity: 1, done: true },
        { id: 'item-2', title: 'Хлеб', quantity: 1, done: false }
      ]
    })

    expect(summarizeProgress(list)).toBe(50)
  })
})

describe('mergeLists', () => {
  it('добавляет новые списки из входящего состояния', () => {
    const merged = mergeLists([], [createList({ id: 'list-2' })])

    expect(merged).toHaveLength(1)
    expect(merged[0].id).toBe('list-2')
  })

  it('оставляет более свежую версию списка', () => {
    const current = [createList({ title: 'Старое', updatedAt: '2026-01-01T00:00:00.000Z' })]
    const incoming = [createList({ title: 'Новое', updatedAt: '2026-02-01T00:00:00.000Z' })]

    const merged = mergeLists(current, incoming)

    expect(merged).toHaveLength(1)
    expect(merged[0].title).toBe('Новое')
  })
})
