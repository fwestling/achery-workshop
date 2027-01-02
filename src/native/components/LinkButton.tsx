import { Text, TouchableOpacity, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeContext'

interface LinkButtonProps {
  label: string
  onPress: () => void
  /** The heavier weight, where it is the one thing to press in a line of text. */
  strong?: boolean
  busy?: boolean
  /** `link` when it opens a page. */
  role?: 'button' | 'link'
  /** On a fill of its own, where `fg` and the accent don't show. */
  color?: string
  /** Named more fully than its text, where that alone is vague ("Retry"). */
  accessibilityLabel?: string
  style?: ViewStyle
}

/** An action as underlined text, with a 44px target. Internal: a screen's own actions are `Button`s. */
export const LinkButton = ({ label, onPress, strong = false, busy = false, role = 'button', color, accessibilityLabel, style }: LinkButtonProps) => {
  const { tokens, font } = useTheme()
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={busy}
      activeOpacity={0.7}
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy, disabled: busy }}
      aria-busy={busy}
      style={[{ minHeight: 44, minWidth: 44, justifyContent: 'center', alignSelf: 'flex-start' }, style]}
    >
      <Text
        style={{
          fontSize: 14,
          color: color ?? (busy ? tokens.fg3 : tokens.fg),
          textDecorationLine: 'underline',
          textDecorationColor: color ?? tokens.accent,
          opacity: color && busy ? 0.6 : 1,
          ...font('body', strong ? 'semibold' : 'medium'),
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  )
}
