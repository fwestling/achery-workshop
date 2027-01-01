import { View, TouchableOpacity, Text } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '../theme/ThemeContext'
import { spacing } from 'achery-ui/tokens'

/** A single option within a native {@link SegmentedControl}. */
export interface NativeSegmentOption<T extends string = string> {
  value: T
  label: ReactNode
  /** Name read by screen readers. Needed when `label` isn't a string. */
  accessibilityLabel?: string
}

export interface SegmentedControlProps<T extends string = string> {
  options: NativeSegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
  /**
   * Names a choice that is kept, such as "Theme" in Settings. Screen readers then hear a group of radio buttons
   * instead of tabs, and it is 44px tall. Leave it out when it switches what the screen shows.
   */
  label?: string
}

/**
 * Inline button group where exactly one option is active.
 *
 * @example
 * ```tsx
 * <SegmentedControl
 *   options={[{ value: 'hard', label: 'Hard' }, { value: 'soft', label: 'Soft' }]}
 *   value={depType}
 *   onChange={setDepType}
 * />
 * ```
 */
export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  disabled = false,
  label,
}: SegmentedControlProps<T>) => {
  const { tokens, font } = useTheme()
  const choice = label !== undefined

  return (
    <View
      accessibilityRole={choice ? 'radiogroup' : 'tablist'}
      {...(choice && { accessibilityLabel: label })}
      style={{ flexDirection: 'row', borderWidth: 1, borderColor: tokens.border }}
    >
      {options.map((opt, i) => {
        const isActive = opt.value === value
        const isLast = i === options.length - 1
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => !disabled && onChange(opt.value)}
            accessibilityRole={choice ? 'radio' : 'tab'}
            accessibilityState={{ ...(choice ? { checked: isActive } : { selected: isActive }), disabled }}
            // React Native reads either, react-native-web (the docs site) only this
            {...(choice && { 'aria-checked': isActive })}
            accessibilityLabel={opt.accessibilityLabel ?? (typeof opt.label === 'string' ? opt.label : undefined)}
            activeOpacity={0.7}
            style={{
              flex: 1,
              ...(choice && { minHeight: 42 }),
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: spacing.sp2,
              paddingHorizontal: spacing.sp3,
              backgroundColor: isActive ? tokens.fg : tokens.surface,
              borderRightWidth: isLast ? 0 : 1,
              borderRightColor: tokens.border,
              opacity: disabled ? 0.4 : 1,
            }}
          >
            {typeof opt.label === 'string' ? (
              <Text
                style={{
                  color: isActive ? tokens.bg : tokens.fg2,
                  fontSize: 14,
                  ...font('body', 'semibold'),
                  letterSpacing: 0.14,
                }}
              >
                {opt.label}
              </Text>
            ) : (
              opt.label
            )}
          </TouchableOpacity>
        )
      })}
    </View>
  )
}
