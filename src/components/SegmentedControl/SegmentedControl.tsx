import type { KeyboardEvent, ReactNode } from 'react'
import { useFieldControl, useFieldLabel } from '../Input/Input'
import * as styles from './SegmentedControl.css'

/** A single option within a {@link SegmentedControl}. */
export interface SegmentOption<T extends string = string> {
  value: T
  label: ReactNode
}

/** Props for the {@link SegmentedControl} component. */
export interface SegmentedControlProps<T extends string = string> {
  /** Available options. */
  options: SegmentOption<T>[]
  /** Currently selected value. Pass `null` or `undefined` for no selection. */
  value: T | null | undefined
  /** Called when the user selects or deselects a segment. Receives `null` when the active segment is clicked again, which a `label` prevents. */
  onChange: (value: T | null) => void
  /**
   * Size preset.
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg'
  /** Disable all segments. */
  disabled?: boolean
  /**
   * Names a choice that always has one answer, such as "Theme". Screen readers then hear a radio group, the arrow keys
   * move between the options, and pressing the chosen one leaves it chosen.
   */
  label?: string
  className?: string
}

/**
 * Inline button group where exactly one option is active. Use for mutually
 * exclusive view modes or filter toggles where showing all options simultaneously
 * is worth the space.
 *
 * @example
 * ```tsx
 * <SegmentedControl
 *   options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
 *   value={period}
 *   onChange={setPeriod}
 * />
 * ```
 */
export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  disabled = false,
  label,
  className,
}: SegmentedControlProps<T>) => {
  const fieldLabel = useFieldLabel()
  const { 'aria-describedby': describedBy } = useFieldControl()
  const sizeClass = size === 'sm' ? styles.segmentSm : size === 'lg' ? styles.segmentLg : undefined

  // One Tab stop, on the chosen option, and the arrows choose the one before or after
  const chosen = options.findIndex((opt) => opt.value === value)
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step || disabled) return
    event.preventDefault()
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const next = (buttons.indexOf(event.target as HTMLButtonElement) + step + options.length) % options.length
    buttons[next]?.focus()
    onChange(options[next]!.value)
  }

  return (
    <div
      className={[styles.root, className].filter(Boolean).join(' ')}
      role={label ? 'radiogroup' : 'group'}
      aria-label={label}
      aria-labelledby={label ? undefined : fieldLabel}
      aria-describedby={describedBy}
      onKeyDown={label ? onKeyDown : undefined}
    >
      {options.map((opt, i) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={opt.value === value}
          disabled={disabled}
          tabIndex={label && i !== Math.max(chosen, 0) ? -1 : undefined}
          onClick={() => {
            if (opt.value !== value) onChange(opt.value)
            else if (!label) onChange(null)
          }}
          className={[
            styles.segment,
            sizeClass,
            opt.value === value && styles.segmentActive,
          ].filter(Boolean).join(' ')}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
