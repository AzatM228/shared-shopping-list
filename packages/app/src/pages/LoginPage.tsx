import { useState } from 'react'

import { Alert, Button, Card, Input, PageHeader, spacing } from '@shopping-list/shared'
import { useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../auth/AuthContext'
import { ROUTES } from '../config/appConfig'

interface LocationState {
  readonly from?: string
}

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault()

    if (email.trim().length === 0) {
      setError('Введите email, чтобы продолжить')

      return
    }

    setError('')
    login(email.trim())

    const state = location.state as LocationState | null

    navigate(state?.from ?? ROUTES.lists, { replace: true })
  }

  return (
    <>
      <PageHeader title="Вход" subtitle="Войдите, чтобы управлять общими списками покупок" />
      <Card title="Вход по email">
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: spacing.md, maxWidth: 360 }}
        >
          <Input
            label="Email"
            type="email"
            placeholder="ivan@example.com"
            value={email}
            error={error}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" fullWidth>
            Войти
          </Button>
        </form>
        <Alert tone="info" title="Демо-режим">
          Пароль не требуется: введите любой корректный email, чтобы войти в демонстрационный профиль.
        </Alert>
      </Card>
    </>
  )
}
