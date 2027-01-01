import { useEffect, useRef, useState } from 'react'
import { Animated, TouchableOpacity, View, Text } from 'react-native'
import type { ViewStyle } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { useReduceMotion } from '../hooks/useReduceMotion'
import { useTheme } from '../theme/ThemeContext'

export interface ToggleProps {
  /**
   * Controlled pressed state.
   * Note: native uses `value`/`onChange` rather than the web's `pressed`/`onPressedChange`.
   */
  value?: boolean
  defaultValue?: boolean
  onChange?: (value: boolean) => void
  disabled?: boolean
  label?: string
  accessibilityLabel?: string
  style?: ViewStyle
}

const TRACK_WIDTH = 44
const TRACK_HEIGHT = 24
const THUMB_SIZE = 18
const BORDER = 1
// Measured inside the border
const THUMB_OFF = 2
const THUMB_ON = TRACK_WIDTH - BORDER * 2 - THUMB_SIZE - 2

/** The switch itself, without a press target: `Toggle` and a `ListRow` that flips both draw it. */
export const ToggleTrack = ({ on }: { on: boolean }) => {
  const { tokens } = useTheme()
  const reduceMotion = useReduceMotion()
  const thumbAnim = useRef(new Animated.Value(on ? THUMB_ON : THUMB_OFF)).current

  useEffect(() => {
    const toValue = on ? THUMB_ON : THUMB_OFF
    if (reduceMotion) {
      thumbAnim.setValue(toValue)
      return
    }
    Animated.timing(thumbAnim, {
      toValue,
      duration: 150,
      useNativeDriver: true,
    }).start()
  }, [on, thumbAnim, reduceMotion])

  return (
    <View
      style={{
        width: TRACK_WIDTH,
        height: TRACK_HEIGHT,
        borderWidth: BORDER,
        borderColor: tokens.border,
        // Hollow when off
        backgroundColor: on ? tokens.accent : tokens.bg,
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          width: THUMB_SIZE,
          height: THUMB_SIZE,
          backgroundColor: on ? tokens.accentFg : tokens.fg,
          transform: [{ translateX: thumbAnim }],
        }}
      />
    </View>
  )
}

export const Toggle = ({
  value,
  defaultValue = false,
  onChange,
  disabled = false,
  label,
  accessibilityLabel,
  style,
}: ToggleProps) => {
  const { tokens, font } = useTheme()
  const isControlled = value !== undefined
  const [internal, setInternal] = useState(defaultValue)
  const isOn = isControlled ? value! : internal

  const toggle = () => {
    if (disabled) return
    const next = !isOn
    if (!isControlled) setInternal(next)
    onChange?.(next)
  }

  return (
    <TouchableOpacity
      onPress={toggle}
      disabled={disabled}
      activeOpacity={0.85}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="switch"
      // aria-checked too: React Native reads both, react-native-web only this
      aria-checked={isOn}
      accessibilityState={{ checked: isOn, disabled }}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing.sp3, opacity: disabled ? 0.5 : 1 }, style]}
    >
      <ToggleTrack on={isOn} />
      {label && (
        <Text style={{ color: tokens.fg, fontSize: 13, ...font('body') }}>{label}</Text>
      )}
    </TouchableOpacity>
  )
}
