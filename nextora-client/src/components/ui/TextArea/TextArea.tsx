import { FormField } from '../FormField'

interface TextAreaProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
  error?: string
}

export function TextArea({ label, value, onChange, placeholder, maxLength, error }: TextAreaProps) {
  return (
    <FormField label={label} error={error}>
      {({ id, describedBy }) => (
        <textarea
          id={id}
          aria-describedby={describedBy}
          className="input"
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </FormField>
  )
}
