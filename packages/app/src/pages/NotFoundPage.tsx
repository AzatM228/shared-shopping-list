import { Button, EmptyState } from '@shopping-list/shared'
import { Link } from 'react-router-dom'

import { ROUTES } from '../config/appConfig'

export function NotFoundPage() {
  return (
    <EmptyState
      title="Страница не найдена"
      description="Запрошенный маршрут не существует в приложении."
      action={
        <Link to={ROUTES.home} style={{ textDecoration: 'none' }}>
          <Button>На главную</Button>
        </Link>
      }
    />
  )
}
