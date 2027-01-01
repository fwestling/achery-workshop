import { textButton } from '../../internal/parts.css'
import * as styles from './FormError.css'

/** Props for the {@link FormError} component. */
export interface FormErrorProps {
  /** "2 things need fixing.", or why the save failed and that what they typed is still here. */
  message: string
  /** "Show first", which should focus the first field to fix. */
  action?: { label: string; onPress: () => void }
  className?: string
}

/**
 * One line that says why a form wasn't saved, beside or directly above its Save button. What is wrong with one field
 * goes under that field, as the `Field`'s `error`. `SaveBar` shows one with its `error`.
 *
 * It interrupts screen readers.
 *
 * @example
 * ```tsx
 * <FormError message="2 things need fixing." action={{ label: 'Show first', onPress: focusFirst }} />
 * ```
 */
export function FormError({ message, action, className }: FormErrorProps) {
  return (
    <div role="alert" className={[styles.root, className].filter(Boolean).join(' ')}>
      <span className={styles.marker} aria-hidden="true" />
      <span className={styles.message}>{message}</span>
      {action && (
        <button type="button" className={`${textButton} ${styles.action}`} onClick={action.onPress}>
          {action.label}
        </button>
      )}
    </div>
  )
}
