import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'

import { colors, fontSizes, radius, spacing } from '../theme'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label?: string
  readonly hint?: string
  readonly error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, id, style, disabled = false, ...rest },
  ref
) {
  const generatedId = useId()
  const inputId = id ?? `input-${generatedId}`
  const hasError = typeof error === 'string' && error.length > 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.xs }}>
      {label ? (
        <label
          htmlFor={inputId}
          style={{ fontSize: fontSizes.md, fontWeight: 600, color: colors.text }}
        >
          {label}
        </label>
      ) : null}
      <input
        {...rest}
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-invalid={hasError}
        style={{
          padding: `${spacing.sm}px ${spacing.md}px`,
          fontSize: fontSizes.md,
          borderRadius: radius.md,
          border: `1px solid ${hasError ? colors.danger : colors.border}`,
          backgroundColor: disabled ? colors.background : colors.surface,
          color: colors.text,
          outline: 'none',
          ...style
        }}
      />
      {hasError ? (
        <span role="alert" style={{ fontSize: fontSizes.sm, color: colors.danger }}>
          {error}
        </span>
      ) : null}
      {!hasError && hint ? (
        <span style={{ fontSize: fontSizes.sm, color: colors.textMuted }}>{hint}</span>
      ) : null}
    </div>
  )
})
