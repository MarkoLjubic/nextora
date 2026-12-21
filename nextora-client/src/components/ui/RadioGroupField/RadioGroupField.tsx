import { useId } from 'react'

export interface RadioOption {
  value: string
  label: string
}

interface RadioGroupFieldProps {
  /** Not shown: the options speak for themselves, screen readers need the name. */
  label: string
  value: string
  onChange: (value: string) => void
  options: RadioOption[]
}

/**
 * Deliberately not Radix. The design system draws the segmented control with
 * four rules that all read a native input *inside* the option
 * (`.seg-opt:has(input:checked)` and its siblings), and Radix renders a button
 * with the input as its sibling instead — which would match none of them, for a
 * control that works today. So this packages the markup the system expects
 * rather than restating its appearance against a different DOM.
 */
export function RadioGroupField({ label, value, onChange, options }: RadioGroupFieldProps) {
  const name = useId()

  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label className="seg-opt" key={option.value}>
          <input
            type="radio"
            name={name}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  )
}
