import { View } from 'react-native'
import { useTheme } from '../theme/ThemeContext'

/**
 * The 10px square beside a caution or an error, level with the first line of 14px text. It carries the colour
 * because small text in `warn` is too pale to read, and its outline shows it in both themes.
 */
export const Marker = ({ color, edge }: { color: string; edge?: string }) => {
  const { tokens } = useTheme()
  return <View style={{ width: 10, height: 10, marginTop: 5, backgroundColor: color, borderWidth: 1, borderColor: edge ?? tokens.border }} />
}
