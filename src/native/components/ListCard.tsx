import { useState } from 'react'
import { Image, Pressable, Text, View, type ImageSourcePropType } from 'react-native'
import { shadows, spacing, type AccentColor } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'
import { useRowActions, type ActionSheetItem } from './ActionSheet'
import { Badge } from './Badge'
import { Card } from './Card'
import { IconButton } from './IconButton'

export interface ListCardProps {
  title: string
  /** One line. */
  detail?: string
  /** A 64px picture. */
  image?: ImageSourcePropType
  /** Up to three, along the foot: words, or a badge. */
  facts?: (string | { badge: string; hue?: AccentColor })[]
  /** Actions, in a sheet behind `more`, or by pressing and holding the card. */
  more?: ActionSheetItem[]
  onPress: () => void
  /** The first under a section's label, which it sits closer to. A `Section` sets it on a card put straight into it. */
  first?: boolean
  /** @default title, detail, then the facts */
  accessibilityLabel?: string
  testID?: string
}

const MAX_FACTS = 3

/**
 * A stamped card for one item in a list, for when each has a picture, a status or three or more facts and there
 * are about twenty or fewer. Use `ListRow` for settings, anything ticked off, search results and long lists, and
 * don't mix the two in one section.
 *
 * The whole card opens the item, and the only other control is `more`.
 *
 * @example
 * ```tsx
 * <ListCard title="Christmas" detail="24 December" facts={[{ badge: 'Shared' }, '4 items, 2 claimed']} onPress={openList} />
 * ```
 */
export const ListCard = ({
  title, detail, image, facts = [], more, onPress, first = false, accessibilityLabel, testID,
}: ListCardProps) => {
  const { tokens, font } = useTheme()
  const [pressed, setPressed] = useState(false)
  const actions = useRowActions(title, more, detail)
  const foot = facts.slice(0, MAX_FACTS)
  const label =
    accessibilityLabel ??
    [title, detail, ...foot.map((fact) => (typeof fact === 'string' ? fact : fact.badge))].filter(Boolean).join(', ')

  return (
    <Card
      variant="stamp"
      padding="none"
      testID={testID}
      style={{
        borderWidth: 1,
        marginTop: first ? spacing.sp2 : spacing.sp5,
        // Keeps the stamp inside the page margin
        marginRight: 2,
        // boxShadow rather than Card's shadow props and elevation, which Android draws as a soft grey blur
        shadowOpacity: 0,
        elevation: 0,
        ...(pressed
          ? { transform: [{ translateX: 2 }, { translateY: 2 }] }
          : { boxShadow: `${shadows.stamp} ${tokens.border}` }),
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <Pressable
          ref={actions.rowRef}
          {...actions.pressProps}
          onPress={onPress}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={{
            flex: 1,
            minWidth: 0,
            flexDirection: 'row',
            gap: spacing.sp5,
            paddingVertical: spacing.sp5,
            paddingLeft: 14,
            paddingRight: more ? 0 : 14,
          }}
        >
          {image !== undefined && (
            <Image
              source={image}
              accessible={false}
              style={{ width: 64, height: 64, borderWidth: 1, borderColor: tokens.borderMute, backgroundColor: tokens.bgSunken }}
            />
          )}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={2} style={{ fontSize: 18, color: tokens.fg, ...font('display', 'bold') }}>{title}</Text>
            {detail && (
              <Text numberOfLines={1} style={{ marginTop: spacing.sp1, fontSize: 14, color: tokens.fg2, ...font('body') }}>
                {detail}
              </Text>
            )}
            {foot.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: spacing.sp3, marginTop: spacing.sp4 }}>
                {foot.map((fact) =>
                  typeof fact === 'string' ? (
                    <Text key={fact} style={{ fontSize: 14, color: tokens.fg2, ...font('body') }}>{fact}</Text>
                  ) : (
                    <Badge key={fact.badge} dot style={{ alignSelf: 'center' }} {...(fact.hue && { hue: fact.hue })}>{fact.badge}</Badge>
                  ),
                )}
              </View>
            )}
          </View>
        </Pressable>
        {more && <IconButton glyph="more" label={`More actions for ${title}`} onPress={actions.open} />}
      </View>
      {actions.sheet}
    </Card>
  )
}
