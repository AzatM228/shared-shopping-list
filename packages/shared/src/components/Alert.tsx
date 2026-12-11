import type { CSSProperties, ReactNode } from 'react'

import { colors, fontSizes, radius, spacing } from '../theme'

import type { Tone } from '../types'

export interface AlertProps {
  readonly tone?: Tone
  readonly title?: ReactNode
  readonly children?: ReactNode
  readonly style?: CSSProperties
}

const toneAccent: Record<Tone, string> = {
  neutral: colors.neutral,
  info: colors.info,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger
}

export function Alert({ tone = 'info', title, children, style }: AlertProps) {
  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'note'}
      data-tone={tone}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: spacing.xs,
        padding: spacing.md,
        borderLeft: `4px solid ${toneAccent[tone]}`,
        borderRadius: radius.md,
        backgroundColor: colors.background,
        ...style
      }}
    >
      {title ? (
        <strong style={{ fontSize: fontSizes.md, color: colors.text }}>{title}</strong>
      ) : null}
      {children ? (
        <span style={{ fontSize: fontSizes.md, color: colors.textMuted }}>{children}</span>
      ) : null}
    </div>
  )
}
