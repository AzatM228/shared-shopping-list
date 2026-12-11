export interface ShoppingItem {
  id: string
  title: string
  quantity: number
  done: boolean
}

export type MemberRole = 'owner' | 'editor' | 'viewer'

export interface Member {
  id: string
  name: string
  email: string
  role: MemberRole
}

export interface ShoppingList {
  id: string
  title: string
  ownerId: string
  members: Member[]
  items: ShoppingItem[]
  updatedAt: string
}

export interface User {
  id: string
  name: string
  email: string
}
