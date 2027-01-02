import { FormField } from '../FormField'
import { Select, type SelectOption } from '../Select'

interface SelectFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  error?: string
  disabled?: boolean
}

/** A Select with a label of its own, which is every select but a date's pair. */
export function SelectField({ label, error, ...select }: SelectFieldProps) {
  return (
    <FormField label={label} error={error}>
      {({ id, describedBy }) => <Select {...select} id={id} describedBy={describedBy} />}
    </FormField>
  )
}
