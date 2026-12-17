import { Avatar, Button, Card, PageHeader, colors, fontSizes, spacing } from '@shopping-list/shared'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../auth/AuthContext'
import { ROUTES } from '../config/appConfig'
import { useLists } from '../lists/ListsContext'

export function ProfilePage() {
  const { user, logout } = useAuth()
  const { lists } = useLists()
  const navigate = useNavigate()

  const ownedLists = lists.filter((list) => list.ownerId === user?.id)

  const handleLogout = (): void => {
    logout()
    navigate(ROUTES.home)
  }

  return (
    <>
      <PageHeader title="Профиль" subtitle="Информация об учётной записи" />
      <Card title="Учётная запись">
        <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
          <Avatar name={user?.name ?? 'Гость'} size="large" tone="info" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: fontSizes.lg, color: colors.text }}>{user?.name ?? 'Гость'}</span>
            <span style={{ fontSize: fontSizes.md, color: colors.textMuted }}>{user?.email ?? '—'}</span>
          </div>
        </div>
        <p style={{ margin: 0, fontSize: fontSizes.md, color: colors.textMuted }}>
          Вы владелец {ownedLists.length} из {lists.length} списков.
        </p>
      </Card>
      <Card title="Действия">
        <Button variant="danger" onClick={handleLogout}>
          Выйти из аккаунта
        </Button>
      </Card>
    </>
  )
}
