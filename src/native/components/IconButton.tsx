import { Pressable, type ViewStyle } from 'react-native'
import type { GlyphName } from '../../types/components'
import { useTheme } from '../theme/ThemeContext'
import { Glyph } from './Glyph'

/** A 20px glyph in a 44px target. Internal: `more`, settings and the like. */
export const IconButton = ({ glyph, label, onPress, style }: {
  glyph: GlyphName
  label: string
  onPress: () => void
  style?: ViewStyle
}) => {
  const { tokens } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 },
        style,
      ]}
    >
      <Glyph name={glyph} size={20} color={tokens.fg} />
    </Pressable>
  )
}
