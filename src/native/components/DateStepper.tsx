import { addDays, compareDays, fullDate, shortDate } from './dates'
import { Glyph } from './Glyph'
import { Stepper } from './Stepper'

export interface DateStepperProps {
  label: string
  value: Date
  onChange: (date: Date) => void
  /** The first day that can be chosen. */
  min?: Date
  /** The last. */
  max?: Date
  hint?: string
  error?: string
  testID?: string
}

/**
 * A date with a button on each side that moves it a day, and repeats while held. For a date usually near today, or
 * near the one it has; for a birthday, use a plain field that opens the date picker.
 *
 * Pressing the date opens the phone's picker, when the `ScreenProvider` has a `dateTimePicker`. To screen readers it
 * is one control, swiped up and down.
 *
 * @example
 * ```tsx
 * <DateStepper label="Started" value={started} onChange={setStarted} max={new Date()} hint="The balance counts from this day." />
 * ```
 */
export const DateStepper = ({ label, value, onChange, min, max, hint, error, testID }: DateStepperProps) => {
  const step = (days: number) => {
    const next = addDays(value, days)
    const tooFar = days < 0 ? min && compareDays(next, min) < 0 : max && compareDays(next, max) > 0
    return tooFar ? undefined : () => onChange(next)
  }
  return (
    <Stepper
      label={label}
      value={shortDate(value)}
      spoken={fullDate(value)}
      onBack={step(-1)}
      onForward={step(1)}
      back={{ label: 'Day before', content: (color) => <Glyph name="chevron-left" size={20} color={color} /> }}
      forward={{ label: 'Day after', content: (color) => <Glyph name="chevron-right" size={20} color={color} /> }}
      picker={{ mode: 'date', date: value, min, max, onPick: onChange }}
      hint={hint}
      error={error}
      testID={testID}
    />
  )
}
