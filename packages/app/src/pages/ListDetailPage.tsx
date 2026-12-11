import { useState } from 'react'

import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Input,
  PageHeader,
  colors,
  fontSizes,
  spacing
} from '@shopping-list/shared'
import { Link, useParams } from 'react-router-dom'

import { ROUTES } from '../config/appConfig'
import { summarizeProgress, useLists } from '../lists/ListsContext'

export function ListDetailPage() {
  const { listId = '' } = useParams<{ listId: string }>()
  const { getList, addItem, toggleItem, removeItem } = useLists()
  const [title, setTitle] = useState('')
  const [quantity, setQuantity] = useState('1')

  const list = getList(listId)

  if (!list) {
    return (
      <EmptyState
        title="Список не найден"
        description="Возможно, он был удалён или ссылка неверна."
        action={
          <Link to={ROUTES.lists} style={{ textDecoration: 'none' }}>
            <Button variant="secondary">Вернуться к спискам</Button>
          </Link>
        }
      />
    )
  }

  const handleAdd = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault()

    if (title.trim().length === 0) {
      return
    }

    const parsed = Number.parseInt(quantity, 10)

    addItem(list.id, title.trim(), Number.isNaN(parsed) || parsed < 1 ? 1 : parsed)
    setTitle('')
    setQuantity('1')
  }

  return (
    <>
      <PageHeader
        title={list.title}
        subtitle={`Участников: ${list.members.length} · Готово: ${summarizeProgress(list)}%`}
        actions={
          <Link to={ROUTES.listMembers(list.id)} style={{ textDecoration: 'none' }}>
            <Button variant="secondary">Участники</Button>
          </Link>
        }
      />
      <Card title="Добавить товар">
        <form
          noValidate
          onSubmit={handleAdd}
          style={{ display: 'flex', gap: spacing.sm, alignItems: 'flex-end', flexWrap: 'wrap' }}
        >
          <div style={{ flex: 1, minWidth: 220 }}>
            <Input
              label="Товар"
              placeholder="Например, «Молоко»"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div style={{ width: 120 }}>
            <Input
              label="Кол-во"
              type="number"
              min="1"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </div>
          <Button type="submit">Добавить</Button>
        </form>
      </Card>
      <Card
        title="Товары"
        footer={<Badge tone="success">Куплено: {list.items.filter((item) => item.done).length}</Badge>}
      >
        {list.items.length === 0 ? (
          <Alert tone="info" title="Список пуст">
            Добавьте первый товар, чтобы участники увидели его в реальном времени.
          </Alert>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: spacing.sm }}>
            {list.items.map((item) => (
              <li
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: spacing.sm,
                  paddingBottom: spacing.sm,
                  borderBottom: `1px solid ${colors.border}`
                }}
              >
                <Checkbox
                  checked={item.done}
                  label={`${item.title} — ${item.quantity} шт.`}
                  onChange={() => toggleItem(list.id, item.id)}
                />
                <button
                  type="button"
                  onClick={() => removeItem(list.id, item.id)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: colors.danger,
                    fontSize: fontSizes.sm,
                    cursor: 'pointer'
                  }}
                >
                  Удалить
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
