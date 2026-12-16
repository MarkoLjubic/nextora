import { Briefcase, FileText, ListChecks } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

/** The design's two columns: what the product is on the left, the card on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-screen">
      <div className="auth-brand">
        <p className="auth-brand-mark">
          <Briefcase weight="regular" />
          Nextora
        </p>
        <h1>Svaka prijava sa CV-jem pisanim baš za taj oglas.</h1>
        <p className="text-muted">
          Jednom uneseš podatke o sebi. Za svaki oglas dobijaš sažetak posla, podatke o firmi,
          prilagođen CV i motivaciono pismo.
        </p>
        <ul className="auth-points">
          <li>
            <ListChecks weight="regular" />
            Sve prijave i njihov status na jednom mestu
          </li>
          <li>
            <FileText weight="regular" />
            CV na srpskom ili engleskom, spreman za PDF
          </li>
        </ul>
      </div>

      <div className="card elev-lg auth-card">{children}</div>
    </div>
  )
}
