import { Avatar, Button, colors, fontSizes, spacing } from '@shopping-list/shared'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../../auth/AuthContext'
import { ROUTES } from '../../config/appConfig'
import { SyncStatusIndicator } from '../../realtime/SyncStatusIndicator'

export function AppHeader() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = (): void => {
    logout()
    navigate(ROUTES.login)
  }

  return (
    <header
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
        padding: `${spacing.md}px ${spacing.lg}px`,
        backgroundColor: colors.surface,
        borderBottom: `1px solid ${colors.border}`
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
        <Link
          to={ROUTES.home}
          style={{ fontSize: fontSizes.lg, fontWeight: 700, color: colors.text, textDecoration: 'none' }}
        >
          Список покупок
        </Link>
        <SyncStatusIndicator />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
        {isAuthenticated && user ? (
          <>
            <Avatar name={user.name} size="small" tone="info" />
            <span style={{ fontSize: fontSizes.md, color: colors.text }}>{user.name}</span>
            <Button variant="secondary" size="small" onClick={handleLogout}>
              Выйти
            </Button>
          </>
        ) : (
          <Link to={ROUTES.login} style={{ textDecoration: 'none' }}>
            <Button size="small">Вход</Button>
          </Link>
        )}
      </div>
    </header>
  )
}
