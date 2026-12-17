import { SignOut } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'

interface LogoutDialogProps {
  onCancel: () => void
  onConfirm: () => void
  busy: boolean
}

export function LogoutDialog({ onCancel, onConfirm, busy }: LogoutDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // Without this the keyboard stays on the page behind the dialog.
    cancelRef.current?.focus()

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [onCancel])

  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="dialog-title" id="logout-dialog-title">
          Sign out?
        </h2>
        <p className="dialog-body">
          Your applications, CVs and profile stay saved. You will see them again when you sign in.
        </p>
        <div className="dialog-actions">
          <button className="btn btn-secondary" ref={cancelRef} onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={onConfirm} disabled={busy}>
            <SignOut weight="regular" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
