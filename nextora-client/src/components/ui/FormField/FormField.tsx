import { Label } from 'radix-ui'
import { useId, type ReactNode } from 'react'
import styles from './FormField.module.css'

interface FieldIds {
  id: string
  /** Names the error, so a reader hears it as part of the control. */
  describedBy: string | undefined
}

interface FormFieldProps {
  label: string
  error?: string
  /** Sits on the label's line, for the sign-in form's forgotten-password link. */
  action?: ReactNode
  children: (ids: FieldIds) => ReactNode
}

/**
 * The one place a label, a control and the control's error are put together.
 *
 * The id is made here rather than taken from the caller: a label pointing at
 * nothing is a mistake no consumer of this kit should be able to make. The
 * design system's `.field > label` is a direct-child selector, so the label
 * stays a child of this element and nothing wraps it.
 */
export function FormField({ label, error, action, children }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="field">
      {action ? (
        <div className={styles.labelRow}>
          <Label.Root htmlFor={id}>{label}</Label.Root>
          {action}
        </div>
      ) : (
        <Label.Root htmlFor={id}>{label}</Label.Root>
      )}
      {children({ id, describedBy: error ? errorId : undefined })}
      {error ? (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
