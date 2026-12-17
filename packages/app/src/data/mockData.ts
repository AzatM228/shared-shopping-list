import type { ShoppingList, User } from '../types'

export const CURRENT_USER: User = {
  id: 'user-1',
  name: 'Иван Петров',
  email: 'ivan@example.com'
}

export const createInitialLists = (): ShoppingList[] => [
  {
    id: 'list-1',
    title: 'Продукты на неделю',
    ownerId: 'user-1',
    members: [
      { id: 'user-1', name: 'Иван Петров', email: 'ivan@example.com', role: 'owner' },
      { id: 'user-2', name: 'Мария Сидорова', email: 'maria@example.com', role: 'editor' }
    ],
    items: [
      { id: 'item-1', title: 'Молоко', quantity: 2, done: false },
      { id: 'item-2', title: 'Хлеб', quantity: 1, done: true }
    ],
    updatedAt: '2026-01-01T10:00:00.000Z'
  },
  {
    id: 'list-2',
    title: 'Дача',
    ownerId: 'user-1',
    members: [
      { id: 'user-1', name: 'Иван Петров', email: 'ivan@example.com', role: 'owner' }
    ],
    items: [],
    updatedAt: '2026-01-02T10:00:00.000Z'
  }
]
