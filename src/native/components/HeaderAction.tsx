import { Text, TouchableOpacity } from 'react-native'
import { useTheme } from '../theme/ThemeContext'

/** The labelled button in a screen's header: drawn 32px tall so the title leads, and pressable at 44. Internal. */
export const HeaderAction = ({ label, onPress, outline = false }: { label: string; onPress: () => void; outline?: boolean }) => {
  const { tokens, font } = useTheme()
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      hitSlop={{ top: 6, bottom: 6 }}
      style={{
        minHeight: 32,
        justifyContent: 'center',
        paddingHorizontal: 10,
        backgroundColor: outline ? 'transparent' : tokens.accent,
        borderWidth: 1,
        borderColor: outline ? tokens.border2 : tokens.accent,
      }}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.6}
        style={{ color: outline ? tokens.fg : tokens.accentFg, fontSize: 13, letterSpacing: 0.13, ...font('body', 'semibold') }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  )
}
