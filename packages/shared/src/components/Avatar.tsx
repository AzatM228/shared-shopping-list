import type { CSSProperties } from 'react'

import { colors, fontSizes, radius } from '../theme'

import type { Size, Tone } from '../types'

export interface AvatarProps {
  readonly name: string
  readonly size?: Size
  readonly tone?: Tone
  readonly style?: CSSProperties
}

const sizePixels: Record<Size, number> = {
  small: 24,
  medium: 36,
  large: 48
}

const toneBackground: Record<Tone, string> = {
  neutral: colors.neutral,
  info: colors.info,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter((part) => part.length > 0)

  if (parts.length === 0) {
    return '?'
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function Avatar({ name, size = 'medium', tone = 'neutral', style }: AvatarProps) {
  const pixels = sizePixels[size]

  return (
    <span
      aria-label={name}
      role="img"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: pixels,
        height: pixels,
        borderRadius: radius.round,
        backgroundColor: toneBackground[tone],
        color: '#ffffff',
        fontSize: fontSizes.sm,
        fontWeight: 600,
        ...style
      }}
    >
      {getInitials(name)}
    </span>
  )
}
