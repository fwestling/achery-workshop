import { useId, type ReactNode } from 'react'
import { useFieldControl, useFieldLabel } from '../Input/Input'
import * as styles from './RadioList.css'

/** One answer in a {@link RadioList}. */
export interface RadioOption<T extends string = string> {
  value: T
  label: string
  /** A line under the label. */
  detail?: string
  /** Beside the answer, and not part of what's pressed to choose it: a link to look at it, or its price. */
  aside?: ReactNode
  disabled?: boolean
}

/** Props for the {@link RadioList} component. */
export interface RadioListProps<T extends string = string> {
  options: RadioOption<T>[]
  /** `null` until something has been chosen. */
  value: T | null
  onChange: (value: T) => void
  disabled?: boolean
  /** The question, when there is no {@link Field} around it with a label. */
  'aria-label'?: string
  className?: string
}

/**
 * One answer from a few, each on its own line. For answers that are too long or too many for a `SegmentedControl`, or
 * that need a line of explanation. With more than about seven, use a `Select` or a `SingleCombobox`.
 *
 * Put it in a `Field` for its question, hint and error. They are the browser's own radio buttons, so the arrow keys move
 * between them.
 *
 * @example
 * ```tsx
 * <Field label="Who can see this list" error={error}>
 *   <RadioList value={audience} onChange={setAudience} options={[
 *     { value: 'link', label: 'Anyone with the link' },
 *     { value: 'named', label: 'People I choose', detail: 'They sign in to open it.' },
 *   ]} />
 * </Field>
 * ```
 */
export const RadioList = <T extends string>({
  options, value, onChange, disabled = false, 'aria-label': ariaLabel, className,
}: RadioListProps<T>) => {
  const name = useId()
  const fieldLabel = useFieldLabel()
  const field = useFieldControl()
  return (
    <div
      {...field}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : fieldLabel}
      data-invalid={field['aria-invalid'] || undefined}
      className={[styles.root, className].filter(Boolean).join(' ')}
    >
      {options.map((option, i) => {
        const off = disabled || option.disabled
        const id = `${name}-${i}`
        return (
          <div key={option.value} className={styles.option}>
            <label className={styles.label} data-disabled={off || undefined}>
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={option.value === value}
                disabled={off}
                onChange={() => onChange(option.value)}
                aria-labelledby={id}
                aria-describedby={option.detail ? `${id}-detail` : undefined}
                className={styles.radio}
              />
              <span className={styles.text}>
                <span id={id}>{option.label}</span>
                {option.detail && <span id={`${id}-detail`} className={styles.detail}>{option.detail}</span>}
              </span>
            </label>
            {option.aside && <div className={styles.aside}>{option.aside}</div>}
          </div>
        )
      })}
    </div>
  )
}
