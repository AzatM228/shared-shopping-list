export interface ShoppingItem {
  id: string
  title: string
  quantity: number
  done: boolean
}

export interface ShoppingList {
  id: string
  title: string
  ownerId: string
  members: string[]
  items: ShoppingItem[]
  updatedAt: string
}

export type ClientMessage =
  | { readonly type: 'join', readonly listId: string, readonly userId: string }
  | { readonly type: 'leave', readonly listId: string }
  | { readonly type: 'item:add', readonly listId: string, readonly title: string, readonly quantity: number }
  | { readonly type: 'item:toggle', readonly listId: string, readonly itemId: string, readonly done: boolean }
  | { readonly type: 'item:remove', readonly listId: string, readonly itemId: string }

export type ServerMessage =
  | { readonly type: 'welcome', readonly clientId: string }
  | { readonly type: 'list:snapshot', readonly list: ShoppingList }
  | { readonly type: 'list:updated', readonly list: ShoppingList }
  | { readonly type: 'error', readonly message: string }
