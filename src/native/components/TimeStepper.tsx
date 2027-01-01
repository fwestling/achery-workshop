import { Text } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { showTime, stepTime, toMinutes, toTime } from './dates'
import { Stepper, useIs24Hour } from './Stepper'

export interface TimeStepperProps {
  label: string
  /** 'HH:mm', on a 24 hour clock whatever the phone shows. */
  value: string
  onChange: (time: string) => void
  /** Minutes. @default 15 */
  step?: 5 | 10 | 15 | 30
  hint?: string
  error?: string
  testID?: string
}

/**
 * A time with a button on each side that moves it by a step. The first press goes to the nearest step, so 8:52 becomes
 * 8:45 or 9:00. Otherwise it is a `DateStepper`: pressing the time opens the phone's picker, which allows any minute.
 *
 * @example
 * ```tsx
 * <TimeStepper label="Usual start" value={start} onChange={setStart} />
 * ```
 */
export const TimeStepper = ({ label, value, onChange, step = 15, hint, error, testID }: TimeStepperProps) => {
  const { font } = useTheme()
  const shown = showTime(value, useIs24Hour())
  const date = new Date()
  date.setHours(0, toMinutes(value), 0, 0)
  const text = (says: string) => {
    const Label = (color: string) => <Text style={{ fontSize: 14, color, ...font('body', 'semibold') }}>{says}</Text>
    return Label
  }
  return (
    <Stepper
      label={label}
      value={shown}
      spoken={shown}
      onBack={() => onChange(stepTime(value, step, -1))}
      onForward={() => onChange(stepTime(value, step, 1))}
      back={{ label: `${step} minutes earlier`, content: text(`−${step}`) }}
      forward={{ label: `${step} minutes later`, content: text(`+${step}`) }}
      picker={{ mode: 'time', date, onPick: (picked) => onChange(toTime(picked.getHours() * 60 + picked.getMinutes())) }}
      hint={hint}
      error={error}
      testID={testID}
    />
  )
}
