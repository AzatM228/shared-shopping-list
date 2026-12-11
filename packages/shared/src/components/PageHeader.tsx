import type { CSSProperties, ReactNode } from 'react'

import { colors, fontSizes, spacing } from '../theme'

export interface PageHeaderProps {
  readonly title: string
  readonly subtitle?: string
  readonly actions?: ReactNode
  readonly style?: CSSProperties
}

export function PageHeader({ title, subtitle, actions, style }: PageHeaderProps) {
  return (
    <header
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
        paddingBottom: spacing.md,
        borderBottom: `1px solid ${colors.border}`,
        ...style
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.xs }}>
        <h1 style={{ margin: 0, fontSize: fontSizes.xxl, color: colors.text }}>{title}</h1>
        {subtitle ? (
          <p style={{ margin: 0, fontSize: fontSizes.md, color: colors.textMuted }}>{subtitle}</p>
        ) : null}
      </div>
      {actions ? (
        <div style={{ display: 'flex', gap: spacing.sm, alignItems: 'center' }}>{actions}</div>
      ) : null}
    </header>
  )
}
