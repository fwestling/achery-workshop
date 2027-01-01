import type { ReactNode, Ref } from 'react'
import { ActivityIndicator, TouchableOpacity, Text, type AccessibilityState, type View, type ViewStyle } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import type { GlyphName } from '../../types/components'
import { useTheme } from '../theme/ThemeContext'
import type { SemanticTokens } from 'achery-ui/tokens'
import { Glyph } from './Glyph'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'accent' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
  onPress?: () => void
  disabled?: boolean
  /** Its action is running: a spinner joins the label, and it can't be pressed again. Keeps its colours. */
  busy?: boolean
  /** A 16px glyph before a text label. A delete button always has `trash`. */
  glyph?: GlyphName
  style?: ViewStyle
  /** Name read by screen readers. Required when `children` is only an icon. */
  accessibilityLabel?: string
  /** What happens on press, when the label alone doesn't say. */
  accessibilityHint?: string
  /**
   * Extra state for screen readers, e.g. `{ selected: true }` for one of a set of choices.
   * `disabled` always follows the `disabled` prop.
   */
  accessibilityState?: Omit<AccessibilityState, 'disabled'>
  testID?: string
  ref?: Ref<View>
}

// Native is always a coarse pointer: 14px sentence-case labels and a 44px minimum height at every size
const fontSize: Record<ButtonSize, number> = { sm: 14, md: 14, lg: 14 }
const MIN_HEIGHT = 44
const paddingV: Record<ButtonSize, number> = { sm: spacing.sp2, md: spacing.sp3, lg: spacing.sp4 }
const paddingH: Record<ButtonSize, number> = { sm: spacing.sp4, md: spacing.sp5, lg: spacing.sp6 }

function makeColors(variant: ButtonVariant, tokens: SemanticTokens) {
  switch (variant) {
    case 'primary':
      return { bg: tokens.fg, label: tokens.bg, border: tokens.fg }
    case 'accent':
      return { bg: tokens.accent, label: tokens.accentFg, border: tokens.accent }
    case 'danger':
      return { bg: tokens.dangerFill, label: tokens.onDanger, border: tokens.border }
    case 'outline':
      return { bg: 'transparent', label: tokens.fg, border: tokens.border2 }
    // Icon and toolbar buttons only (give it an accessibilityLabel)
    case 'ghost':
      return { bg: 'transparent', label: tokens.fg, border: 'transparent' }
    default:
      return { bg: tokens.surface2, label: tokens.fg, border: tokens.border2 }
  }
}

export function Button({ variant = 'secondary', size = 'md', children, onPress, disabled, busy = false, glyph, style, accessibilityLabel, accessibilityHint, accessibilityState, testID, ref }: ButtonProps) {
  const { tokens, font } = useTheme()
  const colors = makeColors(variant, tokens)
  const textStyle = {
    color: disabled ? tokens.fgMute : colors.label,
    fontSize: fontSize[size],
    ...font('body', 'semibold'),
    letterSpacing: 0.01 * fontSize[size],
  }

  const isString = typeof children === 'string'

  return (
    <TouchableOpacity
      ref={ref}
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityState={{ ...accessibilityState, ...(busy && { busy }), disabled: !!disabled || busy }}
      // The same state as aria-* too: React Native reads either, react-native-web (the docs site) only these
      aria-selected={accessibilityState?.selected}
      aria-checked={accessibilityState?.checked}
      aria-busy={busy || accessibilityState?.busy}
      aria-expanded={accessibilityState?.expanded}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      testID={testID}
      activeOpacity={0.75}
      style={[
        {
          backgroundColor: colors.bg,
          borderWidth: 1,
          borderColor: disabled ? tokens.borderMute : colors.border,
          minHeight: MIN_HEIGHT,
          minWidth: MIN_HEIGHT,
          justifyContent: 'center',
          paddingVertical: paddingV[size],
          paddingHorizontal: paddingH[size],
          alignSelf: 'flex-start',
          opacity: disabled ? 0.5 : 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sp2,
        },
        style,
      ]}
    >
      {busy && <ActivityIndicator size="small" color={colors.label} style={{ marginRight: spacing.sp2 }} />}
      {glyph && !busy && <Glyph name={glyph} size={16} color={textStyle.color} style={{ marginRight: spacing.sp1 }} />}
      {isString ? (
        <Text style={textStyle}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  )
}
