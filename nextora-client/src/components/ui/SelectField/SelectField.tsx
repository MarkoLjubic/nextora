import { CaretDown, Check } from '@phosphor-icons/react'
import { Select } from 'radix-ui'
import { FormField } from '../FormField'
import styles from './SelectField.module.css'

export interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  error?: string
  disabled?: boolean
}

/**
 * Radix rather than a native `<select>`: the list is a portal, so it is drawn
 * over the card it sits in instead of being clipped by it, and the months and
 * years a job is dated with end up in a list that can be styled at all.
 *
 * Radix reserves the empty string for "no selection", so an option can never
 * carry one as its value — a caller with a blank option gives it a value.
 */
export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  error,
  disabled,
}: SelectFieldProps) {
  return (
    <FormField label={label} error={error}>
      {({ id, describedBy }) => (
        <Select.Root value={value} onValueChange={onChange} disabled={disabled}>
          <Select.Trigger
            id={id}
            aria-describedby={describedBy}
            className={`input ${styles.trigger}`}
          >
            <Select.Value placeholder={placeholder} />
            <Select.Icon>
              <CaretDown weight="regular" />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content className={styles.content} position="popper" sideOffset={4}>
              <Select.Viewport>
                {options.map((option) => (
                  <Select.Item key={option.value} value={option.value} className={styles.item}>
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator className={styles.indicator}>
                      <Check weight="regular" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      )}
    </FormField>
  )
}
