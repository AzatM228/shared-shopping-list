import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('передаёт новое состояние при клике по подписи', async () => {
    const handleChange = jest.fn()

    render(<Checkbox checked={false} onChange={handleChange} label="Молоко" />)

    await userEvent.click(screen.getByLabelText('Молоко'))

    expect(handleChange).toHaveBeenCalledWith(true)
  })

  it('отображает отмеченное состояние', () => {
    render(<Checkbox checked onChange={() => undefined} label="Хлеб" />)

    expect(screen.getByLabelText('Хлеб')).toBeChecked()
  })

  it('работает без подписи', () => {
    const { container } = render(<Checkbox checked={false} onChange={() => undefined} />)

    expect(container.querySelector('input[type="checkbox"]')).toBeInTheDocument()
  })

  it('поддерживает неактивное состояние', () => {
    render(<Checkbox checked={false} onChange={() => undefined} label="Соль" disabled />)

    expect(screen.getByLabelText('Соль')).toBeDisabled()
  })

  it('использует внешний идентификатор', () => {
    render(<Checkbox checked={false} onChange={() => undefined} label="Сахар" id="sugar" />)

    expect(screen.getByLabelText('Сахар')).toHaveAttribute('id', 'sugar')
  })
})
