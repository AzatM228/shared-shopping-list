import { useState } from 'react'

import {
  Avatar,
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
import { Link, useParams } from 'react-router-dom'

import { ROUTES } from '../config/appConfig'
import { useLists } from '../lists/ListsContext'

import type { MemberRole } from '../types'
import type { Tone } from '@shopping-list/shared'

const ROLE_LABEL: Record<MemberRole, string> = {
  owner: 'Владелец',
  editor: 'Редактор',
  viewer: 'Наблюдатель'
}

const ROLE_TONE: Record<MemberRole, Tone> = {
  owner: 'success',
  editor: 'info',
  viewer: 'neutral'
}

export function ListMembersPage() {
  const { listId = '' } = useParams<{ listId: string }>()
  const { getList, addMember, removeMember } = useLists()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const list = getList(listId)

  if (!list) {
    return (
      <EmptyState
        title="Список не найден"
        description="Невозможно показать участников: список не существует."
        action={
          <Link to={ROUTES.lists} style={{ textDecoration: 'none' }}>
            <Button variant="secondary">Вернуться к спискам</Button>
          </Link>
        }
      />
    )
  }

  const handleInvite = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault()

    if (name.trim().length === 0 || email.trim().length === 0) {
      return
    }

    addMember(list.id, name.trim(), email.trim(), 'editor')
    setName('')
    setEmail('')
  }

  return (
    <>
      <PageHeader
        title="Участники списка"
        subtitle={list.title}
        actions={
          <Link to={ROUTES.listDetail(list.id)} style={{ textDecoration: 'none' }}>
            <Button variant="secondary">К списку</Button>
          </Link>
        }
      />
      <Card title="Пригласить участника">
        <form
          onSubmit={handleInvite}
          style={{ display: 'flex', gap: spacing.sm, alignItems: 'flex-end', flexWrap: 'wrap' }}
        >
          <div style={{ flex: 1, minWidth: 180 }}>
            <Input
              label="Имя"
              placeholder="Мария Сидорова"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div style={{ flex: 1, minWidth: 180 }}>
            <Input
              label="Email"
              type="email"
              placeholder="maria@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <Button type="submit">Пригласить</Button>
        </form>
      </Card>
      <Card title="Текущие участники" subtitle={`Всего: ${list.members.length}`}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: spacing.sm }}>
          {list.members.map((member) => (
            <li
              key={member.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing.sm,
                paddingBottom: spacing.sm,
                borderBottom: `1px solid ${colors.border}`
              }}
            >
              <Avatar name={member.name} size="small" tone={ROLE_TONE[member.role]} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: fontSizes.md, color: colors.text }}>{member.name}</span>
                <span style={{ fontSize: fontSizes.sm, color: colors.textMuted }}>{member.email}</span>
              </div>
              <Badge tone={ROLE_TONE[member.role]} style={{ marginLeft: 'auto' }}>
                {ROLE_LABEL[member.role]}
              </Badge>
              {member.role !== 'owner' ? (
                <button
                  type="button"
                  onClick={() => removeMember(list.id, member.id)}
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
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}
