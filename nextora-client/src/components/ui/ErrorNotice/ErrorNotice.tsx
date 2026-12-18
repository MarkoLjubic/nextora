import { WarningCircle } from '@phosphor-icons/react'
import styles from './ErrorNotice.module.css'

export function ErrorNotice({ children }: { children: string }) {
  return (
    <p className={styles.error} role="alert">
      <WarningCircle weight="regular" />
      {children}
    </p>
  )
}
