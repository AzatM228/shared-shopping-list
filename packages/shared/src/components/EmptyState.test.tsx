import { render, screen } from '@testing-library/react'

import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('отображает заголовок', () => {
    render(<EmptyState title="Нет списков" />)

    expect(screen.getByRole('heading', { name: 'Нет списков' })).toBeInTheDocument()
  })

  it('отображает описание и действие', () => {
    render(
      <EmptyState
        title="Нет товаров"
        description="Добавьте первый товар"
        action={<button type="button">Добавить</button>}
      />
    )

    expect(screen.getByText('Добавьте первый товар')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument()
  })

  it('не отображает описание, если оно не передано', () => {
    const { container } = render(<EmptyState title="Пусто" />)

    expect(container.querySelectorAll('p')).toHaveLength(0)
  })
})
