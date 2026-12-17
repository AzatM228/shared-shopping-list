import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Input } from './Input'

describe('Input', () => {
  it('связывает подпись и поле ввода', () => {
    render(<Input label="Название" />)

    expect(screen.getByLabelText('Название')).toBeInTheDocument()
  })

  it('выводит подсказку, когда нет ошибки', () => {
    render(<Input label="Товар" hint="Например, молоко" />)

    expect(screen.getByText('Например, молоко')).toBeInTheDocument()
  })

  it('выводит ошибку вместо подсказки и помечает aria-invalid', () => {
    render(<Input label="Товар" error="Поле обязательно" hint="Подсказка" />)

    expect(screen.getByRole('alert')).toHaveTextContent('Поле обязательно')
    expect(screen.getByLabelText('Товар')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByText('Подсказка')).not.toBeInTheDocument()
  })

  it('обрабатывает ввод символов', async () => {
    const handleChange = jest.fn()

    render(<Input label="Поиск" onChange={handleChange} />)

    await userEvent.type(screen.getByLabelText('Поиск'), 'a')

    expect(handleChange).toHaveBeenCalled()
  })

  it('использует переданный идентификатор', () => {
    render(<Input label="Цена" id="price" />)

    expect(screen.getByLabelText('Цена')).toHaveAttribute('id', 'price')
  })

  it('поддерживает неактивное состояние', () => {
    render(<Input label="Цена" disabled />)

    expect(screen.getByLabelText('Цена')).toBeDisabled()
  })
})
