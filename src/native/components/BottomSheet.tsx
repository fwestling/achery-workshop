import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Animated, Keyboard, Modal, PanResponder, Platform, Pressable, TouchableOpacity,
  useWindowDimensions, View, Text, ScrollView,
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { palette, spacing } from 'achery-ui/tokens'
import { focusScreenReader } from '../hooks/announce'
import { useReduceMotion } from '../hooks/useReduceMotion'
import { useTheme } from '../theme/ThemeContext'
import type { GlyphName } from '../../types/components'
import { Glyph } from './Glyph'
import { IconButton } from './IconButton'
import { SHEET_CLOSE_MS } from './sheetTiming'

/** How far down the title has to be swiped for the sheet to close. */
const SWIPE_CLOSE = 80

export interface BottomSheetProps {
  /** Whether the sheet is visible. */
  open: boolean
  /** Called when the user dismisses: a press outside, a swipe down on the title, Back, or the close button. */
  onClose: () => void
  /**
   * Sheet title — rendered in the drag-bar row as a small-caps eyebrow.
   * Omit for action-only sheets with no header label.
   */
  title?: string
  /**
   * `heading` sets the title larger, with no line under it, and moves screen readers to it. It is for a sheet about
   * one thing, such as its actions; leave it out when a field takes the focus.
   * @default 'bar'
   */
  titleStyle?: 'bar' | 'heading'
  /** One line under a `heading`, when it helps tell this apart from others like it. */
  detail?: string
  /**
   * Show an explicit close button in the header row. Useful when the sheet
   * has a title and the scrim tap alone isn't discoverable enough.
   * @default false
   */
  showClose?: boolean
  children: React.ReactNode
  /**
   * Clip content at this height and make the body scrollable.
   * When unset the sheet grows with its content (up to ~80% of screen height
   * before the OS clips it).
   */
  maxContentHeight?: number
  /**
   * Lift the whole sheet above the on-screen keyboard so inputs and their
   * results/rows stay visible (the sheet is bottom-anchored, so without this a
   * focused field's lower content hides behind the keyboard). While the keyboard
   * is up, the scrollable body is also shortened to keep the lifted sheet fully
   * on-screen. Set `false` for sheets that manage their own keyboard avoidance.
   * @default true
   */
  avoidKeyboard?: boolean
  style?: ViewStyle
}

/**
 * BottomSheet — rung 5 of the disclosure ladder.
 *
 * Slides up from the bottom for action clusters and short edits: row overflow
 * menus, filter panels, quick-add composers.
 *
 * Achery rules:
 * - 2px ink top-rule (not a soft pill handle)
 * - Scrim: `palette.inkDeep` at 60%, in both themes
 * - Slide animation ≤320ms; with Reduce Motion it appears in place
 * - Square corners — never iOS soft-corner card
 * - Content rows are 56px tall; `SheetRow` is. Your own rows need the 44px touch floor at least
 *
 * @example
 * ```tsx
 * <BottomSheet open={open} onClose={() => setOpen(false)} title="Row actions">
 *   <SheetRow label="Edit" glyph="edit" onPress={handleEdit} />
 *   <SheetRow label="Delete" glyph="trash" onPress={handleDelete} danger />
 * </BottomSheet>
 * ```
 */
export const BottomSheet = ({
  open,
  onClose,
  title,
  titleStyle = 'bar',
  detail,
  showClose = false,
  children,
  maxContentHeight,
  avoidKeyboard = true,
  style,
}: BottomSheetProps) => {
  const { tokens, font } = useTheme()
  const insets = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()

  const reduceMotion = useReduceMotion()
  const slideAnim = useRef(new Animated.Value(0)).current  // 0 = hidden (translated down), 1 = visible
  const scrimAnim = useRef(new Animated.Value(0)).current

  // Swiping the title down closes it. The sheet always settles back: if the app asks before closing, it is still here
  const dragAnim = useRef(new Animated.Value(0)).current
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose }, [onClose])
  const headerPan = useMemo(() => {
    const settle = () => Animated.timing(dragAnim, { toValue: 0, duration: 160, useNativeDriver: true }).start()
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => g.dy > 6 && g.dy > Math.abs(g.dx),
      onPanResponderMove: (_e, g) => dragAnim.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_e, g) => {
        if (g.dy > SWIPE_CLOSE || g.vy > 0.8) close.current()
        settle()
      },
      onPanResponderTerminate: settle,
    })
  }, [dragAnim])

  const heading = titleStyle === 'heading'
  const titleRef = useRef<View>(null)
  useEffect(() => {
    if (!open || !heading) return
    const timer = setTimeout(() => focusScreenReader(titleRef.current), SHEET_CLOSE_MS)
    return () => clearTimeout(timer)
  }, [open, heading])

  // Keyboard avoidance: lift the sheet by (keyboardHeight − bottom inset), since
  // the sheet already pads `insets.bottom` and would otherwise double-count it.
  const [keyboardOffset, setKeyboardOffset] = useState(0)
  useEffect(() => {
    if (!avoidKeyboard) return
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow'
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide'
    const show = Keyboard.addListener(showEvt, (e) =>
      setKeyboardOffset(Math.max(0, e.endCoordinates.height - insets.bottom)),
    )
    const hide = Keyboard.addListener(hideEvt, () => setKeyboardOffset(0))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [avoidKeyboard, insets.bottom])

  useEffect(() => {
    if (reduceMotion) {
      slideAnim.setValue(open ? 1 : 0)
      scrimAnim.setValue(open ? 1 : 0)
    } else if (open) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scrimAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start()
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(scrimAnim, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start()
    }
  }, [open, slideAnim, scrimAnim, reduceMotion])

  // Translate from 100% (off-screen below) to 0% (in place).
  // We use a fixed large value since we don't know the sheet height upfront;
  // the sheet slides up from far enough below that it's never partially visible.
  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [600, 0],
  })

  const scrimOpacity = scrimAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.6],
  })

  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Scrim */}
      <Animated.View
        style={{
          ...StyleSheet.absoluteFillObject,
          backgroundColor: palette.inkDeep,
          opacity: scrimOpacity,
        }}
      />

      {/* Tapping the scrim dismisses */}
      <Pressable
        style={{ flex: 1 }}
        onPress={onClose}
        accessibilityLabel={title ? `Close ${title}` : 'Close'}
      />

      {/* Sheet panel */}
      <Animated.View
        style={[
          {
            backgroundColor: tokens.surface,
            borderTopWidth: 2,
            borderTopColor: tokens.border,
            // Square corners — spec is explicit about this
            borderRadius: 0,
            // Clear the home indicator so the last row is never cut off / hard
            // to tap on devices with a bottom safe area.
            paddingBottom: Math.max(insets.bottom, spacing.sp4),
            // Lift above the keyboard when a field inside is focused.
            marginBottom: keyboardOffset,
            transform: [{ translateY: Animated.add(translateY, dragAnim) }],
          },
          style,
        ]}
      >
        {/* Header row — only rendered when title or close button is present */}
        {(title || showClose) && (
          <View
            {...headerPan.panHandlers}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: spacing.sp5,
              paddingHorizontal: spacing.sp6,
              ...(heading
                ? { paddingTop: spacing.sp6, paddingBottom: spacing.sp4 }
                : { paddingVertical: spacing.sp4, borderBottomWidth: 1, borderBottomColor: tokens.borderMute }),
              minHeight: 44,
            }}
          >
            {title ? (
              <View
                ref={titleRef}
                accessible
                accessibilityRole="header"
                accessibilityLabel={detail ? `${title}, ${detail}` : title}
                style={{ flexShrink: 1 }}
              >
                <Text
                  style={{
                    // The side-panel header: a slab title, sentence case
                    fontSize: heading ? 20 : 16,
                    ...font('display', 'bold'),
                    color: tokens.fg,
                  }}
                >
                  {title}
                </Text>
                {detail && <Text numberOfLines={1} style={{ marginTop: spacing.sp1, fontSize: 16, color: tokens.fg2, ...font('body') }}>{detail}</Text>}
              </View>
            ) : (
              <View />
            )}
            {showClose && (
              // Its glyph is level with the title and ends at the padding, and it makes the row no taller
              <IconButton
                glyph="close"
                label={title ? `Close ${title}` : 'Close'}
                onPress={onClose}
                style={{ marginRight: -12, marginVertical: -12 }}
              />
            )}
          </View>
        )}

        {/* Content. While the keyboard is up, cap the scroll body so the lifted
            sheet + its header stay on-screen (leaving room for the header row and
            top breathing space); otherwise honour the caller's maxContentHeight.

            The container is ALWAYS a ScrollView — never conditionally a plain
            View — so that toggling `keyboardOffset` (e.g. an `autoFocus` field
            raising the keyboard on open) only changes `maxHeight` and never
            remounts the children. Swapping the container element used to remount
            the subtree, which with an autoFocus input could re-fire the keyboard
            and oscillate into a keyboardDidShow/Hide loop that froze the JS
            thread. `maxHeight: undefined` simply means "no cap". */}
        {(() => {
          const keyboardCap =
            keyboardOffset > 0
              ? Math.max(160, windowHeight - keyboardOffset - insets.bottom - 140)
              : undefined
          const effectiveMax =
            maxContentHeight != null && keyboardCap != null
              ? Math.min(maxContentHeight, keyboardCap)
              : (maxContentHeight ?? keyboardCap)

          return (
            <ScrollView
              style={{ maxHeight: effectiveMax }}
              showsVerticalScrollIndicator={false}
              bounces={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          )
        })()}
      </Animated.View>
    </Modal>
  )
}

/**
 * A single row inside a BottomSheet — 56px tall, hairline divider. Optionally a glyph, a line of
 * detail, a value, and a tick for the one chosen from a set.
 *
 * @example
 * ```tsx
 * <SheetRow label="Archive" glyph="archive" onPress={handleArchive} />
 * <SheetRow label="Sort by" value="Name" onPress={openSort} />
 * <SheetRow label="Name" detail="A to Z" checked={sort === 'name'} onPress={() => setSort('name')} />
 * <SheetRow label="Delete" glyph="trash" onPress={handleDelete} danger />
 * ```
 */
export interface SheetRowProps {
  label: string
  onPress: () => void
  /** Glyph before the label. Use it on every row of a sheet or on none. */
  glyph?: GlyphName
  /** A second line under the label, kept to one line. */
  detail?: string
  /** The current value, at the end of the row. */
  value?: string
  /**
   * For a row that is one choice from a set: `true` ticks it, `false` says it isn't the chosen one. Screen
   * readers then hear a radio button. Leave it out for rows that act.
   */
  checked?: boolean
  /** Tint the label and glyph with the danger colour. */
  danger?: boolean
  /** Render a right-side accessory, after `value` and the tick. */
  accessory?: React.ReactNode
  /** Can't be used now: let `detail` say why. */
  disabled?: boolean
}

export const SheetRow = ({
  label, onPress, glyph, detail, value, checked, danger = false, accessory, disabled = false,
}: SheetRowProps) => {
  const { tokens, font } = useTheme()
  // Disabled greys the label only: `detail` is where the reason goes, so it has to stay readable
  const color = disabled ? tokens.fg3 : danger ? tokens.danger : tokens.fg
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      activeOpacity={0.7}
      accessibilityRole={checked === undefined ? 'button' : 'radio'}
      // aria-checked rather than accessibilityState: React Native reads both, react-native-web only this
      {...(checked !== undefined ? { 'aria-checked': checked } : {})}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sp5,
        minHeight: 56,
        paddingHorizontal: spacing.sp6,
        paddingVertical: spacing.sp4,
        borderBottomWidth: 1,
        borderBottomColor: tokens.borderMute,
      }}
    >
      {glyph && <Glyph name={glyph} size={20} color={color} />}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, color, ...font('body', danger ? 'semibold' : 'medium') }}>{label}</Text>
        {detail && (
          <Text numberOfLines={1} style={{ fontSize: 14, color: tokens.fg2, ...font('body') }}>
            {detail}
          </Text>
        )}
      </View>
      {value && (
        <Text numberOfLines={1} style={{ maxWidth: '50%', fontSize: 14, color: tokens.fg2, ...font('body') }}>
          {value}
        </Text>
      )}
      {checked && <Glyph name="tick" size={20} color={tokens.accent} />}
      {accessory}
    </TouchableOpacity>
  )
}

// Local StyleSheet substitute — avoids importing from RN at module level
// purely for absoluteFillObject. This is inlined to keep the dep footprint minimal.
const StyleSheet = {
  absoluteFillObject: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
}
