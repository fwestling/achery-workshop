import type { ReactNode } from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { spacing } from 'achery-ui/tokens'
import { Glyph } from './Glyph'

export interface ScreenNavProps {
  /** Called when the leading cancel/back button is tapped. Only `Screen`, with `topInset`, can leave it out. */
  onBack?: (() => void) | undefined
  /** Label text for the leading button. @default 'Back' */
  backLabel?: string
  /** Screen title shown centred in the nav bar. */
  title: string
  /** Called when the trailing action button is tapped. */
  onAction?: () => void
  /** Label for the trailing action button. Required when `onAction` is provided. */
  actionLabel?: string
  /**
   * What screen readers call the trailing action, when `actionLabel` is a symbol (e.g. "⋯", which
   * VoiceOver reads as "horizontal ellipsis"). @default actionLabel
   */
  actionAccessibilityLabel?: string
  /** Disables the trailing action button. */
  actionDisabled?: boolean
  /**
   * Drop the built-in status-bar clearance (top padding becomes symmetric with
   * the bottom). Use when the screen already provides safe-area top inset — e.g.
   * wrapping in `<SafeAreaView edges={['top']}>` — so the bar isn't double-padded.
   * @default false
   */
  compact?: boolean
  /**
   * The status bar's height, for the bar as the mobile patterns draw it: a chevron and "Back" in a 52px bar
   * below exactly this much clearance. `Screen` sets it; a new screen should use `Screen` rather than this.
   */
  topInset?: number
  /** One icon button at the end, in place of `onAction` and `actionLabel`. */
  trailing?: ReactNode
}

/**
 * Navigation bar for modal push screens (Expo Router `Stack`). Renders a
 * leading back button, a centred title (truncates to one line so it never
 * pushes the trailing action off-screen), and an optional trailing action
 * button. Includes built-in status-bar top padding; pass `compact` when the
 * screen already supplies a safe-area top inset to avoid double-padding.
 *
 * @example
 * ```tsx
 * <ScreenNav
 *   onBack={() => router.back()}
 *   title="New task"
 *   onAction={handleSave}
 *   actionLabel="Save"
 *   actionDisabled={isPending}
 * />
 * ```
 */
export const ScreenNav = ({
  onBack,
  backLabel = 'Back',
  title,
  onAction,
  actionLabel,
  actionAccessibilityLabel,
  actionDisabled = false,
  compact = false,
  topInset,
  trailing,
}: ScreenNavProps) => {
  const { tokens, font } = useTheme()
  const framed = topInset !== undefined
  // Equal sides keep the title centred
  const side = framed ? 88 : 48

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        ...(framed
          ? { paddingHorizontal: spacing.sp2, paddingTop: topInset, minHeight: topInset + 53 }
          : { paddingHorizontal: spacing.sp4, paddingTop: compact ? spacing.sp3 : 56, paddingBottom: spacing.sp3 }),
        backgroundColor: tokens.surface,
        borderBottomWidth: 1,
        borderBottomColor: tokens.border,
      }}
    >
      {onBack ? (
        <TouchableOpacity
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          {...(!framed && { hitSlop: { top: 12, bottom: 12, left: 12, right: 12 } })}
          style={framed
            ? { width: side, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing.sp1, paddingLeft: spacing.sp4 }
            : { minWidth: side }}
        >
          {framed && <Glyph name="chevron-left" size={20} color={tokens.fg} />}
          <Text
            numberOfLines={1}
            {...(framed && { maxFontSizeMultiplier: 1.3 })}
            style={framed
              ? { flexShrink: 1, color: tokens.fg, fontSize: 16, ...font('body', 'medium') }
              : { color: tokens.fg2, fontSize: 14, ...font('body', 'semibold'), letterSpacing: 0.14 }}
          >
            {backLabel}
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: side }} />
      )}

      <Text
        numberOfLines={1}
        {...(framed && { maxFontSizeMultiplier: 1.6 })}
        accessibilityRole="header"
        style={{
          // Flex + single line so a long title truncates instead of pushing the
          // trailing action button off-screen.
          flex: 1,
          textAlign: 'center',
          marginHorizontal: framed ? 0 : spacing.sp3,
          color: tokens.fg,
          fontSize: 16,
          ...font('display', 'bold'),
        }}
      >
        {title}
      </Text>

      {trailing ? (
        <View style={{ width: side, alignItems: 'flex-end' }}>{trailing}</View>
      ) : onAction && actionLabel ? (
        <TouchableOpacity
          onPress={actionDisabled ? undefined : onAction}
          disabled={actionDisabled}
          accessibilityRole="button"
          accessibilityLabel={actionAccessibilityLabel}
          accessibilityState={{ disabled: !!actionDisabled }}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={{ minWidth: 48, alignItems: 'flex-end' }}
        >
          <Text
            style={{
              color: actionDisabled ? tokens.fgMute : tokens.fg,
              fontSize: 12,
              ...font('body', 'bold'),
            }}
          >
            {actionLabel}
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={{ minWidth: side }} />
      )}
    </View>
  )
}
