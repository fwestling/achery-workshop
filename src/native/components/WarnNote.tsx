import { Text, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'
import { Marker } from './Marker'

export interface WarnNoteProps {
  /** What will happen, in one sentence: "Anyone with the link can see this list and claim items." */
  children: string
}

/**
 * A caution in running text, directly under the control it is about: a consequence of something the person chose or
 * is about to choose. One per section. For something going wrong now, use `StatusBanner`.
 *
 * @example
 * ```tsx
 * <ListRow title="Anyone with the link" trailing={{ toggle: open, onToggle }} last />
 * <WarnNote>Anyone with the link can see this list and claim items.</WarnNote>
 * ```
 */
export const WarnNote = ({ children }: WarnNoteProps) => {
  const { tokens, font } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginVertical: spacing.sp4 }}>
      <Marker color={tokens.warn} />
      <Text style={{ flex: 1, fontSize: 14, lineHeight: 20, color: tokens.fg, ...font('body') }}>{children}</Text>
    </View>
  )
}
