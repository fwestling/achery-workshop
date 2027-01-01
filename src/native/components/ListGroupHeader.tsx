import { Text, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'

export interface ListGroupHeaderProps {
  title: string
  count?: number
}

/**
 * A full-width band that names a group inside one list: a `SectionList`'s `renderSectionHeader`, with
 * `stickySectionHeadersEnabled`. Leave out groups with nothing in them, and skip the headers when there is one
 * group or fewer than about eight items.
 *
 * It runs edge to edge, so like `ListRow` it goes in a parent with 16px of side padding, which a `Screen` has.
 */
export const ListGroupHeader = ({ title, count }: ListGroupHeaderProps) => {
  const { tokens, font } = useTheme()
  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={count === undefined ? title : `${title}, ${count}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sp4,
        minHeight: 36,
        // Over the hairline of the row above, so there is one line between them and not two
        marginTop: -1,
        marginHorizontal: -spacing.sp6,
        paddingHorizontal: spacing.sp6,
        paddingVertical: spacing.sp2,
        backgroundColor: tokens.bg2,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: tokens.borderMute,
      }}
    >
      <Text style={{ flexShrink: 1, fontSize: 14, color: tokens.fg, ...font('body', 'semibold') }}>{title}</Text>
      {count !== undefined && <Text style={{ fontSize: 12, color: tokens.fg2, ...font('mono') }}>{count}</Text>}
    </View>
  )
}
