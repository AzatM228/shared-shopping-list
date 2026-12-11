import '@testing-library/jest-dom'

// В юнит-тестах используется локальная синхронизация (BroadcastChannel),
// чтобы компоненты не открывали реальные WebSocket-соединения.
;(globalThis as { WebSocket?: unknown }).WebSocket = undefined
