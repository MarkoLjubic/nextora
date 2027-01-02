import { Check } from '@phosphor-icons/react'
import { Checkbox, Label } from 'radix-ui'
import { useId, type ReactNode } from 'react'
import styles from './CheckboxField.module.css'

interface CheckboxFieldProps {
  /** A sentence rather than a field name, and long enough to wrap. */
  label: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
}

/**
 * Not built on FormField: this is the one control whose label sits beside it
 * rather than above it, and a tick box has nothing to say under itself.
 *
 * Radix draws a button and keeps a hidden input beside it for form submission.
 * The design system styles no tick box at all — the terms checkbox had been a
 * bare browser default on a dark page — so the box is drawn here, to the same
 * 16px and 1.5px border the system gives its radio dot.
 */
export function CheckboxField({ label, checked, onChange }: CheckboxFieldProps) {
  const id = useId()

  return (
    <div className={styles.row}>
      <Checkbox.Root
        id={id}
        checked={checked}
        onCheckedChange={(value) => onChange(value === true)}
        className={styles.box}
      >
        <Checkbox.Indicator className={styles.tick}>
          <Check weight="bold" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <Label.Root htmlFor={id} className={styles.label}>
        {label}
      </Label.Root>
    </div>
  )
}
