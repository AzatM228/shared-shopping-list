import { useState } from 'react'

import { Alert, Card, Checkbox, PageHeader, colors, fontSizes, spacing } from '@shopping-list/shared'

import { resolveRealtimeUrl } from '../config/appConfig'
import { useRealtime } from '../realtime/RealtimeContext'

export function SettingsPage() {
  const { status, clientId } = useRealtime()
  const [notify, setNotify] = useState(true)
  const [compact, setCompact] = useState(false)
  const realtimeUrl = resolveRealtimeUrl() ?? 'локальная синхронизация (BroadcastChannel)'

  return (
    <>
      <PageHeader title="Настройки" subtitle="Параметры приложения и синхронизации" />
      <Card title="Синхронизация в реальном времени">
        <ul style={{ margin: 0, paddingLeft: spacing.lg, color: colors.textMuted, fontSize: fontSizes.md }}>
          <li>Статус: {status}</li>
          <li>Идентификатор клиента: {clientId}</li>
          <li>Адрес сервера Node.js: {realtimeUrl}</li>
        </ul>
      </Card>
      <Card title="Интерфейс">
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.sm }}>
          <Checkbox
            checked={notify}
            label="Уведомлять об изменениях списка"
            onChange={setNotify}
          />
          <Checkbox
            checked={compact}
            label="Компактный режим отображения списков"
            onChange={setCompact}
          />
        </div>
      </Card>
      <Alert tone="info" title="Демо-настройки">
        Изменения настроек сохраняются в рамках текущей сессии браузера.
      </Alert>
    </>
  )
}
