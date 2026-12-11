import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'

import { colors, fontSizes, radius, spacing } from '../theme'

import type { Size } from '../types'

export type ButtonVariant = 'primary' | 'secondary' | 'danger'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  readonly variant?: ButtonVariant
  readonly size?: Size
  readonly fullWidth?: boolean
  readonly loading?: boolean
  readonly children: ReactNode
}

const variantStyles: Record<ButtonVariant, CSSProperties> = {
  primary: {
    backgroundColor: colors.primary,
    color: '#ffffff',
    border: '1px solid transparent'
  },
  secondary: {
    backgroundColor: colors.surface,
    color: colors.neutralHover,
    border: `1px solid ${colors.border}`
  },
  danger: {
    backgroundColor: colors.danger,
    color: '#ffffff',
    border: '1px solid transparent'
  }
}

const sizePadding: Record<Size, string> = {
  small: `${spacing.xs}px ${spacing.sm}px`,
  medium: `${spacing.sm}px ${spacing.md}px`,
  large: `${spacing.md}px ${spacing.lg}px`
}

const sizeFont: Record<Size, number> = {
  small: fontSizes.sm,
  medium: fontSizes.md,
  large: fontSizes.lg
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'medium',
    fullWidth = false,
    loading = false,
    disabled = false,
    children,
    style,
    type = 'button',
    ...rest
  },
  ref
) {
  const isDisabled = disabled || loading

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        width: fullWidth ? '100%' : 'auto',
        padding: sizePadding[size],
        fontSize: sizeFont[size],
        fontWeight: 600,
        borderRadius: radius.md,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.6 : 1,
        ...variantStyles[variant],
        ...style
      }}
    >
      {children}
    </button>
  )
})
