import { colors, spacing } from '@shopping-list/shared'
import { Outlet } from 'react-router-dom'

import { AppHeader } from './AppHeader'
import { SidebarNav } from './SidebarNav'

export function AppLayout() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: colors.background
      }}
    >
      <AppHeader />
      <div style={{ display: 'flex', flex: 1, alignItems: 'stretch' }}>
        <aside
          style={{
            width: 220,
            flexShrink: 0,
            padding: spacing.md,
            backgroundColor: colors.surface,
            borderRight: `1px solid ${colors.border}`
          }}
        >
          <SidebarNav />
        </aside>
        <main style={{ flex: 1, padding: spacing.lg, display: 'flex', flexDirection: 'column', gap: spacing.lg }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
