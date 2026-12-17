import { Badge } from '@shopping-list/shared'

import { useRealtime } from './RealtimeContext'

import type { SyncStatus } from './RealtimeClient'
import type { Tone } from '@shopping-list/shared'

const STATUS_TONE: Record<SyncStatus, Tone> = {
  connecting: 'warning',
  connected: 'success',
  disconnected: 'danger',
  local: 'info'
}

const STATUS_LABEL: Record<SyncStatus, string> = {
  connecting: 'Подключение…',
  connected: 'Синхронизировано',
  disconnected: 'Нет связи',
  local: 'Локальная синхронизация'
}

export function SyncStatusIndicator() {
  const { status, clientId } = useRealtime()

  return (
    <span data-testid="sync-status" title={`Клиент: ${clientId}`}>
      <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
    </span>
  )
}
