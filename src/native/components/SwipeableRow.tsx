import { isValidElement, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Animated, PanResponder, Pressable, Text, View, type GestureResponderEvent, type PanResponderGestureState } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { warnOnce } from '../../utils/deprecate'
import { useReduceMotion } from '../hooks/useReduceMotion'
import { useTheme } from '../theme/ThemeContext'
import { RowActionsContext, type ActionSheetItem } from './ActionSheet'
import { Glyph } from './Glyph'
import { ListCard, type ListCardProps } from './ListCard'
import { clearOpenRow, setOpenRow, touchOpenRow } from './openRow'

export interface SwipeableRowProps {
  /** Everything that can be done to the item: the same list as its sheet, which pressing and holding opens. */
  actions: ActionSheetItem[]
  /** The labels of the one or two to show: the one people use most, and Delete. */
  swipe: [string] | [string, string]
  /** One `ListRow` or `ListCard`. */
  children: ReactNode
}

const BUTTON = 72
/** How far past its buttons a row is swiped to do the right-hand action. */
const LONG_SWIPE = 72

/**
 * Wraps a `ListRow` or `ListCard` so that swiping left shows one or two of its actions, which slide over the row from
 * the right. It's a shortcut: the same actions are in the row's sheet, and are screen-reader actions on the row.
 *
 * Delete is always on the right edge. A long swipe does the right-hand action, if it is `undoable`. One row is open at
 * a time; inside a `Screen`, pressing elsewhere or scrolling closes it.
 *
 * @example
 * ```tsx
 * <SwipeableRow actions={actions} swipe={['Skip today', 'Delete']}>
 *   <ListRow title="Order brass screws" detail="M4, countersunk" leading={{ checkbox: done, onToggle }} trailing={{ more: actions }} />
 * </SwipeableRow>
 * ```
 */
export const SwipeableRow = ({ actions, swipe, children }: SwipeableRowProps) => {
  const reduceMotion = useReduceMotion()
  // How much of the buttons shows, in px
  const x = useRef(new Animated.Value(0)).current
  const resting = useRef(0)
  const [showing, setShowing] = useState(false)
  const [open, setOpen] = useState(false)

  const shown = swipe
    .map((label) => actions.find((action) => action.label === label))
    .filter((action): action is ActionSheetItem => !!action && action.disabled === undefined)
    // Delete goes on the edge, whatever order they were given in
    .sort((a, b) => Number(a.tone === 'danger') - Number(b.tone === 'danger'))
  const width = shown.length * BUTTON
  const edge = shown.at(-1)

  const missing = swipe.filter((label) => !actions.some((action) => action.label === label)).join(', ')
  useEffect(() => {
    if (missing) warnOnce(`A SwipeableRow swipes to “${missing}”, which isn’t the label of one of its actions.`)
  }, [missing])

  const settle = (to: number) => {
    resting.current = to
    setOpen(to > 0)
    if (to > 0) {
      setShowing(true)
      setOpenRow(self)
    } else {
      clearOpenRow(self)
    }
    const done = () => { if (resting.current === 0) setShowing(false) }
    if (reduceMotion) {
      x.setValue(to)
      done()
    } else {
      // Widths can't run on the native driver
      Animated.timing(x, { toValue: to, duration: 160, useNativeDriver: false }).start(done)
    }
  }

  const latest = useRef({ settle, width, edge, reduceMotion })
  latest.current = { settle, width, edge, reduceMotion }
  const self = useMemo(() => ({ close: () => latest.current.settle(0) }), [])
  useEffect(() => () => clearOpenRow(self), [self])

  // React Native counts from zero again once the gesture is ours, so what was moved before that is added back
  const lead = useRef(0)
  const pan = useMemo(() => {
    const reach = (g: PanResponderGestureState) => {
      const to = Math.max(0, resting.current - lead.current - g.dx)
      return latest.current.edge?.undoable ? to : Math.min(to, latest.current.width)
    }
    // Only to the left, unless it's open: a swipe from the left edge is the phone's Back
    const swiping = (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      lead.current = g.dx
      return latest.current.width > 0 && Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 2 && (g.dx < 0 || resting.current > 0)
    }
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: swiping,
      onMoveShouldSetPanResponder: swiping,
      // The list may not start scrolling halfway through
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => setShowing(true),
      onPanResponderMove: (_e, g) => { if (!latest.current.reduceMotion) x.setValue(reach(g)) },
      onPanResponderRelease: (_e, g) => {
        const now = latest.current
        const to = reach(g)
        if (now.edge?.undoable && to > now.width + LONG_SWIPE) {
          now.settle(0)
          now.edge.onPress()
          return
        }
        const flung = Math.abs(g.vx) > 0.5
        now.settle((flung ? g.vx < 0 : to > now.width / 2) ? now.width : 0)
      },
      onPanResponderTerminate: () => latest.current.settle(0),
    })
  }, [x])

  // Inside a card's edge and above its stamp; a row runs to the screen's edge
  const inset = isValidElement<ListCardProps>(children) && children.type === ListCard
    ? { top: (children.props.first ? spacing.sp2 : spacing.sp5) + 1, bottom: 1, right: 3 }
    : { top: 0, bottom: 0, right: -spacing.sp6 }

  return (
    <View {...pan.panHandlers}>
      <RowActionsContext.Provider value={actions}>{children}</RowActionsContext.Provider>
      {open && (
        // Pressing the row puts the buttons away, rather than opening it
        <Pressable accessible={false} aria-hidden onPress={self.close} style={{ position: 'absolute', top: 0, bottom: 0, left: -spacing.sp6, right: 0 }} />
      )}
      {showing && (
        <Animated.View
          // Screen readers have these as actions on the row
          aria-hidden
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          onStartShouldSetResponderCapture={() => { touchOpenRow(); return false }}
          style={{ position: 'absolute', ...inset, width: x, overflow: 'hidden' }}
        >
          <Animated.View
            style={{
              position: 'absolute', top: 0, bottom: 0, left: 0, flexDirection: 'row',
              width: x.interpolate({ inputRange: [0, width, width + 1], outputRange: [width, width, width + 1] }),
            }}
          >
            {shown.map((action) => (
              <SwipeButton
                key={action.label}
                action={action}
                fills={action === edge}
                onPress={() => {
                  self.close()
                  action.onPress()
                }}
              />
            ))}
          </Animated.View>
        </Animated.View>
      )}
    </View>
  )
}

const SwipeButton = ({ action, fills, onPress }: { action: ActionSheetItem; fills: boolean; onPress: () => void }) => {
  const { tokens, font } = useTheme()
  const danger = action.tone === 'danger'
  const color = danger ? tokens.onDanger : tokens.fg
  return (
    <Pressable
      tabIndex={-1}
      onPress={onPress}
      style={({ pressed }) => ({
        ...(fills ? { flex: 1, minWidth: BUTTON } : { width: BUTTON }),
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sp1,
        backgroundColor: danger ? tokens.dangerFill : tokens.surface2,
        borderLeftWidth: 1,
        borderLeftColor: tokens.border,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Glyph name={action.glyph} size={20} color={color} />
      <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ fontSize: 13, color, ...font('body', 'semibold') }}>
        {action.shortLabel ?? action.label}
      </Text>
    </Pressable>
  )
}
