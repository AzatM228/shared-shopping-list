import { render, screen } from '@testing-library/react'

import { Avatar } from './Avatar'
import { getInitials } from '../utils/initials'

describe('getInitials', () => {
  it('возвращает две первые буквы для одного слова', () => {
    expect(getInitials('Анна')).toBe('АН')
  })

  it('возвращает первые буквы имени и фамилии', () => {
    expect(getInitials('Иван Петров')).toBe('ИП')
  })

  it('возвращает вопросительный знак для пустой строки', () => {
    expect(getInitials('   ')).toBe('?')
  })
})

describe('Avatar', () => {
  it('отображает инициалы и доступное имя', () => {
    render(<Avatar name="Мария Сидорова" />)

    const avatar = screen.getByRole('img', { name: 'Мария Сидорова' })

    expect(avatar).toHaveTextContent('МС')
  })

  it('поддерживает размер и тон', () => {
    render(<Avatar name="Пётр" size="large" tone="success" />)

    expect(screen.getByRole('img', { name: 'Пётр' })).toHaveStyle({
      width: '48px',
      height: '48px'
    })
  })
})
