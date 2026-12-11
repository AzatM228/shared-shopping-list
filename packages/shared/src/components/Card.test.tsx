import { render, screen } from '@testing-library/react'

import { Card } from './Card'

describe('Card', () => {
  it('отображает заголовок, подзаголовок и содержимое', () => {
    render(
      <Card title="Список покупок" subtitle="5 позиций">
        <p>Содержимое карточки</p>
      </Card>
    )

    expect(screen.getByRole('heading', { name: 'Список покупок' })).toBeInTheDocument()
    expect(screen.getByText('5 позиций')).toBeInTheDocument()
    expect(screen.getByText('Содержимое карточки')).toBeInTheDocument()
  })

  it('отображает нижний колонтитул', () => {
    render(<Card footer={<button type="button">Открыть</button>}>Тело</Card>)

    expect(screen.getByRole('button', { name: 'Открыть' })).toBeInTheDocument()
  })

  it('работает без заголовка и колонтитула', () => {
    render(<Card>Только содержимое</Card>)

    expect(screen.getByText('Только содержимое')).toBeInTheDocument()
  })

  it('отображает только подзаголовок, если заголовок не задан', () => {
    render(<Card subtitle="Описание">Тело</Card>)

    expect(screen.getByText('Описание')).toBeInTheDocument()
  })
})
