import { passwordLabel, passwordScore } from '../../../features/auth/messages'
import styles from './PasswordStrength.module.css'

const BARS = [1, 2, 3, 4]

/** The design's four bars: solid accent once the password reaches three points. */
export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password)

  return (
    <>
      <div className={styles.bars} aria-hidden="true">
        {BARS.map((bar) => (
          <span
            key={bar}
            className={bar <= score ? (score >= 3 ? styles.strong : styles.met) : undefined}
          />
        ))}
      </div>
      <p className={`text-muted ${styles.label}`}>{passwordLabel(password)}</p>
    </>
  )
}
