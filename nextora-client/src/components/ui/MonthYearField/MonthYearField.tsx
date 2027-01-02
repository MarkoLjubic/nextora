import { EARLIEST_YEAR, MONTHS } from '../../../constants/profile'
import { FormField } from '../FormField'
import { Select, type SelectOption } from '../Select'
import styles from './MonthYearField.module.css'

export interface MonthYear {
  month: number | null
  year: number | null
}

interface MonthYearFieldProps {
  label: string
  value: MonthYear
  onChange: (value: MonthYear) => void
  error?: string
  /** A job marked as the current one has no end date to choose. */
  disabled?: boolean
}

const MONTH_OPTIONS: SelectOption[] = MONTHS.map((label, index) => ({
  value: String(index + 1),
  label,
}))

/**
 * One label over two selects, as the design has it — which is why this is built
 * on the bare Select rather than on SelectField: two labels over a single date
 * would read as two separate questions. FormField's label points at the month,
 * so clicking "From" opens the first of the pair, and the year carries its own
 * name for anyone who cannot see which pair it belongs to.
 *
 * The year list is built per render rather than once at module load, so a tab
 * left open across New Year does not go on offering last year as the latest.
 */
export function MonthYearField({ label, value, onChange, error, disabled }: MonthYearFieldProps) {
  const latestYear = new Date().getFullYear()
  const yearOptions: SelectOption[] = Array.from(
    { length: latestYear - EARLIEST_YEAR + 1 },
    (_, index) => {
      const year = String(latestYear - index)
      return { value: year, label: year }
    },
  )

  const asNumber = (raw: string) => (raw ? Number(raw) : null)

  return (
    <FormField label={label} error={error}>
      {({ id, describedBy }) => (
        <div className={styles.pair}>
          <Select
            id={id}
            describedBy={describedBy}
            value={value.month === null ? '' : String(value.month)}
            onChange={(month) => onChange({ ...value, month: asNumber(month) })}
            options={MONTH_OPTIONS}
            placeholder="Month"
            disabled={disabled}
          />
          <Select
            ariaLabel={`${label} year`}
            describedBy={describedBy}
            value={value.year === null ? '' : String(value.year)}
            onChange={(year) => onChange({ ...value, year: asNumber(year) })}
            options={yearOptions}
            placeholder="Year"
            disabled={disabled}
          />
        </div>
      )}
    </FormField>
  )
}
