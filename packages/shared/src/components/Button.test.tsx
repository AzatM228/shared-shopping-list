import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Button } from './Button'

describe('Button', () => {
  it('отображает дочерний текст', () => {
    render(<Button>Добавить</Button>)

    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument()
  })

  it('вызывает onClick при клике', async () => {
    const handleClick = jest.fn()

    render(<Button onClick={handleClick}>Купить</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Купить' }))

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('блокирует кнопку и помечает aria-busy в состоянии загрузки', async () => {
    const handleClick = jest.fn()

    render(<Button loading onClick={handleClick}>Сохранить</Button>)

    const button = screen.getByRole('button', { name: 'Сохранить' })

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')

    await userEvent.click(button)
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('не вызывает onClick при disabled', async () => {
    const handleClick = jest.fn()

    render(<Button disabled onClick={handleClick}>Стоп</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Стоп' }))

    expect(handleClick).not.toHaveBeenCalled()
  })

  it('растягивает кнопку на всю ширину', () => {
    render(<Button fullWidth>Широко</Button>)

    expect(screen.getByRole('button', { name: 'Широко' })).toHaveStyle({ width: '100%' })
  })

  it('поддерживает второстепенный вариант и крупный размер', () => {
    render(<Button variant="secondary" size="large">Отмена</Button>)

    expect(screen.getByRole('button', { name: 'Отмена' })).toBeInTheDocument()
  })

  it('поддерживает опасный вариант и малый размер', () => {
    render(<Button variant="danger" size="small">Удалить</Button>)

    expect(screen.getByRole('button', { name: 'Удалить' })).toBeInTheDocument()
  })

  it('позволяет переопределить тип кнопки и стили', () => {
    render(<Button type="submit" style={{ marginTop: 4 }}>Отправить</Button>)

    const button = screen.getByRole('button', { name: 'Отправить' })

    expect(button).toHaveAttribute('type', 'submit')
    expect(button).toHaveStyle({ marginTop: '4px' })
  })
})
