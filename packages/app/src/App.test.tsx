import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { App } from './App'

const renderAt = (path: string) => {
  window.history.pushState({}, '', path)

  return render(<App />)
}

describe('App', () => {
  it('отображает главную страницу', () => {
    renderAt('/')

    expect(screen.getByRole('heading', { name: 'Общий список покупок' })).toBeInTheDocument()
  })

  it('показывает индикатор синхронизации из библиотеки общих компонентов', () => {
    renderAt('/')

    expect(screen.getByTestId('sync-status')).toBeInTheDocument()
  })

  it('перенаправляет с защищённого маршрута на страницу входа', () => {
    renderAt('/lists')

    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument()
  })

  it('после входа открывает страницу списков', async () => {
    const user = userEvent.setup()

    renderAt('/login')

    await user.type(screen.getByLabelText('Email'), 'ivan@example.com')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(screen.getByRole('heading', { name: 'Списки покупок' })).toBeInTheDocument()
  })

  it('показывает страницу 404 для неизвестного маршрута', () => {
    renderAt('/unknown-path')

    expect(screen.getByRole('heading', { name: 'Страница не найдена' })).toBeInTheDocument()
  })
})
