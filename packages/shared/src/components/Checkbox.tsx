import { useId } from 'react'
import type { CSSProperties } from 'react'

import { colors, fontSizes, spacing } from '../theme'

export interface CheckboxProps {
  readonly checked: boolean
  readonly onChange: (checked: boolean) => void
  readonly label?: string
  readonly disabled?: boolean
  readonly id?: string
  readonly style?: CSSProperties
}

export function Checkbox({ checked, onChange, label, disabled = false, id, style }: CheckboxProps) {
  const generatedId = useId()
  const checkboxId = id ?? `checkbox-${generatedId}`

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: spacing.sm, ...style }}>
      <input
        id={checkboxId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        style={{ width: 18, height: 18, cursor: disabled ? 'not-allowed' : 'pointer' }}
      />
      {label ? (
        <label
          htmlFor={checkboxId}
          style={{
            fontSize: fontSizes.md,
            color: checked ? colors.textMuted : colors.text,
            textDecoration: checked ? 'line-through' : 'none',
            cursor: disabled ? 'not-allowed' : 'pointer'
          }}
        >
          {label}
        </label>
      ) : null}
    </span>
  )
}
