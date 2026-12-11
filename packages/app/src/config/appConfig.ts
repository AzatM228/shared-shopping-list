export const ROUTES = {
  home: '/',
  login: '/login',
  lists: '/lists',
  listDetail: (listId: string): string => `/lists/${listId}`,
  listMembers: (listId: string): string => `/lists/${listId}/members`,
  profile: '/profile',
  settings: '/settings'
} as const

// Значение подставляется сборщиком (Vite) из переменной окружения
// VITE_REALTIME_URL. В тестах переменная не определена — используется
// адрес, вычисленный из адреса открытой страницы.
declare const __REALTIME_URL__: string | undefined

const DEFAULT_REALTIME_PORT = 4000

/**
 * Определяет адрес WebSocket-сервера синхронизации общих списков.
 *
 * Приоритет — переменная окружения `VITE_REALTIME_URL`. Если она не задана,
 * адрес выводится из адреса открытой страницы, чтобы приложение работало
 * с любого компьютера в локальной сети (например, `ws://192.168.1.50:4000`).
 * Возвращает `null`, если адрес определить нельзя — тогда используется
 * локальная синхронизация через BroadcastChannel.
 */
export const resolveRealtimeUrl = (): string | null => {
  const configured = typeof __REALTIME_URL__ === 'string' ? __REALTIME_URL__.trim() : ''

  if (configured.length > 0) {
    return configured
  }

  if (typeof window === 'undefined' || !window.location.hostname) {
    return null
  }

  const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws'

  return `${scheme}://${window.location.hostname}:${DEFAULT_REALTIME_PORT}`
}
