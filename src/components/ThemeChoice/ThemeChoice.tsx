import type { ThemeMode } from '../../types/theme'
import { ListRow } from '../ListRow/ListRow'
import { SegmentedControl, type SegmentOption } from '../SegmentedControl/SegmentedControl'
import * as styles from './ThemeChoice.css'

/** Props for the {@link ThemeChoice} component. */
export interface ThemeChoiceProps {
  /** `useTheme().mode`: the choice itself, which may be `'system'`. */
  value: ThemeMode
  /** `useTheme().setTheme`, which applies it at once and keeps it in this browser. */
  onChange: (value: ThemeMode) => void
}

const OPTIONS: SegmentOption<ThemeMode>[] = [
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
]

/**
 * Light, System, Dark: the one control for the theme, the same in every app. It is a whole row of settings, first in
 * the `Section` titled "Appearance", and the top bar doesn't get a theme button as well. System follows the computer,
 * and is where a new person starts.
 *
 * @example
 * ```tsx
 * const { mode, setTheme } = useTheme()
 * <Section title="Appearance"><ThemeChoice value={mode} onChange={setTheme} /></Section>
 * ```
 */
export function ThemeChoice({ value, onChange }: ThemeChoiceProps) {
  return (
    <ListRow
      title="Theme"
      detail="Saved in this browser"
      stacked
      control={
        <SegmentedControl label="Theme" className={styles.control} options={OPTIONS} value={value} onChange={(next) => { if (next) onChange(next) }} />
      }
    />
  )
}
