import { CheckCircle } from '@phosphor-icons/react'
import styles from './Notice.module.css'

export function Notice({ children }: { children: string }) {
  return (
    <p className={styles.notice}>
      <CheckCircle weight="regular" />
      {children}
    </p>
  )
}
