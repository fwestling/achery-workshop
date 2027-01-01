import {
  Children, cloneElement, isValidElement, useCallback, useEffect, useMemo, useRef, useState,
  type ReactElement, type ReactNode, type Ref, type RefObject,
} from 'react'
import {
  FlatList, Keyboard, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, SectionList, StatusBar, Text, TextInput, View,
  type FlatListProps, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { spacing } from 'achery-ui/tokens'
import type { GlyphName } from '../../types/components'
import { warnOnce } from '../../utils/deprecate'
import { useKeyboardVisible } from '../hooks/useKeyboardVisible'
import { useTheme } from '../theme/ThemeContext'
import { useActionSheet, type ActionSheetItem } from './ActionSheet'
import { Button } from './Button'
import { FormError, type FormErrorProps } from './FormError'
import { HeaderAction } from './HeaderAction'
import { HelpButton, HelpSheet } from './HelpButton'
import { IconButton } from './IconButton'
import { Marginalia } from './Marginalia'
import { OfflineBanner } from './Offline'
import { closeOpenRow } from './openRow'
import { ScreenNav } from './ScreenNav'
import { useScreenSettings } from './ScreenProvider'
import { Section, type SectionProps } from './Section'
import { ScreenRowsContext, type ScreenRows } from './shownRow'
import { useToastScreenEdge } from './Toast'

export interface ScreenPinnedAction {
  label: string
  onPress: () => void
  /** The action is running. */
  busy?: boolean
  disabled?: boolean
  /** `danger` is for deleting, and adds the `trash` glyph. @default 'primary' */
  tone?: 'primary' | 'danger'
  /**
   * Why it wasn't done, above the button: "2 things need fixing.", or why saving failed, with the button's label then
   * "Try again". It is a `FormError`.
   */
  error?: FormErrorProps | undefined
}

interface ScreenBaseProps {
  /** Names the screen ("Shopping list"), never its state ("Nothing on the list"). One line, cut with an ellipsis. */
  title: string
  /**
   * One `StatusBanner`, under the header. It pushes the content down and doesn't scroll away. Without one, a tab root
   * shows the `OfflineBanner` when the `ScreenProvider` says what the app can do `offline`.
   */
  banner?: ReactNode
  /** Stays put between the header and the content, which scrolls under it: a `QuickAdd`, or a `SegmentedControl`. */
  top?: ReactNode
  /** One full-width button at the bottom: Save, or a tab root's main action in an app without a tab bar. */
  pinned?: ScreenPinnedAction
  /**
   * - `scroll` — the screen scrolls its content
   * - `list` — the one child is a `FlatList` or `SectionList`, which scrolls itself. The screen gives it the page
   *   padding, the pull control and the keyboard behaviour as props, so a component of your own that wraps the
   *   list has to pass them on
   * - `fixed` — nothing scrolls
   * @default 'scroll'
   */
  body?: 'scroll' | 'list' | 'fixed'
  /** Pull to refresh, until the promise settles. Leave it out on forms. If it fails, show a banner. */
  onRefresh?: () => Promise<unknown>
  /** This screen's help topic. Shows the `?`, which opens what the `ScreenProvider`'s `help` says. */
  helpTopic?: string
  /** A glyph in the bottom-right corner, when the content leaves room for it. */
  marginalia?: GlyphName
  children?: ReactNode
  testID?: string
}

/** A tab root: everything else is opened from one of these. */
export interface TabScreenProps extends ScreenBaseProps {
  variant: 'tab'
  /** State and context, under the title: "Home · 5 to get". */
  subtitle?: string
  /** The main action, in an app with a tab bar. Without a tab bar, pin it instead. */
  action?: { label: string; onPress: () => void }
  /** Opens settings from a gear, in an app without a tab bar. */
  onSettings?: () => void
}

/** A screen opened from another: Back, and the title in the bar. */
export interface PushedScreenProps extends ScreenBaseProps {
  variant: 'pushed'
  /** Defaults to the `ScreenProvider`'s. */
  onBack?: () => void
  /** The actions for what the screen shows, in a sheet behind `more`. Help joins them. */
  more?: ActionSheetItem[]
}

export type ScreenProps = TabScreenProps | PushedScreenProps

const GUTTER = spacing.sp6
const MARGINALIA_SIZE = 80
const MARGINALIA_INSET = 14
/** Between a focused field and the keyboard. */
const FIELD_CLEARANCE = 16
/** react-native-web drops the focus on any scroll, even one that only brings a new row into view. */
const DISMISS_MODE = Platform.OS === 'web' ? 'none' : 'on-drag'

/**
 * The frame for every phone screen. It owns the safe areas, the status bar, the header, the banner slot,
 * scrolling, the keyboard and the pinned action: a screen supplies its content, and sets no page padding,
 * inset or title of its own.
 *
 * Needs `react-native-safe-area-context`, and a {@link ScreenProvider} above it for Back, help and tab bars.
 *
 * @example
 * ```tsx
 * <Screen variant="tab" title="Lists" subtitle="Wishlists for what’s coming up."
 *   action={{ label: 'New list', onPress: newList }} helpTopic="lists" onRefresh={refetch}>
 *   <Section title="Coming up">…</Section>
 * </Screen>
 *
 * <Screen variant="pushed" title="Harbour Press" more={actions}
 *   pinned={{ label: 'Save changes', onPress: save, busy: isSaving }}>…</Screen>
 * ```
 */
export const Screen = (props: ScreenProps) => {
  const { title, banner, top, pinned, body = 'scroll', onRefresh, helpTopic, marginalia, children, testID } = props
  const { tokens, dark } = useTheme()
  const insets = useSafeAreaInsets()
  const settings = useScreenSettings()
  const keyboardVisible = useKeyboardVisible()

  // A tab bar below clears the bottom edge itself, and so does the keyboard
  const bottomInset = keyboardVisible || settings.tabBar ? 0 : insets.bottom

  // The keyboard is measured from the top of the window, which a banner above the whole app moves us away from
  const rootRef = useRef<View>(null)
  const [windowTop, setWindowTop] = useState(0)
  const measureTop = () => rootRef.current?.measureInWindow((_x, y) => setWindowTop(y || 0))

  // Typing in a QuickAdd hides the pinned action, to leave room for the list
  const [adding, setAdding] = useState(false)
  const showPinned = !!pinned && !adding
  const [pinnedHeight, setPinnedHeight] = useState(0)
  useToastScreenEdge(showPinned ? pinnedHeight : 0, settings.tabBar ?? false)

  const revealRow = useRef<(row: View) => void>(null)
  const rows = useShownRows(revealRow, setAdding)

  return (
    <ScreenRowsContext.Provider value={rows}>
    <View
      ref={rootRef}
      onStartShouldSetResponderCapture={() => { closeOpenRow(); return false }}
      onLayout={measureTop}
      testID={testID}
      style={{ flex: 1, backgroundColor: tokens.bg, paddingLeft: insets.left, paddingRight: insets.right }}
    >
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={windowTop} style={{ flex: 1 }}>
        {props.variant === 'tab' ? <TabHeader {...props} topInset={insets.top} /> : <PushedHeader {...props} topInset={insets.top} />}
        {banner || (props.variant === 'tab' && settings.offline && <OfflineBanner />)}
        {top && <View style={{ paddingHorizontal: GUTTER, paddingTop: spacing.sp6, paddingBottom: spacing.sp6 }}>{top}</View>}
        <ScreenBody
          body={body}
          bottomInset={showPinned ? 0 : bottomInset}
          keyboardVisible={keyboardVisible}
          onRefresh={onRefresh}
          marginalia={marginalia}
          revealRow={revealRow}
          shownId={rows.shownId}
        >
          {children}
        </ScreenBody>
        {showPinned && (
          <View
            onLayout={(e) => setPinnedHeight(e.nativeEvent.layout.height)}
            style={{
              backgroundColor: tokens.surface,
              borderTopWidth: 1,
              borderTopColor: tokens.border,
              paddingTop: spacing.sp5,
              paddingHorizontal: GUTTER,
              paddingBottom: spacing.sp5 + bottomInset,
            }}
          >
            {pinned.error && <View style={{ marginBottom: 10 }}><FormError {...pinned.error} /></View>}
            <Button
              variant={pinned.tone ?? 'primary'}
              {...(pinned.tone === 'danger' && { glyph: 'trash' as const })}
              onPress={pinned.onPress}
              busy={pinned.busy ?? false}
              disabled={pinned.disabled ?? false}
              style={{ alignSelf: 'stretch' }}
            >
              {pinned.label}
            </Button>
          </View>
        )}
      </KeyboardAvoidingView>
      <ScreenChecks {...props} />
    </View>
    </ScreenRowsContext.Provider>
  )
}

/** How long a row just added stays lit. */
const SHOWN_MS = 2000
/** How long to wait for it to arrive, when the list is loaded again after adding. */
const AWAITED_MS = 10000

const useShownRows = (reveal: RefObject<((row: View) => void) | null>, setAdding: (adding: boolean) => void): ScreenRows => {
  const [shownId, setShownId] = useState<string>()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  return useMemo(() => {
    const clearAfter = (ms: number) => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setShownId(undefined), ms)
    }
    return {
      shownId,
      setAdding,
      show: (id) => {
        setShownId(id)
        clearAfter(AWAITED_MS)
      },
      found: (row) => {
        reveal.current?.(row)
        clearAfter(SHOWN_MS)
      },
    }
  }, [shownId, reveal, setAdding])
}

/** The `?`'s rows for this screen, or nothing when it has no topic or the app no help. */
const useHelp = (helpTopic: string | undefined) => {
  const { help } = useScreenSettings()
  if (!help || helpTopic === undefined) return undefined
  const { onTopic, ...rest } = help
  return { ...rest, ...(onTopic && { onHelpWithScreen: () => onTopic(helpTopic) }) }
}

const TabHeader = ({ title, subtitle, action, onSettings, helpTopic, topInset }: TabScreenProps & { topInset: number }) => {
  const { tokens, font } = useTheme()
  const help = useHelp(helpTopic)
  return (
    <View
      style={{
        paddingTop: topInset + spacing.sp4,
        paddingBottom: spacing.sp5,
        paddingHorizontal: GUTTER,
        borderBottomWidth: 1,
        borderBottomColor: tokens.border,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sp2, minHeight: 44 }}>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          maxFontSizeMultiplier={1.6}
          style={{ flex: 1, minWidth: 0, color: tokens.fg, fontSize: 26, letterSpacing: -0.26, ...font('display', 'bold') }}
        >
          {title}
        </Text>
        {action && <HeaderAction {...action} />}
        {help && <HelpButton {...help} {...(!onSettings && { style: { marginRight: -spacing.sp5 } })} />}
        {onSettings && (
          <IconButton glyph="settings" label="Settings" onPress={onSettings} style={{ marginRight: -spacing.sp5 }} />
        )}
      </View>
      {subtitle && (
        <Text style={{ marginTop: spacing.sp1, color: tokens.fg2, fontSize: 14, ...font('body') }}>{subtitle}</Text>
      )}
    </View>
  )
}

const PushedHeader = ({ title, onBack, more, helpTopic, topInset }: PushedScreenProps & { topInset: number }) => {
  const settings = useScreenSettings()
  const help = useHelp(helpTopic)
  const [helpOpen, setHelpOpen] = useState(false)
  const hasMore = !!more && more.length > 0
  const actions = useActionSheet(
    title,
    hasMore
      ? [...more, ...(help ? [{ label: help.labels?.title ?? 'Help', glyph: 'help' as const, onPress: () => setHelpOpen(true) }] : [])]
      : undefined,
  )
  return (
    <>
      <ScreenNav
        title={title}
        onBack={onBack ?? settings.onBack}
        topInset={topInset}
        trailing={
          hasMore ? (
            <IconButton glyph="more" label={`More actions for ${title}`} onPress={actions.open} />
          ) : help ? (
            <HelpButton {...help} />
          ) : undefined
        }
      />
      {actions.sheet}
      {hasMore && help && <HelpSheet {...help} open={helpOpen} onClose={() => setHelpOpen(false)} />}
    </>
  )
}

type ScreenListProps = Pick<
  FlatListProps<unknown>,
  | 'contentContainerStyle' | 'refreshControl' | 'keyboardDismissMode' | 'keyboardShouldPersistTaps' | 'onContentSizeChange'
  | 'onScrollToIndexFailed' | 'keyExtractor'
> & {
  data?: ArrayLike<unknown> | null
  sections?: { data: readonly unknown[] }[]
  ref?: Ref<ScreenList>
}

/** What a `FlatList` or a `SectionList` can do. */
interface ScreenList {
  scrollToIndex?: (params: { index: number; viewPosition: number }) => void
  scrollToLocation?: (params: { sectionIndex: number; itemIndex: number; viewPosition: number }) => void
  getScrollResponder?: () => unknown
}

interface ScreenBodyProps {
  body: 'scroll' | 'list' | 'fixed'
  bottomInset: number
  keyboardVisible: boolean
  onRefresh: ScreenBaseProps['onRefresh']
  marginalia: GlyphName | undefined
  /** Scrolls to a row that is out of sight. Set here, where the scrolling is. */
  revealRow: RefObject<((row: View) => void) | null>
  shownId: string | undefined
  children: ReactNode
}

const ScreenBody = ({ body, bottomInset, keyboardVisible, onRefresh, marginalia, revealRow, shownId, children }: ScreenBodyProps) => {
  const { tokens } = useTheme()
  const [refreshing, setRefreshing] = useState(false)
  const [height, setHeight] = useState(0)
  const [contentHeight, setContentHeight] = useState<number>()
  const scrollRef = useRef<ScrollView>(null)
  const contentRef = useRef<View>(null)
  const offset = useRef(0)

  const refresh = () => {
    if (!onRefresh) return
    setRefreshing(true)
    // What a failed refresh looks like is the app's to show, as a banner over the content that is still there
    onRefresh().catch(() => {}).finally(() => setRefreshing(false))
  }

  // Keep the focused field clear of the keyboard, once the body has shrunk to sit above it
  const revealField = useCallback(() => {
    const field = TextInput.State.currentlyFocusedInput?.()
    if (!field || !contentRef.current || !height) return
    field.measureLayout(
      contentRef.current,
      (_x, y, _w, fieldHeight) => {
        const below = y + fieldHeight + FIELD_CLEARANCE - (offset.current + height)
        // A field taller than the space keeps its top in view
        const by = Math.min(below, y - FIELD_CLEARANCE - offset.current)
        if (below > 0 && by > 0) scrollRef.current?.scrollTo({ y: offset.current + by, animated: true })
      },
      // Focus is somewhere else, such as a sheet
      () => {},
    )
  }, [height])

  useEffect(() => {
    if (!keyboardVisible || body !== 'scroll') return
    revealField()
    // Moving to the next field keeps the keyboard up
    const shown = Keyboard.addListener('keyboardDidShow', revealField)
    return () => shown.remove()
  }, [keyboardVisible, body, revealField])

  const bodyRef = useRef<View>(null)
  const listRef = useRef<ScreenList>(null)
  const rowFound = useRef(false)
  const scrollList = useCallback(
    () => { if (shownId !== undefined) scrollListTo(listRef.current, children, shownId) },
    [children, shownId],
  )
  useEffect(() => {
    revealRow.current = (row) => {
      rowFound.current = true
      bodyRef.current?.measureInWindow((_x, top, _w, visible) =>
        row.measureInWindow((_rx, y, _rw, rowHeight) => {
          const below = y + rowHeight - (top + visible)
          const by = below > 0 ? below : Math.min(0, y - top)
          if (!by) return
          if (body === 'list') scrollList()
          else scrollRef.current?.scrollTo({ y: Math.max(0, offset.current + by), animated: true })
        }),
      )
    }
  }, [revealRow, body, scrollList])

  useEffect(() => { rowFound.current = false }, [shownId])
  useEffect(() => {
    if (shownId === undefined || body !== 'list') return
    // A long list only draws the rows near the screen, so one further off never says it's there
    const timer = setTimeout(() => { if (!rowFound.current) scrollList() }, 150)
    return () => clearTimeout(timer)
  }, [shownId, body, scrollList])

  const bottomSpace = spacing.sp8 + bottomInset
  const padding = { paddingHorizontal: GUTTER, paddingBottom: bottomSpace }
  const onLayout = (e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height)
  const refreshControl = onRefresh ? (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={refresh}
      tintColor={tokens.accent}
      colors={[tokens.accent]}
      progressBackgroundColor={tokens.surface}
    />
  ) : undefined

  const roomForMarginalia =
    body === 'fixed' ||
    (contentHeight !== undefined &&
      contentHeight - bottomSpace + spacing.sp4 <= height - bottomInset - MARGINALIA_INSET - MARGINALIA_SIZE)

  return (
    <View ref={bodyRef} onLayout={onLayout} style={{ flex: 1, minHeight: 0 }}>
      {marginalia && roomForMarginalia && !keyboardVisible && (
        <Marginalia
          glyph={marginalia}
          size={MARGINALIA_SIZE}
          opacity={0.45}
          accent
          inset={MARGINALIA_INSET}
          {...(bottomInset > 0 && { style: { marginBottom: bottomInset } })}
        />
      )}
      {body === 'scroll' && (
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          refreshControl={refreshControl}
          keyboardDismissMode={DISMISS_MODE}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => { offset.current = e.nativeEvent.contentOffset.y }}
          onContentSizeChange={(_w, h) => setContentHeight(h)}
        >
          {/* collapsable: Android would otherwise flatten away the view fields are measured against */}
          <View ref={contentRef} collapsable={false} style={padding}>{markFirstSection(children)}</View>
        </ScrollView>
      )}
      {body === 'fixed' && <View style={[{ flex: 1 }, padding]}>{markFirstSection(children)}</View>}
      {body === 'list' && withListProps(children, { padding, refreshControl, onContentHeight: setContentHeight, listRef })}
    </View>
  )
}

/** The first section sits closer to the header than sections do to each other. */
const markFirstSection = (children: ReactNode): ReactNode => {
  const [first, ...rest] = Children.toArray(children)
  return isValidElement(first) && first.type === Section
    ? [cloneElement(first as ReactElement<SectionProps>, { first: true }), ...rest]
    : children
}

const withListProps = (
  children: ReactNode,
  { padding, refreshControl, onContentHeight, listRef }: {
    padding: object
    refreshControl: ReactElement | undefined
    onContentHeight: (height: number) => void
    listRef: RefObject<ScreenList | null>
  },
): ReactNode => {
  const list = Children.toArray(children)[0]
  if (!isValidElement<ScreenListProps>(list)) return children
  const own = list.props
  const setRef = (instance: ScreenList | null) => {
    listRef.current = instance
    if (typeof own.ref === 'function') own.ref(instance)
    else if (own.ref) (own.ref as RefObject<ScreenList | null>).current = instance
  }
  return cloneElement(list, {
    // Only a list class takes one: a function component of the app's own may not
    ...(isListClass(list) && { ref: setRef }),
    // It throws without this when the row isn't measured yet. Going as far as it can draws the rows near it
    onScrollToIndexFailed: own.onScrollToIndexFailed ?? (() => {}),
    // The list's own props win
    keyboardDismissMode: own.keyboardDismissMode ?? DISMISS_MODE,
    keyboardShouldPersistTaps: own.keyboardShouldPersistTaps ?? 'handled',
    ...(refreshControl && !own.refreshControl && { refreshControl: refreshControl as NonNullable<ScreenListProps['refreshControl']> }),
    contentContainerStyle: [padding, own.contentContainerStyle],
    onContentSizeChange: (w: number, h: number) => {
      onContentHeight(h)
      own.onContentSizeChange?.(w, h)
    },
  })
}

const isListClass = (list: ReactElement) => typeof list.type !== 'string' && (list.type === FlatList || list.type === SectionList)

const scrollListTo = (list: ScreenList | null, children: ReactNode, id: string) => {
  const element = Children.toArray(children)[0]
  if (!list || !isValidElement<ScreenListProps>(element)) return
  const { data, sections, keyExtractor } = element.props
  const isRow = (item: unknown, i: number) =>
    (item as { id?: unknown } | null)?.id === id || keyExtractor?.(item, i) === id
  if (data) {
    const index = Array.from(data).findIndex(isRow)
    if (index >= 0) list.scrollToIndex?.({ index, viewPosition: 0.5 })
  }
  sections?.forEach((section, sectionIndex) => {
    const index = section.data.findIndex(isRow)
    // The section's header is its item 0
    if (index >= 0) list.scrollToLocation?.({ sectionIndex, itemIndex: index + 1, viewPosition: 0.5 })
  })
}

/** In development, says when a screen asks for things that don't go together. */
const ScreenChecks = (props: ScreenProps) => {
  const settings = useScreenSettings()
  const { title, helpTopic, body, children } = props
  const problems = [
    props.variant === 'tab' && props.action && props.onSettings &&
      'has both `action` and `onSettings`. With a tab bar, settings is a tab; without one, pin the action.',
    props.variant === 'pushed' && !props.onBack && !settings.onBack &&
      'is pushed but has no Back: give it `onBack`, or put a `ScreenProvider` with one at the root.',
    helpTopic !== undefined && !settings.help && 'has a `helpTopic`, but no `ScreenProvider` above it has `help`, so it shows no `?`.',
    body === 'list' && Children.count(children) !== 1 && 'has `body="list"`, which takes exactly one child: the list.',
  ].filter((problem): problem is string => !!problem).join('\n')
  useEffect(() => {
    if (problems) problems.split('\n').forEach((problem) => warnOnce(`The Screen "${title}" ${problem}`))
  }, [problems, title])
  return null
}
