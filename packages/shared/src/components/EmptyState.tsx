import type { CSSProperties, ReactNode } from 'react'

import { colors, fontSizes, spacing } from '../theme'

export interface EmptyStateProps {
  readonly title: string
  readonly description?: string
  readonly action?: ReactNode
  readonly style?: CSSProperties
}

export function EmptyState({ title, description, action, style }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        padding: spacing.xl,
        textAlign: 'center',
        color: colors.textMuted,
        ...style
      }}
    >
      <h3 style={{ margin: 0, fontSize: fontSizes.lg, color: colors.text }}>{title}</h3>
      {description ? (
        <p style={{ margin: 0, fontSize: fontSizes.md }}>{description}</p>
      ) : null}
      {action}
    </div>
  )
}
