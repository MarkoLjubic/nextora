import { Eye, EyeSlash } from '@phosphor-icons/react'
import { useState, type ReactNode } from 'react'
import { FormField } from '../FormField'
import styles from './PasswordField.module.css'

interface PasswordFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** `new-password` on the sign-up form, so browsers offer to generate one. */
  autoComplete?: string
  /** Rendered next to the label, for the sign-in form's forgotten-password link. */
  action?: ReactNode
}

export function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete = 'current-password',
  action,
}: PasswordFieldProps) {
  const [revealed, setRevealed] = useState(false)

  return (
    <FormField label={label} action={action}>
      {({ id }) => (
        <div className={styles.input}>
          <input
            id={id}
            className="input"
            type={revealed ? 'text' : 'password'}
            value={value}
            placeholder={placeholder}
            autoComplete={autoComplete}
            onChange={(event) => onChange(event.target.value)}
          />
          <button
            type="button"
            aria-label={revealed ? 'Hide password' : 'Show password'}
            onClick={() => setRevealed(!revealed)}
          >
            {revealed ? <EyeSlash /> : <Eye />}
          </button>
        </div>
      )}
    </FormField>
  )
}
