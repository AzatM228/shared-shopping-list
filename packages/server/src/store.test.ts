import { ShoppingListStore } from './store.js'

describe('ShoppingListStore', () => {
  it('создаёт список с владельцем в участниках', () => {
    const store = new ShoppingListStore()
    const list = store.create({ title: 'Продукты', ownerId: 'user-1' })

    expect(list.title).toBe('Продукты')
    expect(list.ownerId).toBe('user-1')
    expect(list.members).toEqual(['user-1'])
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

    expect(store.get(list.id)?.members).toEqual(['user-1', 'user-2'])
  })

  it('возвращает undefined при добавлении участника в неизвестный список', () => {
    const store = new ShoppingListStore()

    expect(store.addMember('unknown', 'user-2')).toBeUndefined()
  })
})
