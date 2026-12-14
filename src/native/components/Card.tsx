import { Text, View, type ViewProps, type ViewStyle } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'

/**
 * - `flat` — surface, hairline border (default)
 * - `stamp` — the hard-offset stamp shadow
 * - `occasion` — for a bounded, infrequent moment (a confirmation, a receipt, one featured card): an accent
 *   band holding `title` (or `header`), a metal hairline, the body, and an optional `footer` over a metal
 *   rule. Replaces the retired MaterialCard.
 */
export type CardVariant = 'flat' | 'stamp' | 'occasion'
export type CardPadding = 'none' | 'sm' | 'md' | 'lg'

export interface CardProps extends ViewProps {
  variant?: CardVariant
  padding?: CardPadding
  header?: React.ReactNode
  /** `occasion` only: the band's title, in the slab face. Takes the place of `header` there. */
  title?: string
  /** `occasion` only: a footer row over a metal rule. */
  footer?: React.ReactNode
}

const paddingMap: Record<CardPadding, number> = {
  none: 0,
  sm: spacing.sp5,
  md: spacing.sp8,
  lg: spacing.sp9,
}

export function Card({ variant = 'flat', padding = 'md', header, title, footer, children, style, ...props }: CardProps) {
  const { tokens, font } = useTheme()
  const pad = paddingMap[padding]

  if (variant === 'occasion') {
    return (
      <View
        style={[
          {
            backgroundColor: tokens.surface,
            borderWidth: 1,
            borderColor: tokens.border,
            shadowColor: tokens.border,
            shadowOffset: { width: 4, height: 4 },
            shadowOpacity: 1,
            shadowRadius: 0,
            elevation: 6,
          },
          style,
        ]}
        {...props}
      >
        {(title || header) && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sp5,
              paddingVertical: spacing.sp5,
              paddingHorizontal: spacing.sp6,
              backgroundColor: tokens.accent,
              // The metal is decoration only: a hairline under the band
              borderBottomWidth: 1,
              borderBottomColor: tokens.metal,
            }}
          >
            {title ? (
              <Text accessibilityRole="header" style={{ color: tokens.accentFg, fontSize: 16, ...font('display', 'bold') }}>
                {title}
              </Text>
            ) : (
              header
            )}
          </View>
        )}
        <View style={{ padding: pad, gap: spacing.sp5 }}>{children}</View>
        {footer && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sp5,
              paddingVertical: spacing.sp5,
              paddingHorizontal: spacing.sp6,
              borderTopWidth: 1,
              borderTopColor: tokens.metal,
            }}
          >
            {footer}
          </View>
        )}
      </View>
    )
  }

  const shadow: ViewStyle = variant === 'stamp'
    ? {
        shadowColor: tokens.fg,
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 4,
      }
    : {}

  return (
    <View
      style={[
        {
          backgroundColor: tokens.surface,
          borderWidth: 1.5,
          borderColor: tokens.border,
        },
        shadow,
        style,
      ]}
      {...props}
    >
      {header && (
        <View style={{ padding: pad, borderBottomWidth: 1, borderBottomColor: tokens.border }}>
          {header}
        </View>
      )}
      <View style={{ padding: pad }}>
        {children}
      </View>
    </View>
  )
}
