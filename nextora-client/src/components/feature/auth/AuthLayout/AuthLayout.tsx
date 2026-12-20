import { Briefcase, FileText, ListChecks } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import styles from './AuthLayout.module.css'

/** The design's two columns: what the product is on the left, the card on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.screen}>
      <div className={styles.brand}>
        <p className={styles.brandMark}>
          <Briefcase weight="regular" />
          Nextora
        </p>
        <h1>Every application with a CV written for that posting.</h1>
        <p className="text-muted">
          Fill in your details once. For every posting you get a summary of the job, the company
          behind it, a tailored CV and a cover letter.
        </p>
        <ul className={styles.points}>
          <li>
            <ListChecks weight="regular" />
            Every application and where it stands, in one place
          </li>
          <li>
            <FileText weight="regular" />A CV in Serbian or English, ready for PDF
          </li>
        </ul>
      </div>

      <div className={`card elev-lg ${styles.card}`}>{children}</div>
    </div>
  )
}
