import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { Animated, Easing, Text, View, type DimensionValue } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { spacing } from 'achery-ui/tokens'
import { announce } from '../hooks/announce'
import { useReduceMotion } from '../hooks/useReduceMotion'
import { SKELETON_DELAY_MS, SLOW_MS } from '../hooks/useScreenLoading'
import { useTheme } from '../theme/ThemeContext'

export interface ScreenSkeletonProps {
  /** The one that matches the screen: a list of rows, a list of cards, or one thing in detail. */
  preset: 'rows' | 'cards' | 'detail'
  /** Rows or cards to draw: about as many as fit. @default 7 rows, 4 cards, 2 rows under a detail */
  count?: number
}

const SWEEP_MS = 1600
const BAND = 160
const SLOW_TEXT = 'Still loading. The connection looks slow.'
const DEFAULT_COUNT = { rows: 7, cards: 4, detail: 2 }
/** Title and detail widths, in turn. */
const WIDTHS: [DimensionValue, DimensionValue][] = [['45%', '60%'], ['58%', '40%'], ['36%', '52%']]

/** `amount` of `a`, and the rest of `b`. */
const mix = (a: string, b: string, amount: number) =>
  `#${[1, 3, 5]
    .map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * amount + parseInt(b.slice(i, i + 2), 16) * (1 - amount)))
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`

interface Sweep {
  /** One value moves every block's band, so it crosses the screen as one. Null holds them still. */
  progress: Animated.Value | null
  width: number
}

const Block = ({ width, height, sweep, inset = 0 }: {
  width: DimensionValue
  height: number
  sweep: Sweep
  /** How far in from the skeleton's left edge it starts. */
  inset?: number
}) => {
  const { tokens, dark } = useTheme()
  // Colons, which useId puts in its ids, don't work in an SVG url()
  const gradient = `band${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const band = dark ? mix(tokens.borderMute, tokens.fg, 0.72) : mix(tokens.borderMute, tokens.surface, 0.35)
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: tokens.borderMute, opacity: dark ? 0.8 : 0.45 }}>
      {sweep.progress && (
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: BAND,
            height,
            transform: [{
              translateX: sweep.progress.interpolate({ inputRange: [0, 1], outputRange: [-BAND - inset, sweep.width - inset] }),
            }],
          }}
        >
          <Svg width={BAND} height={height}>
            <Defs>
              <LinearGradient id={gradient} x1="0" y1="0" x2="1" y2="0">
                <Stop offset={0} stopColor={band} stopOpacity={0} />
                <Stop offset={0.5} stopColor={band} stopOpacity={1} />
                <Stop offset={1} stopColor={band} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width={BAND} height={height} fill={`url(#${gradient})`} />
          </Svg>
        </Animated.View>
      )}
    </View>
  )
}

const LabelBlock = ({ sweep, first = false }: { sweep: Sweep; first?: boolean }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sp5, minHeight: 20, marginTop: first ? spacing.sp6 : spacing.sp8 }}>
      <Block width={90} height={12} sweep={sweep} />
      <View style={{ flex: 1, height: 1, backgroundColor: tokens.borderMute }} />
    </View>
  )
}

const RowBlocks = ({ count, sweep }: { count: number; sweep: Sweep }) => {
  const { tokens } = useTheme()
  return Array.from({ length: count }, (_, i) => {
    const [title, detail] = WIDTHS[i % WIDTHS.length]!
    return (
      <View
        key={i}
        style={{
          minHeight: 56,
          justifyContent: 'center',
          gap: spacing.sp4,
          paddingVertical: 9,
          borderBottomWidth: i === count - 1 ? 0 : 1,
          borderBottomColor: tokens.borderMute,
        }}
      >
        <Block width={title} height={14} sweep={sweep} />
        <Block width={detail} height={10} sweep={sweep} />
      </View>
    )
  })
}

const CardBlocks = ({ count, sweep }: { count: number; sweep: Sweep }) => {
  const { tokens } = useTheme()
  return Array.from({ length: count }, (_, i) => (
    <View
      key={i}
      style={{
        gap: spacing.sp4,
        marginTop: i === 0 ? spacing.sp4 : spacing.sp5,
        marginRight: 2,
        paddingVertical: spacing.sp5,
        paddingHorizontal: 14,
        backgroundColor: tokens.surface,
        borderWidth: 1,
        borderColor: tokens.borderMute,
      }}
    >
      <Block width={WIDTHS[i % WIDTHS.length]![0]} height={18} sweep={sweep} inset={15} />
      <Block width="30%" height={10} sweep={sweep} inset={15} />
      <Block width="60%" height={18} sweep={sweep} inset={15} />
    </View>
  ))
}

/**
 * Square blocks in the shape of the content that is about to appear, with one band of light crossing them. For a
 * screen's first load only, never over content that is already there.
 *
 * It waits 300ms before it shows, and after 10 seconds adds that the connection looks slow. Use it with
 * `useScreenLoading`, which also keeps it from flickering past and gives up after 30 seconds.
 *
 * Needs `react-native-svg`. With Reduce Motion on, the blocks are still.
 */
export const ScreenSkeleton = ({ preset, count = DEFAULT_COUNT[preset] }: ScreenSkeletonProps) => {
  const { tokens, font } = useTheme()
  const reduceMotion = useReduceMotion()
  const [phase, setPhase] = useState<'waiting' | 'shown' | 'slow'>('waiting')
  const [width, setWidth] = useState(390)
  const progress = useRef(new Animated.Value(0)).current
  const shown = phase !== 'waiting'

  useEffect(() => {
    const show = setTimeout(() => {
      setPhase('shown')
      announce('Loading')
    }, SKELETON_DELAY_MS)
    const slow = setTimeout(() => {
      setPhase('slow')
      announce(SLOW_TEXT)
    }, SLOW_MS)
    return () => {
      clearTimeout(show)
      clearTimeout(slow)
    }
  }, [])

  useEffect(() => {
    if (!shown || reduceMotion) return
    progress.setValue(0)
    const sweeping = Animated.loop(
      Animated.timing(progress, { toValue: 1, duration: SWEEP_MS, easing: Easing.linear, useNativeDriver: true }),
    )
    sweeping.start()
    return () => sweeping.stop()
  }, [shown, reduceMotion, progress])

  if (!shown) return null
  const sweep: Sweep = { progress: reduceMotion ? null : progress, width }

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading" aria-busy>
        {preset === 'detail' ? (
          <Fragment>
            <View style={{ gap: spacing.sp5, marginTop: spacing.sp6 }}>
              <Block width="100%" height={160} sweep={sweep} />
              <Block width="62%" height={20} sweep={sweep} />
              <Block width="34%" height={12} sweep={sweep} />
            </View>
            <LabelBlock sweep={sweep} />
            <RowBlocks count={count} sweep={sweep} />
          </Fragment>
        ) : (
          <Fragment>
            <LabelBlock first sweep={sweep} />
            {preset === 'rows' ? <RowBlocks count={count} sweep={sweep} /> : <CardBlocks count={count} sweep={sweep} />}
          </Fragment>
        )}
      </View>
      {phase === 'slow' && (
        <Text style={{ marginTop: spacing.sp6, fontSize: 14, color: tokens.fg2, ...font('body') }}>{SLOW_TEXT}</Text>
      )}
    </View>
  )
}
