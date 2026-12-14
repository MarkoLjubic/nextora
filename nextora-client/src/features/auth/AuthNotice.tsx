import { CheckCircle, WarningCircle } from '@phosphor-icons/react'

export function AuthNotice({ children }: { children: string }) {
  return (
    <p className="auth-notice">
      <CheckCircle weight="regular" />
      {children}
    </p>
  )
}

export function AuthError({ children }: { children: string }) {
  return (
    <p className="auth-error" role="alert">
      <WarningCircle weight="regular" />
      {children}
    </p>
  )
}
