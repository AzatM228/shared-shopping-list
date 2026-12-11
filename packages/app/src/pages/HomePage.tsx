import { Badge, Button, Card, PageHeader, colors, fontSizes, spacing } from '@shopping-list/shared'
import { Link } from 'react-router-dom'

import { useAuth } from '../auth/AuthContext'
import { ROUTES } from '../config/appConfig'
import { useLists } from '../lists/ListsContext'

export function HomePage() {
  const { isAuthenticated, user } = useAuth()
  const { lists } = useLists()

  const totalItems = lists.reduce((sum, list) => sum + list.items.length, 0)

  return (
    <>
      <PageHeader
        title="Общий список покупок"
        subtitle="Совместное ведение и синхронизация в реальном времени на Node.js"
        actions={
          isAuthenticated ? (
            <Link to={ROUTES.lists} style={{ textDecoration: 'none' }}>
              <Button>Перейти к спискам</Button>
            </Link>
          ) : (
            <Link to={ROUTES.login} style={{ textDecoration: 'none' }}>
              <Button>Войти</Button>
            </Link>
          )
        }
      />
      <Card title="Как это работает">
        <p style={{ margin: 0, fontSize: fontSizes.md, color: colors.textMuted }}>
          Создавайте списки покупок, приглашайте участников и отмечайте купленные товары.
          Изменения мгновенно появляются у всех участников благодаря синхронизации в реальном времени.
        </p>
      </Card>
      <Card
        title="Ваш обзор"
        subtitle={isAuthenticated && user ? `Вы вошли как ${user.name}` : 'Вы просматриваете демо-данные'}
      >
        <div style={{ display: 'flex', gap: spacing.md, flexWrap: 'wrap' }}>
          <Badge tone="info">Списков: {lists.length}</Badge>
          <Badge tone="success">Товаров: {totalItems}</Badge>
          <Badge tone="neutral">Синхронизация: включена</Badge>
        </div>
      </Card>
    </>
  )
}
