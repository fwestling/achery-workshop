import { useState, type Ref } from 'react'
import { Image, Pressable, Text, View, type ImageSourcePropType } from 'react-native'
import { accentColors, spacing, type AccentColor } from 'achery-ui/tokens'
import type { GlyphName } from '../../types/components'
import { useTheme } from '../theme/ThemeContext'
import { useRowActions, type ActionSheetItem } from './ActionSheet'
import { Badge } from './Badge'
import { Checkbox } from './Checkbox'
import { Glyph } from './Glyph'
import { IconButton } from './IconButton'
import { useShownRow } from './shownRow'
import { ToggleTrack } from './Toggle'

export interface ListRowProps {
  title: string
  /** One line under the title, facts joined with " · ". */
  detail?: string
  /** A checkbox, a glyph (only when it tells rows apart) or a 48px picture. */
  leading?: { checkbox: boolean; onToggle: () => void } | { glyph: GlyphName } | { image: ImageSourcePropType }
  value?: string
  /** A square of an accent before `value`, which names it. */
  swatch?: AccentColor
  badge?: { label: string; hue?: AccentColor }
  /**
   * What pressing the row does:
   * - `'chevron'` — opens a screen
   * - `'check'` — this is the one chosen from a set
   * - `{ toggle, onToggle }` — flips the switch
   * - `{ more }` — has actions, in a sheet. Pressing the row opens the item, or the sheet when there is no `onPress`
   */
  trailing?: 'chevron' | 'check' | { toggle: boolean; onToggle: () => void } | { more: ActionSheetItem[] }
  onPress?: () => void
  /**
   * For a row that opens a screen: the actions in that screen's `more`, which pressing and holding the row opens
   * early. A row in a `SwipeableRow` takes that one's, and a row with `more` uses those.
   */
  actions?: ActionSheetItem[]
  /** In a list with a `QuickAdd`: the item's id, so a row just added is scrolled to and lit for two seconds. */
  id?: string
  /** Struck through. */
  done?: boolean
  /** Can't be used now: let `detail` say why. */
  disabled?: boolean
  /** `danger` is for settings and action sheets only. */
  tone?: 'default' | 'danger'
  /** Let the title and detail run to more lines, where the full text matters. */
  wrap?: boolean
  /** No hairline: the last row in a block. A `Section` sets it on a row put straight into it. */
  last?: boolean
  /** @default title, detail, value and badge */
  accessibilityLabel?: string
  testID?: string
  /** The part that is pressed, to move a screen reader back to it. */
  ref?: Ref<View>
}

const GUTTER = spacing.sp6

/**
 * The default row for lists, settings and related items: borderless, on a hairline, 56px or taller. When each
 * item has more to show than a row can hold, use `ListCard`.
 *
 * It fills edge to edge when pressed, so it goes in a parent with 16px of side padding, which a `Screen` has.
 *
 * @example
 * ```tsx
 * <ListRow title="Christmas" detail="24 Dec · 8 items" trailing="chevron" onPress={openList} />
 * <ListRow title="Water the ferns" leading={{ checkbox: done, onToggle }} done={done} trailing={{ more: actions }} />
 * <ListRow title="Share crash data" trailing={{ toggle: on, onToggle }} />
 * <ListRow title="Delete list…" tone="danger" onPress={askToDelete} />
 * ```
 */
export const ListRow = ({
  title, detail, leading, value, swatch, badge, trailing, onPress, actions: held, id, done = false, disabled = false, tone = 'default', wrap = false,
  last = false, accessibilityLabel, testID, ref,
}: ListRowProps) => {
  const { tokens, dark, font } = useTheme()
  const [pressed, setPressed] = useState(false)
  const danger = tone === 'danger'
  const more = typeof trailing === 'object' && 'more' in trailing ? trailing.more : undefined
  const toggle = typeof trailing === 'object' && 'toggle' in trailing ? trailing : undefined
  const checkbox = leading && 'checkbox' in leading ? leading : undefined
  const actions = useRowActions(title, more ?? held, detail)
  const { ref: shownRef, shown } = useShownRow(id)
  const press = toggle ? toggle.onToggle : (onPress ?? (more ? actions.open : undefined))

  const titleColor = disabled || done ? tokens.fg3 : danger ? tokens.danger : tokens.fg
  const lines = wrap ? {} : { numberOfLines: 1 }
  const label = accessibilityLabel ?? [title, detail, value, badge?.label].filter(Boolean).join(', ')

  const content = (
    <>
      {leading && 'glyph' in leading && (
        <Glyph name={leading.glyph} size={20} color={disabled ? tokens.fg3 : danger ? tokens.danger : tokens.fg} />
      )}
      {leading && 'image' in leading && (
        <Image
          source={leading.image}
          accessible={false}
          style={{ width: 48, height: 48, borderWidth: 1, borderColor: tokens.borderMute, backgroundColor: tokens.bgSunken }}
        />
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          {...lines}
          style={{
            fontSize: 16,
            color: titleColor,
            ...font('body', danger ? 'semibold' : done ? 'regular' : 'medium'),
            ...(done && { textDecorationLine: 'line-through' as const }),
          }}
        >
          {title}
        </Text>
        {detail && <Text {...lines} style={{ fontSize: 14, color: tokens.fg2, ...font('body') }}>{detail}</Text>}
      </View>
      {swatch && (
        <View
          style={{
            width: 18, height: 18, marginRight: -spacing.sp2, borderWidth: 1, borderColor: tokens.border,
            backgroundColor: accentColors[swatch][dark ? 'light' : 'main'],
          }}
        />
      )}
      {value && (
        <Text
          numberOfLines={1}
          style={{ maxWidth: '50%', fontSize: 14, color: tokens.fg2, fontVariant: ['tabular-nums'], ...font('body') }}
        >
          {value}
        </Text>
      )}
      {badge && <Badge dot style={{ alignSelf: 'center' }} {...(badge.hue && { hue: badge.hue })}>{badge.label}</Badge>}
      {trailing === 'chevron' && !danger && (
        <Glyph name="chevron-right" size={18} color={tokens.fg3} style={{ marginRight: -spacing.sp2 }} />
      )}
      {trailing === 'check' && <Glyph name="tick" size={20} color={tokens.accent} />}
      {toggle && <View style={{ opacity: disabled ? 0.5 : 1 }}><ToggleTrack on={toggle.toggle} /></View>}
    </>
  )

  const layout = {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.sp5,
    paddingVertical: 9,
    paddingLeft: checkbox ? 0 : GUTTER,
    paddingRight: more ? spacing.sp5 : GUTTER,
  }

  return (
    <View
      ref={shownRef}
      testID={testID}
      style={{
        flexDirection: 'row',
        alignItems: 'stretch',
        minHeight: 56,
        marginHorizontal: -GUTTER,
        backgroundColor: pressed || shown ? tokens.surface2 : 'transparent',
      }}
    >
      {checkbox && (
        <Checkbox
          checked={checkbox.checkbox}
          onChange={checkbox.onToggle}
          disabled={disabled}
          accessibilityLabel={title}
          style={{ paddingLeft: GUTTER, paddingRight: spacing.sp5 }}
        />
      )}
      {press || disabled || actions.hasActions ? (
        <Pressable
          ref={(row) => {
            actions.rowRef.current = row
            if (typeof ref === 'function') ref(row)
            else if (ref) ref.current = row
          }}
          {...actions.pressProps}
          onPress={press}
          disabled={disabled}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          accessibilityRole={toggle ? 'switch' : 'button'}
          accessibilityLabel={label}
          accessibilityState={{
            disabled,
            ...(toggle && { checked: toggle.toggle }),
            ...(trailing === 'check' && { selected: true }),
          }}
          // The same as aria-*: React Native reads either, react-native-web (the docs site) only these
          aria-disabled={disabled}
          {...(toggle && { 'aria-checked': toggle.toggle })}
          {...(trailing === 'check' && { 'aria-selected': true })}
          style={layout}
        >
          {content}
        </Pressable>
      ) : (
        <View accessible {...(accessibilityLabel && { accessibilityLabel })} style={layout}>{content}</View>
      )}
      {more && !disabled && (
        <IconButton
          glyph="more"
          label={`More actions for ${title}`}
          onPress={actions.open}
          style={{ marginRight: GUTTER - spacing.sp5 }}
        />
      )}
      {!last && (
        <View
          style={{
            pointerEvents: 'none', position: 'absolute', left: GUTTER, right: GUTTER, bottom: 0, height: 1,
            backgroundColor: tokens.borderMute,
          }}
        />
      )}
      {actions.sheet}
    </View>
  )
}
