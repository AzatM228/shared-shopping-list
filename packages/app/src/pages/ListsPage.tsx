import { useState } from 'react'

import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  colors,
  fontSizes,
  spacing
} from '@shopping-list/shared'
import { Link, useNavigate } from 'react-router-dom'

import { ROUTES } from '../config/appConfig'
import { useLists, summarizeProgress } from '../lists/ListsContext'

export function ListsPage() {
  const { lists, createList } = useLists()
  const [title, setTitle] = useState('')
  const navigate = useNavigate()

  const handleCreate = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault()

    if (title.trim().length === 0) {
      return
    }

    const list = createList(title.trim())

    setTitle('')
    navigate(ROUTES.listDetail(list.id))
  }

  return (
    <>
      <PageHeader title="Списки покупок" subtitle="Управляйте списками и приглашайте участников" />
      <Card title="Новый список">
        <form
          onSubmit={handleCreate}
          style={{ display: 'flex', gap: spacing.sm, alignItems: 'flex-end', flexWrap: 'wrap' }}
        >
          <div style={{ flex: 1, minWidth: 220 }}>
            <Input
              label="Название списка"
              placeholder="Например, «Продукты на выходные»"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <Button type="submit">Создать</Button>
        </form>
      </Card>
      {lists.length === 0 ? (
        <EmptyState
          title="Пока нет списков"
          description="Создайте первый список покупок, чтобы начать совместную работу."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
          {lists.map((list) => (
            <Card
              key={list.id}
              title={<Link to={ROUTES.listDetail(list.id)} style={{ color: colors.text }}>{list.title}</Link>}
              subtitle={`Участников: ${list.members.length} · Товаров: ${list.items.length}`}
              footer={
                <>
                  <Badge tone="info">Готово: {summarizeProgress(list)}%</Badge>
                  <span style={{ fontSize: fontSizes.sm, color: colors.textMuted }}>
                    Обновлено: {new Date(list.updatedAt).toLocaleString('ru-RU')}
                  </span>
                  <Link to={ROUTES.listMembers(list.id)} style={{ marginLeft: 'auto', textDecoration: 'none' }}>
                    <Button variant="secondary" size="small">
                      Участники
                    </Button>
                  </Link>
                </>
              }
            />
          ))}
        </div>
      )}
    </>
  )
}
