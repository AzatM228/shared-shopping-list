export const ROUTES = {
  home: '/',
  login: '/login',
  lists: '/lists',
  listDetail: (listId: string): string => `/lists/${listId}`,
  listMembers: (listId: string): string => `/lists/${listId}/members`,
  profile: '/profile',
  settings: '/settings'
} as const

export const DEMO_REALTIME_SERVER_URL = 'ws://localhost:4000'
