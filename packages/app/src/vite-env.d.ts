/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Адрес WebSocket-сервера синхронизации, например `ws://192.168.1.50:4000`.
   * Подставляется сборщиком в глобальную константу `__REALTIME_URL__`.
   * Необязателен: без него адрес выводится из адреса открытой страницы.
   */
  readonly VITE_REALTIME_URL?: string
}
