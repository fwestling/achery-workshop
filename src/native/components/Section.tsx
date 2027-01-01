import { Children, cloneElement, isValidElement, type ReactNode } from 'react'
import { Text, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'
import { AccentPicker, type AccentPickerProps } from './AccentPicker'
import { LinkButton } from './LinkButton'
import { ListCard, type ListCardProps } from './ListCard'
import { ListRow, type ListRowProps } from './ListRow'
import { SwipeableRow, type SwipeableRowProps } from './SwipeableRow'
import { ThemeChoice, type ThemeChoiceProps } from './ThemeChoice'

export interface SectionProps {
  /** In sentence case: the style capitalises it, and screen readers hear it as written. */
  title: string
  /** One sentence under the label. */
  caption?: string
  /** How many things are in it, after the hairline. Not with `action`. */
  count?: number
  /** One text action, after the hairline. */
  action?: { label: string; onPress: () => void }
  /** The first on a screen, which sits closer to the header. `Screen` sets it on its first child. */
  first?: boolean
  children?: ReactNode
}

/**
 * A titled block of a screen: a small-caps label with a hairline running to the edge. It divides a screen into
 * subjects (Details, Usual week, People); to divide one collection into groups, use `ListGroupHeader`.
 *
 * Rows and cards put straight into it get the right edges: no hairline under the last `ListRow`, and a `ListCard`
 * close to the label, in a `SwipeableRow` or not. One wrapped in a component of your own needs its `last` or `first` passed on.
 *
 * @example
 * ```tsx
 * <Section title="People" caption="They can see the list and claim items." action={{ label: 'Invite', onPress: invite }}>
 *   <ListRow title="Mia Okafor" detail="Can claim items" trailing="chevron" onPress={openPerson} />
 * </Section>
 * ```
 */
export const Section = ({ title, caption, count, action, first = false, children }: SectionProps) => {
  const { tokens, font } = useTheme()
  return (
    <View style={{ marginTop: first ? spacing.sp6 : spacing.sp8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sp5, minHeight: 20, marginBottom: spacing.sp2 }}>
        <Text
          accessibilityRole="header"
          accessibilityLabel={title}
          style={{
            flexShrink: 1,
            fontSize: 12,
            letterSpacing: 0.72,
            textTransform: 'uppercase',
            color: tokens.fg2,
            ...font('body', 'semibold'),
          }}
        >
          {title}
        </Text>
        <View style={{ flex: 1, minWidth: spacing.sp5, height: 1, backgroundColor: tokens.borderMute }} />
        {action ? (
          <LinkButton label={action.label} onPress={action.onPress} style={{ marginVertical: -spacing.sp5, alignItems: 'flex-end' }} />
        ) : count !== undefined ? (
          <Text style={{ fontSize: 12, color: tokens.fg3, ...font('mono') }}>{count}</Text>
        ) : null}
      </View>
      {caption && (
        <Text style={{ marginBottom: spacing.sp2, fontSize: 14, color: tokens.fg2, ...font('body') }}>{caption}</Text>
      )}
      {markEnds(children)}
    </View>
  )
}

/** What ends a block differently from the middle of one. */
type EndProps = ListRowProps | AccentPickerProps | ThemeChoiceProps
const ENDS: unknown[] = [ListRow, AccentPicker, ThemeChoice]

const markEnds = (children: ReactNode): ReactNode => {
  const all = Children.toArray(children)
  const end = all.length - 1
  const mark = (child: ReactNode, i: number): ReactNode => {
    if (isValidElement<SwipeableRowProps>(child) && child.type === SwipeableRow) {
      return cloneElement(child, { children: mark(child.props.children, i) })
    }
    if (i === 0 && isValidElement<ListCardProps>(child) && child.type === ListCard) return cloneElement(child, { first: true })
    if (i === end && isValidElement<EndProps>(child) && ENDS.includes(child.type)) return cloneElement(child, { last: true })
    return child
  }
  return all.map(mark)
}
