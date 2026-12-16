import { Eye, EyeSlash } from '@phosphor-icons/react'
import { useId, useState } from 'react'

interface PasswordFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** `new-password` on the sign-up form, so browsers offer to generate one. */
  autoComplete?: string
  /** Rendered next to the label, for the design's "Zaboravljena lozinka?" link. */
  action?: React.ReactNode
}

export function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete = 'current-password',
  action,
}: PasswordFieldProps) {
  const id = useId()
  const [revealed, setRevealed] = useState(false)

  return (
    <div className="field">
      <div className="field-row">
        <label htmlFor={id}>{label}</label>
        {action}
      </div>
      <div className="password-input">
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
          aria-label={revealed ? 'Sakrij lozinku' : 'Prikaži lozinku'}
          onClick={() => setRevealed(!revealed)}
        >
          {revealed ? <EyeSlash /> : <Eye />}
        </button>
      </div>
    </div>
  )
}
