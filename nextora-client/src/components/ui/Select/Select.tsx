import { CaretDown, Check } from '@phosphor-icons/react'
import { Select as RadixSelect } from 'radix-ui'
import styles from './Select.module.css'

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  disabled?: boolean
  /** Set by whatever supplies the label — FormField, or a group that holds two. */
  id?: string
  describedBy?: string
  ariaLabel?: string
}

/**
 * The control alone, with no label of its own, because two of these share one
 * label when a date is being chosen.
 *
 * Radix rather than a native `<select>`: the list is a portal, so it is drawn
 * over the card it sits in instead of being clipped by it, and a native list
 * cannot be styled to match the rest of the form.
 *
 * Radix reserves the empty string for "no selection", so an option can never
 * carry one as its value — a caller with a blank option gives it a value.
 */
export function Select({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  id,
  describedBy,
  ariaLabel,
}: SelectProps) {
  return (
    <RadixSelect.Root value={value} onValueChange={onChange} disabled={disabled}>
      <RadixSelect.Trigger
        id={id}
        aria-describedby={describedBy}
        aria-label={ariaLabel}
        className={`input ${styles.trigger}`}
      >
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon>
          <CaretDown weight="regular" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content className={styles.content} position="popper" sideOffset={4}>
          <RadixSelect.Viewport>
            {options.map((option) => (
              <RadixSelect.Item key={option.value} value={option.value} className={styles.item}>
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className={styles.indicator}>
                  <Check weight="regular" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
}
