import { useEffect, useId, useRef, useState } from 'react'
import { Animated, Easing, View } from 'react-native'
import type { DimensionValue, LayoutChangeEvent, StyleProp, ViewStyle } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useReduceMotion } from '../hooks/useReduceMotion'
import { useTheme } from '../theme/ThemeContext'

const isPercent = (value: string): value is `${number}%` => /^-?\d*\.?\d+%$/.test(value)

/**
 * A line width as React Native takes it: a number of dp or a percentage. Anything else (`'120px'`, which
 * React Native can't read) falls back to the full width rather than reaching the style as an invalid value.
 */
const toDimension = (width: number | string | undefined): DimensionValue =>
  typeof width === 'number' ? width : width !== undefined && isPercent(width) ? width : '100%'

export interface SkeletonProps {
  /** Number of stacked text-line placeholders. */
  lines?: number
  /**
   * Width of each line. A single value applies to all lines; an array sets per-line widths.
   * Accepts dp numbers or percentage strings ('60%').
   */
  width?: number | string | (number | string)[]
  /** Render a tall rectangular block placeholder instead of lines. */
  block?: boolean
  /** Height of the block in dp. @default 80 */
  height?: number
  style?: ViewStyle
}

const LINE_HEIGHT = 14
const LINE_GAP = 8

const DEFAULT_LINE_WIDTHS = ['100%', '85%', '70%', '90%', '60%']

// The sweep, as on the web: a wave from `surface` to `surface2` and back, twice the block's width, that passes
// over it twice in 1.4 seconds
const SWEEP_MS = 1400
const WAVES = 3
// Drawn small and stretched, because a wide gradient would cost a wide bitmap on Android
const STRETCH = 8

const Sweep = ({ width, height }: { width: number; height: number }) => {
  const { tokens } = useTheme()
  // Colons, which useId puts in its ids, don't work in an SVG url()
  const gradient = `sweep${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const progress = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(progress, { toValue: 1, duration: SWEEP_MS, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    )
    anim.start()
    return () => anim.stop()
  }, [progress])

  const stripWidth = width * 2 * WAVES
  const drawnWidth = stripWidth / STRETCH
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: stripWidth,
        height,
        alignItems: 'center',
        transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, -width * 4] }) }],
      }}
    >
      <View style={{ width: drawnWidth, height, transform: [{ scaleX: STRETCH }] }}>
        <Svg width={drawnWidth} height={height}>
          <Defs>
            <LinearGradient id={gradient} x1="0" y1="0" x2="1" y2="0">
              {Array.from({ length: WAVES * 2 + 1 }, (_, i) => (
                <Stop key={i} offset={i / (WAVES * 2)} stopColor={i % 2 ? tokens.surface2 : tokens.surface} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect width={drawnWidth} height={height} fill={`url(#${gradient})`} />
        </Svg>
      </View>
    </Animated.View>
  )
}

/** One placeholder. With Reduce Motion it holds still, in the sweep's own colour so it shows on any ground. */
const Block = ({ style }: { style: StyleProp<ViewStyle> }) => {
  const { tokens } = useTheme()
  const reduceMotion = useReduceMotion()
  const [size, setSize] = useState({ width: 0, height: 0 })
  const measure = ({ nativeEvent: { layout } }: LayoutChangeEvent) =>
    setSize((prev) =>
      prev.width === layout.width && prev.height === layout.height ? prev : { width: layout.width, height: layout.height },
    )
  return (
    <View
      onLayout={measure}
      style={[{ backgroundColor: reduceMotion ? tokens.surface2 : tokens.surface, borderRadius: 2, overflow: 'hidden' }, style]}
    >
      {!reduceMotion && size.width > 0 && <Sweep {...size} />}
    </View>
  )
}

/** Placeholder for content that is loading: lines or a block, with the same sweep of light as the web `Skeleton`. */
export const Skeleton = ({ lines = 3, width, block = false, height = 80, style }: SkeletonProps) => {
  if (block) return <Block style={[{ width: '100%', height }, style]} />

  const lineWidths: (number | string)[] = Array.isArray(width)
    ? width
    : width !== undefined
    ? Array(lines).fill(width)
    : DEFAULT_LINE_WIDTHS.slice(0, lines)

  return (
    <View style={[{ gap: LINE_GAP }, style]}>
      {Array.from({ length: lines }).map((_, i) => (
        <Block key={i} style={{ height: LINE_HEIGHT, width: toDimension(lineWidths[i]) }} />
      ))}
    </View>
  )
}
