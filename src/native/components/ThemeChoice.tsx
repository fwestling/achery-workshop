import { View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import type { ThemeMode } from '../../types/theme'
import { SegmentedControl, type NativeSegmentOption } from './SegmentedControl'

export interface ThemeChoiceProps {
  /** `useTheme().mode`: the choice itself, which may be `'system'`. */
  value: ThemeMode
  /** `useTheme().setTheme`, which applies it at once and keeps it on the phone. */
  onChange: (value: ThemeMode) => void
  /** The last thing in its block, so it leaves no space below. A `Section` sets it. */
  last?: boolean
}

const OPTIONS: NativeSegmentOption<ThemeMode>[] = [
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
]

/**
 * Light, System, Dark: the one control for the theme, the same in every app. It goes first in Settings, in the
 * `Section` titled "Appearance". System follows the phone, and is where a new person starts.
 *
 * @example
 * ```tsx
 * const { mode, setTheme } = useTheme()
 * <Section title="Appearance"><ThemeChoice value={mode} onChange={setTheme} /></Section>
 * ```
 */
export const ThemeChoice = ({ value, onChange, last = false }: ThemeChoiceProps) => (
  <View style={{ marginTop: spacing.sp4, marginBottom: last ? 0 : spacing.sp5 }}>
    <SegmentedControl label="Theme" options={OPTIONS} value={value} onChange={onChange} />
  </View>
)
