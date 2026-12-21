import { FormField } from '../FormField'
import styles from './TextField.module.css'

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email'
  placeholder?: string
  autoComplete?: string
  maxLength?: number
  error?: string
  /** For a value the account owns but this screen may not change. */
  readOnly?: boolean
}

export function TextField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
  maxLength,
  error,
  readOnly,
}: TextFieldProps) {
  return (
    <FormField label={label} error={error}>
      {({ id, describedBy }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          className={readOnly ? `input ${styles.readOnly}` : 'input'}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </FormField>
  )
}
