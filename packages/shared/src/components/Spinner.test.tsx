import { render, screen } from '@testing-library/react'

import { Spinner } from './Spinner'

describe('Spinner', () => {
  it('отображает подпись по умолчанию и имеет роль status', () => {
    render(<Spinner />)

    expect(screen.getByRole('status')).toHaveTextContent('Загрузка…')
  })

  it('отображает пользовательскую подпись', () => {
    render(<Spinner label="Синхронизация…" />)

    expect(screen.getByText('Синхронизация…')).toBeInTheDocument()
  })

  it('поддерживает малый размер', () => {
    render(<Spinner size="small" />)

    expect(screen.getByTestId('spinner-circle')).toHaveStyle({ width: '16px', height: '16px' })
  })

  it('поддерживает крупный размер', () => {
    render(<Spinner size="large" />)

    expect(screen.getByTestId('spinner-circle')).toHaveStyle({ width: '36px', height: '36px' })
  })
})
