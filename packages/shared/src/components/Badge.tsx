import type { CSSProperties, ReactNode } from 'react'

import { colors, fontSizes, radius, spacing } from '../theme'

import type { Tone } from '../types'

export interface BadgeProps {
  readonly tone?: Tone
  readonly children: ReactNode
  readonly style?: CSSProperties
}

const toneBackground: Record<Tone, string> = {
  neutral: colors.border,
  info: colors.info,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger
}

const toneForeground: Record<Tone, string> = {
  neutral: colors.neutralHover,
  info: '#ffffff',
  success: '#ffffff',
  warning: '#ffffff',
  danger: '#ffffff'
}

export function Badge({ tone = 'neutral', children, style }: BadgeProps) {
  return (
    <span
      data-tone={tone}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: `${spacing.xs}px ${spacing.sm}px`,
        borderRadius: radius.round,
        fontSize: fontSizes.sm,
        fontWeight: 600,
        lineHeight: 1.4,
        backgroundColor: toneBackground[tone],
        color: toneForeground[tone],
        ...style
      }}
    >
      {children}
    </span>
  )
}
