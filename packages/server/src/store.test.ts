import { ShoppingListStore } from './store.js'

import type { ShoppingList } from './types.js'

describe('ShoppingListStore', () => {
  it('создаёт список с владельцем в участниках', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Продукты', ownerId: 'user-1' })

    expect(list.title).toBe('Продукты')
    expect(list.ownerId).toBe('user-1')
    expect(list.members).toEqual([{ id: 'user-1', name: 'user-1', email: '', role: 'owner' }])
    expect(list.items).toEqual([])
    expect(typeof list.updatedAt).toBe('string')
  })

  it('возвращает список по идентификатору', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Дача', ownerId: 'user-1' })

    expect(store.get(list.id)).toBe(list)
    expect(store.get('unknown')).toBeUndefined()
  })

  it('возвращает все созданные списки', () => {
    const store = new ShoppingListStore()

    store.create({ title: 'Первый', ownerId: 'user-1' })
    store.create({ title: 'Второй', ownerId: 'user-1' })

    expect(store.list()).toHaveLength(2)
  })

  it('добавляет товар в список', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Продукты', ownerId: 'user-1' })
    const item = store.addItem(list.id, { title: 'Молоко', quantity: 2 })

    expect(item).toMatchObject({ title: 'Молоко', quantity: 2, done: false })
    expect(store.get(list.id)?.items).toHaveLength(1)
  })

  it('не добавляет товар в неизвестный список', () => {
    const store = new ShoppingListStore()

    expect(store.addItem('unknown', { title: 'Молоко', quantity: 1 })).toBeUndefined()
  })

  it('переключает статус товара', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Продукты', ownerId: 'user-1' })
    const item = store.addItem(list.id, { title: 'Хлеб', quantity: 1 })

    expect(item).toBeDefined()

    const toggled = store.toggleItem(list.id, item?.id ?? '', true)

    expect(toggled?.done).toBe(true)
  })

  it('возвращает undefined при переключении неизвестного товара', () => {
    const store = new ShoppingListStore()

    expect(store.toggleItem('unknown', 'item', true)).toBeUndefined()
  })

  it('удаляет товар из списка', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Продукты', ownerId: 'user-1' })
    const item = store.addItem(list.id, { title: 'Сыр', quantity: 1 })

    expect(store.removeItem(list.id, item?.id ?? '')).toBe(true)
    expect(store.get(list.id)?.items).toHaveLength(0)
  })

  it('возвращает false при удалении неизвестного товара или списка', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Продукты', ownerId: 'user-1' })

    expect(store.removeItem(list.id, 'unknown')).toBe(false)
    expect(store.removeItem('unknown', 'unknown')).toBe(false)
  })

  it('добавляет участника без дублей', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Продукты', ownerId: 'user-1' })

    store.addMember(list.id, 'user-2')
    store.addMember(list.id, 'user-2')

    expect(store.get(list.id)?.members.map((member) => member.id)).toEqual(['user-1', 'user-2'])
  })

  it('возвращает undefined при добавлении участника в неизвестный список', () => {
    const store = new ShoppingListStore()

    expect(store.addMember('unknown', 'user-2')).toBeUndefined()
  })

  it('объединяет присланное состояние с хранилищем', () => {
    const store = new ShoppingListStore()
    const incoming: ShoppingList = {
      id: 'list-1',
      title: 'Продукты',
      ownerId: 'user-1',
      members: [{ id: 'user-1', name: 'Иван', email: 'ivan@example.com', role: 'owner' }],
      items: [{ id: 'item-1', title: 'Молоко', quantity: 1, done: false }],
      updatedAt: '2026-03-01T10:00:00.000Z'
    }

    const merged = store.mergeState([incoming])

    expect(merged).toHaveLength(1)
    expect(store.get('list-1')?.title).toBe('Продукты')
  })

  it('оставляет более свежую версию списка при объединении', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Старое', ownerId: 'user-1' })
    const stale: ShoppingList = { ...list, title: 'Устаревшее', updatedAt: '2020-01-01T00:00:00.000Z' }

    store.mergeState([stale])

    expect(store.get(list.id)?.title).toBe('Старое')
  })
})
