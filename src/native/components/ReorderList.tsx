import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, PanResponder, Platform, Pressable, ScrollView, StatusBar, Text, View, type AccessibilityActionEvent } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { shadows, spacing } from 'achery-ui/tokens'
import { announce } from '../hooks/announce'
import { useReduceMotion } from '../hooks/useReduceMotion'
import { useTheme } from '../theme/ThemeContext'
import { ActionSheet } from './ActionSheet'
import { Glyph } from './Glyph'
import { HeaderAction } from './HeaderAction'
import { ListGroupHeader } from './ListGroupHeader'
import {
  dropRange, findItem, moveItem, placeAt, stepsFor, toLines,
  type ReorderGroup, type ReorderItem, type ReorderPlace, type ReorderStep,
} from './reorder'
import { ScreenNav } from './ScreenNav'
import { useToast } from './Toast'

export interface ReorderListProps {
  /** "Reorder tasks" */
  title: string
  /** Give a single group no title when the list has no groups. */
  groups: ReorderGroup[]
  /** Whether moving into another group changes an item's group. Turn it off where the group isn't theirs to choose. @default true */
  acrossGroups?: boolean
  /** Saves one move. `index` is its place in the group once it has left where it was. If it rejects, the item goes back. */
  onMove: (id: string, to: ReorderPlace) => Promise<unknown>
  onDone: () => void
  testID?: string
}

const GUTTER = spacing.sp6
const HANDLE = 44
/** A finger this close to an end of the list scrolls it. */
const EDGE = 64
const EDGE_STEP = 8
const FRAME_MS = 16

interface Drag {
  id: string
  from: number
  /** Where it would land now. */
  at: number
}

/**
 * A whole screen for putting a list in a different order, opened from "Reorder tasks" in any item's sheet. It is the
 * same list with a handle on each row, and Done in the header. Each move is saved as it lands.
 *
 * Nobody has to drag: pressing a handle offers Move up, Move down, Move to top and Move to bottom, and screen readers
 * get the same four as actions on the row.
 *
 * It is the screen's frame too, so don't put it in a `Screen`. Needs a `ToastProvider`, to say when a move couldn't be saved.
 *
 * @example
 * ```tsx
 * <ReorderList title="Reorder tasks" groups={[{ title: 'Morning', items: morning }, { title: 'Afternoon', items: afternoon }]}
 *   onMove={(id, to) => moveTask.mutateAsync({ id, ...to })} onDone={() => router.back()} />
 * ```
 */
export const ReorderList = ({ title, groups: given, acrossGroups = true, onMove, onDone, testID }: ReorderListProps) => {
  const { tokens, dark } = useTheme()
  const insets = useSafeAreaInsets()
  const { toast } = useToast()

  const [groups, setGroups] = useState(given)
  const [saving, setSaving] = useState(0)
  // The app's own copy wins once nothing is waiting to be saved
  const signature = JSON.stringify(given.map((group) => [group.title, group.items.map(({ id, title: name, detail }) => [id, name, detail])]))
  const taken = useRef(signature)
  useEffect(() => {
    if (saving || taken.current === signature) return
    taken.current = signature
    setGroups(given)
  }, [saving, signature, given])

  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const move = (item: ReorderItem, to: ReorderPlace) => {
    const from = findItem(groups, item.id)
    if (!from || (from.group === to.group && from.index === to.index)) return
    const next = moveItem(groups, item.id, to)
    setGroups(next)
    const group = next[to.group]!
    announce(`${item.title}, ${to.index + 1} of ${group.items.length}${from.group !== to.group && group.title ? ` in ${group.title}` : ''}`)
    setSaving((count) => count + 1)
    // One at a time, so they reach the server in the order they were made
    queue.current = queue.current
      .then(() => onMove(item.id, to))
      .catch(() => {
        setGroups((now) => moveItem(now, item.id, from))
        toast({ title: `Couldn’t move “${item.title}”. It’s back where it was.`, kind: 'failed' })
      })
      .finally(() => setSaving((count) => count - 1))
  }

  const lines = toLines(groups)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [handling, setHandling] = useState(false)
  const [asking, setAsking] = useState<ReorderItem | null>(null)
  // Drawing the rows afresh as one lands drops every shift at once, so nothing jumps
  const [landed, setLanded] = useState(0)

  const dragY = useRef(new Animated.Value(0)).current
  const scrollRef = useRef<ScrollView>(null)
  const viewport = useRef({ top: 0, height: 0 })
  const content = useRef(0)
  const offset = useRef(0)
  const places = useRef(new Map<string, { y: number; height: number }>())
  const moving = useRef<{ from: number; at: number; startOffset: number; dy: number; fingerY: number } | null>(null)
  const edgeTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const stopEdge = useCallback(() => {
    if (edgeTimer.current) clearInterval(edgeTimer.current)
    edgeTimer.current = null
  }, [])
  useEffect(() => stopEdge, [stopEdge])

  const keyOf = (i: number) => {
    const line = lines[i]
    return !line ? '' : line.kind === 'item' ? line.item.id : `group-${line.group}`
  }

  /** Follows the finger, and works out which line the row is over. */
  const follow = () => {
    const now = moving.current
    const own = now && places.current.get(keyOf(now.from))
    if (!now || !own) return
    const by = now.dy + offset.current - now.startOffset
    dragY.setValue(by)
    const centre = own.y + own.height / 2 + by
    let at = now.from
    lines.forEach((_, i) => {
      const other = places.current.get(keyOf(i))
      if (!other || i === now.from) return
      const middle = other.y + other.height / 2
      if (i < now.from && centre < middle) at -= 1
      if (i > now.from && centre > middle) at += 1
    })
    const [first, last] = dropRange(lines, now.from, acrossGroups)
    at = Math.min(last, Math.max(first, at))
    if (at !== now.at) {
      now.at = at
      setDrag((current) => current && { ...current, at })
    }
  }

  const scrollAtEdge = () => {
    const now = moving.current
    if (!now) return
    const inView = now.fingerY - viewport.current.top
    const by = inView < EDGE ? -EDGE_STEP : inView > viewport.current.height - EDGE ? EDGE_STEP : 0
    const to = Math.max(0, Math.min(offset.current + by, content.current - viewport.current.height))
    if (!by || to === offset.current) return
    offset.current = to
    scrollRef.current?.scrollTo({ y: to, animated: false })
    follow()
  }

  const start = (i: number, id: string) => {
    dragY.setValue(0)
    moving.current = { from: i, at: i, startOffset: offset.current, dy: 0, fingerY: viewport.current.top + viewport.current.height / 2 }
    setDrag({ id, from: i, at: i })
    stopEdge()
    edgeTimer.current = setInterval(() => latest.current.scrollAtEdge(), FRAME_MS)
  }
  const dragTo = (dy: number, fingerY: number) => {
    if (!moving.current) return
    moving.current.dy = dy
    moving.current.fingerY = fingerY
    follow()
  }
  const drop = (save: boolean) => {
    stopEdge()
    const now = moving.current
    moving.current = null
    setDrag(null)
    setHandling(false)
    setLanded((count) => count + 1)
    const line = now && lines[now.from]
    if (save && now && line?.kind === 'item') move(line.item, placeAt(lines, now.from, now.at))
  }

  const latest = useRef({ start, dragTo, drop, scrollAtEdge })
  latest.current = { start, dragTo, drop, scrollAtEdge }

  const dragged = drag && places.current.get(drag.id)
  /** The others make room for the row where it would land. */
  const shiftOf = (i: number) => {
    if (!drag || !dragged || i === drag.from) return 0
    if (i < drag.from && i >= drag.at) return dragged.height
    if (i > drag.from && i <= drag.at) return -dragged.height
    return 0
  }

  return (
    <View testID={testID} style={{ flex: 1, backgroundColor: tokens.bg, paddingLeft: insets.left, paddingRight: insets.right }}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <ScreenNav
        title={title}
        topInset={insets.top}
        trailing={<View style={{ paddingRight: spacing.sp5 }}><HeaderAction outline label="Done" onPress={onDone} /></View>}
      />
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        // While a finger is on a handle the list stays put, or it would scroll away with the row
        scrollEnabled={!handling}
        scrollEventThrottle={FRAME_MS}
        onScroll={(e) => { if (!moving.current) offset.current = e.nativeEvent.contentOffset.y }}
        onContentSizeChange={(_w, h) => { content.current = h }}
        onLayout={(e) => {
          viewport.current.height = e.nativeEvent.layout.height
          const view = scrollRef.current as unknown as View | null
          view?.measureInWindow?.((_x, y) => { viewport.current.top = y })
        }}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: spacing.sp8 + insets.bottom }}
      >
        {lines.map((line, i) => {
          const key = keyOf(i)
          const group = groups[line.group]!
          return (
            <Line
              key={`${key}-${landed}`}
              shift={shiftOf(i)}
              lifted={drag?.id === key ? dragY : undefined}
              onPlace={(y, height) => places.current.set(key, { y, height })}
            >
              {line.kind === 'group' ? (
                <ListGroupHeader title={group.title ?? ''} count={group.items.length} />
              ) : (
                <Row
                  item={line.item}
                  lifted={drag?.id === key}
                  last={line.index === group.items.length - 1}
                  steps={stepsFor(groups, line.item.id, acrossGroups)}
                  onStep={(step) => move(line.item, step.to)}
                  onAsk={() => setAsking(line.item)}
                  onHandle={setHandling}
                  onStart={() => latest.current.start(i, line.item.id)}
                  onDrag={(dy, fingerY) => latest.current.dragTo(dy, fingerY)}
                  onDrop={(save) => latest.current.drop(save)}
                />
              )}
            </Line>
          )
        })}
      </ScrollView>
      {asking && (
        <ActionSheet
          title={asking.title}
          {...(asking.detail && { detail: asking.detail })}
          items={stepsFor(groups, asking.id, acrossGroups).map((step) => ({
            label: step.label,
            glyph: step.glyph,
            onPress: () => move(asking, step.to),
          }))}
          onClose={() => setAsking(null)}
        />
      )}
    </View>
  )
}

interface LineProps {
  shift: number
  /** How far this line has been dragged, while it is. */
  lifted: Animated.Value | undefined
  onPlace: (y: number, height: number) => void
  children: React.ReactNode
}

const Line = ({ shift, lifted, onPlace, children }: LineProps) => {
  const reduceMotion = useReduceMotion()
  const y = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduceMotion) y.setValue(shift)
    else Animated.timing(y, { toValue: shift, duration: 140, useNativeDriver: false }).start()
  }, [shift, y, reduceMotion])
  return (
    <Animated.View
      onLayout={(e) => onPlace(e.nativeEvent.layout.y, e.nativeEvent.layout.height)}
      style={{ transform: [{ translateY: lifted ?? y }], zIndex: lifted ? 1 : 0 }}
    >
      {children}
    </Animated.View>
  )
}

interface RowProps {
  item: ReorderItem
  lifted: boolean
  last: boolean
  steps: ReorderStep[]
  onStep: (step: ReorderStep) => void
  onAsk: () => void
  onHandle: (holding: boolean) => void
  onStart: () => void
  onDrag: (dy: number, fingerY: number) => void
  onDrop: (save: boolean) => void
}

const Row = ({ item, lifted, last, steps, onStep, onAsk, ...drag }: RowProps) => {
  const { tokens, font } = useTheme()
  const latest = useRef(drag)
  latest.current = drag
  // React Native counts from zero again once the gesture is ours, so what was moved before that is added back
  const lead = useRef(0)
  const pan = useMemo(
    () =>
      PanResponder.create({
        // A press stays with the handle's button, and moving takes it over
        onMoveShouldSetPanResponderCapture: (_e, g) => {
          lead.current = g.dy
          return Math.abs(g.dy) > 4
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => latest.current.onStart(),
        onPanResponderMove: (_e, g) => latest.current.onDrag(lead.current + g.dy, g.moveY),
        onPanResponderRelease: (_e, g) => {
          // A quick flick can end without a move in between
          latest.current.onDrag(lead.current + g.dy, g.moveY)
          latest.current.onDrop(true)
        },
        onPanResponderTerminate: () => latest.current.onDrop(false),
      }),
    [],
  )
  return (
    <View
      // The row is one thing to a screen reader. In a browser the handle is a button of its own
      {...(Platform.OS !== 'web' && {
        accessible: true,
        accessibilityLabel: [item.title, item.detail].filter(Boolean).join(', '),
        accessibilityHint: 'Actions available',
        accessibilityActions: steps.map(({ label }) => ({ name: label, label })),
        onAccessibilityAction: (e: AccessibilityActionEvent) => {
          const step = steps.find(({ label }) => label === e.nativeEvent.actionName)
          if (step) onStep(step)
        },
        onAccessibilityTap: onAsk,
      })}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 56,
        marginHorizontal: -GUTTER,
        // Lifted, its edge takes the place of some of the padding, so the text stays still
        ...(lifted && {
          marginHorizontal: -spacing.sp4,
          backgroundColor: tokens.surface,
          outlineWidth: 1,
          outlineColor: tokens.border,
          outlineStyle: 'solid',
          boxShadow: `${shadows.stamp} ${tokens.border}`,
        }),
      }}
    >
      <View
        {...pan.panHandlers}
        onTouchStart={() => drag.onHandle(true)}
        onTouchEnd={() => drag.onHandle(false)}
        onTouchCancel={() => drag.onHandle(false)}
        style={{ alignSelf: 'stretch', marginLeft: lifted ? -3 : 5, touchAction: 'none' } as object}
      >
        <Pressable
          onPress={onAsk}
          accessibilityRole="button"
          accessibilityLabel={`Move ${item.title}`}
          style={{ flex: 1, width: HANDLE, minHeight: HANDLE, alignItems: 'center', justifyContent: 'center' }}
        >
          <Glyph name="drag" size={22} color={tokens.fg2} />
        </Pressable>
      </View>
      <View style={{ flex: 1, minWidth: 0, paddingVertical: 9, paddingLeft: 11, paddingRight: lifted ? spacing.sp4 : GUTTER }}>
        <Text numberOfLines={1} style={{ fontSize: 16, color: tokens.fg, ...font('body', 'medium') }}>{item.title}</Text>
        {item.detail && <Text numberOfLines={1} style={{ fontSize: 14, color: tokens.fg2, ...font('body') }}>{item.detail}</Text>}
      </View>
      {!last && !lifted && (
        <View style={{ pointerEvents: 'none', position: 'absolute', left: GUTTER, right: GUTTER, bottom: 0, height: 1, backgroundColor: tokens.borderMute }} />
      )}
    </View>
  )
}
