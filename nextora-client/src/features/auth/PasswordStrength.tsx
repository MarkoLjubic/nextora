import { passwordLabel, passwordScore } from './messages'

const BARS = [1, 2, 3, 4]

/** The design's four bars: solid accent once the password reaches three points. */
export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password)

  return (
    <>
      <div className="password-strength" aria-hidden="true">
        {BARS.map((bar) => (
          <span key={bar} className={bar <= score ? (score >= 3 ? 'strong' : 'met') : undefined} />
        ))}
      </div>
      <p className="text-muted password-strength-label">{passwordLabel(password)}</p>
    </>
  )
}
