import { render, screen } from '@testing-library/react'

import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('отображает заголовок и подзаголовок', () => {
    render(<PageHeader title="Мои списки" subtitle="Все активные списки покупок" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Мои списки' })).toBeInTheDocument()
    expect(screen.getByText('Все активные списки покупок')).toBeInTheDocument()
  })

  it('отображает блок действий', () => {
    render(
      <PageHeader
        title="Списки"
        actions={<button type="button">Создать список</button>}
      />
    )

    expect(screen.getByRole('button', { name: 'Создать список' })).toBeInTheDocument()
  })

  it('работает без подзаголовка и действий', () => {
    render(<PageHeader title="Профиль" />)

    expect(screen.getByRole('heading', { level: 1, name: 'Профиль' })).toBeInTheDocument()
  })
})
