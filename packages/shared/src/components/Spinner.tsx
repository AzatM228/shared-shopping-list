import type { CSSProperties } from 'react'

import { colors, fontSizes, spacing } from '../theme'

import type { Size } from '../types'

export interface SpinnerProps {
  readonly size?: Size
  readonly label?: string
  readonly style?: CSSProperties
}

const sizePixels: Record<Size, number> = {
  small: 16,
  medium: 24,
  large: 36
}

export function Spinner({ size = 'medium', label = 'Загрузка…', style }: SpinnerProps) {
  const pixels = sizePixels[size]

  return (
    <span
      role="status"
      aria-live="polite"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: spacing.sm,
        ...style
      }}
    >
      <span
        data-testid="spinner-circle"
        style={{
          width: pixels,
          height: pixels,
          borderRadius: '50%',
          border: `3px solid ${colors.border}`,
          borderTopColor: colors.primary,
          display: 'inline-block'
        }}
      />
      <span style={{ fontSize: fontSizes.md, color: colors.textMuted }}>{label}</span>
    </span>
  )
}
