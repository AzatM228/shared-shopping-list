import type { CSSProperties, ReactNode } from 'react'

import { colors, fontSizes, radius, spacing } from '../theme'

export interface CardProps {
  readonly title?: ReactNode
  readonly subtitle?: ReactNode
  readonly footer?: ReactNode
  readonly children?: ReactNode
  readonly style?: CSSProperties
}

export function Card({ title, subtitle, footer, children, style }: CardProps) {
  return (
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: spacing.md,
        padding: spacing.lg,
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        borderRadius: radius.lg,
        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06)',
        ...style
      }}
    >
      {title || subtitle ? (
        <header style={{ display: 'flex', flexDirection: 'column', gap: spacing.xs }}>
          {title ? (
            <h3 style={{ margin: 0, fontSize: fontSizes.lg, color: colors.text }}>{title}</h3>
          ) : null}
          {subtitle ? (
            <p style={{ margin: 0, fontSize: fontSizes.md, color: colors.textMuted }}>{subtitle}</p>
          ) : null}
        </header>
      ) : null}
      {children}
      {footer ? (
        <footer style={{ display: 'flex', gap: spacing.sm, alignItems: 'center' }}>{footer}</footer>
      ) : null}
    </section>
  )
}
