import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import type { GlyphName } from '../../types/components'
import { useTheme } from '../theme/ThemeContext'
import { Glyph } from './Glyph'

/** What `EmptyState` and `ErrorState` share: glyph, heading, one sentence and what to press, from the left margin. */
export const StateMessage = ({ glyph, color, title, hint, children }: {
  glyph: GlyphName
  color: string
  title: string
  hint: string
  children?: ReactNode
}) => {
  const { tokens, font } = useTheme()
  return (
    <View style={{ alignItems: 'flex-start', paddingTop: spacing.sp10, maxWidth: 310 }}>
      {/* Pulled left by the space inside the glyph, so its ink starts on the margin. The compass has less. */}
      <View style={{ marginLeft: glyph === 'compass' ? -7 : -10, marginBottom: 14 }}>
        <Glyph name={glyph} size={56} color={color} />
      </View>
      <Text accessibilityRole="header" style={{ marginBottom: spacing.sp3, fontSize: 20, color: tokens.fg, ...font('display', 'bold') }}>
        {title}
      </Text>
      <Text style={{ marginBottom: spacing.sp7, fontSize: 16, lineHeight: 23, color: tokens.fg2, ...font('body') }}>{hint}</Text>
      {children}
    </View>
  )
}
