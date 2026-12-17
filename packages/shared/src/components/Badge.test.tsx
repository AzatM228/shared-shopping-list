import { render, screen } from '@testing-library/react'

import { Badge } from './Badge'

describe('Badge', () => {
  it('отображает содержимое', () => {
    render(<Badge>Новое</Badge>)

    expect(screen.getByText('Новое')).toBeInTheDocument()
  })

  it('по умолчанию использует нейтральный тон', () => {
    render(<Badge>Черновик</Badge>)

    expect(screen.getByText('Черновик')).toHaveAttribute('data-tone', 'neutral')
  })

  it('применяет указанный тон', () => {
    render(<Badge tone="success">Готово</Badge>)

    expect(screen.getByText('Готово')).toHaveAttribute('data-tone', 'success')
  })

  it('принимает дополнительные стили', () => {
    render(<Badge tone="danger" style={{ marginLeft: 8 }}>Ошибка</Badge>)

    expect(screen.getByText('Ошибка')).toHaveStyle({ marginLeft: '8px' })
  })
})
