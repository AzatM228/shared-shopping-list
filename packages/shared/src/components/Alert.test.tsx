import { render, screen } from '@testing-library/react'

import { Alert } from './Alert'

describe('Alert', () => {
  it('отображает заголовок и текст', () => {
    render(<Alert title="Внимание">Список пуст</Alert>)

    expect(screen.getByText('Внимание')).toBeInTheDocument()
    expect(screen.getByText('Список пуст')).toBeInTheDocument()
  })

  it('использует информационный тон по умолчанию', () => {
    render(<Alert>Подсказка</Alert>)

    expect(screen.getByRole('note')).toHaveAttribute('data-tone', 'info')
  })

  it('для опасного тона использует роль alert', () => {
    render(<Alert tone="danger" title="Ошибка">Не удалось сохранить</Alert>)

    expect(screen.getByRole('alert')).toHaveAttribute('data-tone', 'danger')
    expect(screen.getByRole('alert')).toHaveStyle({ borderLeft: '4px solid #c53030' })
  })

  it('для предупреждения использует роль alert', () => {
    render(<Alert tone="warning">Проверьте соединение</Alert>)

    expect(screen.getByRole('alert')).toHaveAttribute('data-tone', 'warning')
  })
})
