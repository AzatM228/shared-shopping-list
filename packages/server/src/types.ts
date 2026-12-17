export type MemberRole = 'owner' | 'editor' | 'viewer'

export interface Member {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly role: MemberRole
}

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
  members: Member[]
  items: ShoppingItem[]
  updatedAt: string
}

export type ClientMessage =
  | { readonly type: 'join', readonly listId: string, readonly userId: string }
  | { readonly type: 'leave', readonly listId: string }
  | { readonly type: 'item:add', readonly listId: string, readonly title: string, readonly quantity: number }
  | { readonly type: 'item:toggle', readonly listId: string, readonly itemId: string, readonly done: boolean }
  | { readonly type: 'item:remove', readonly listId: string, readonly itemId: string }
  | { readonly type: 'lists:hello', readonly senderId: string, readonly lists: ShoppingList[] }
  | { readonly type: 'lists:state', readonly senderId: string, readonly lists: ShoppingList[] }

export type ServerMessage =
  | { readonly type: 'welcome', readonly clientId: string }
  | { readonly type: 'list:snapshot', readonly list: ShoppingList }
  | { readonly type: 'list:updated', readonly list: ShoppingList }
  | { readonly type: 'lists:state', readonly senderId: string, readonly lists: ShoppingList[] }
  | { readonly type: 'error', readonly message: string }
