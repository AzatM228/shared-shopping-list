import { colors, fontSizes, radius, spacing } from '@shopping-list/shared'
import { NavLink } from 'react-router-dom'

import { ROUTES } from '../../config/appConfig'

interface NavItem {
  readonly to: string
  readonly label: string
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: ROUTES.home, label: 'Главная' },
  { to: ROUTES.lists, label: 'Списки' },
  { to: ROUTES.profile, label: 'Профиль' },
  { to: ROUTES.settings, label: 'Настройки' }
]

export function SidebarNav() {
  return (
    <nav
      aria-label="Основная навигация"
      style={{ display: 'flex', flexDirection: 'column', gap: spacing.xs }}
    >
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === ROUTES.home}
          style={({ isActive }) => ({
            padding: `${spacing.sm}px ${spacing.md}px`,
            borderRadius: radius.md,
            fontSize: fontSizes.md,
            fontWeight: 600,
            textDecoration: 'none',
            color: isActive ? colors.surface : colors.text,
            backgroundColor: isActive ? colors.primary : 'transparent'
          })}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
