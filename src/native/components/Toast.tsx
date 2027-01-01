import { createContext, isValidElement, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { TouchableOpacity, View, Text } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { announce, isScreenReaderOn } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { Glyph } from './Glyph'
import { LinkButton } from './LinkButton'

/** One thing to press, as a link at the end of the toast. Pressing it closes the toast, once its promise settles. */
export interface ToastLink {
  label: string
  onPress: () => void | Promise<unknown>
}

export interface ToastData {
  id: string
  title: string
  description?: string
  /** How long it stays, in ms. @default 4000, 6000 with a link, 8000 when `kind` is `failed` */
  duration?: number
  /**
   * `{ label, onPress }` is a link at the end of the line. With a screen reader on, the toast then stays until it's
   * dismissed. A node goes below the text instead: the toast is `surface`, so give it `fg` text.
   */
  action?: ReactNode | ToastLink
  /**
   * What it reports, which sets how long it stays and whether it has a ✕: `done` goes by itself, `failed` stays
   * longer and can be closed.
   */
  kind?: 'done' | 'failed'
  /**
   * Show the ✕ dismiss button. Turn off for a one-line confirmation that
   * leaves on its own ("Moved to Kitchen").
   * @default true, or false for `done` and for one with a link
   */
  dismissible?: boolean
  /**
   * Read the toast out to VoiceOver / TalkBack when it appears.
   * @default true
   */
  announce?: boolean
}

export type ToastOptions = Omit<ToastData, 'id'>

/** The screen on top: how tall its pinned action is, and whether a tab bar sits below it. */
interface ScreenEdge {
  height: number
  tabBar: boolean
}

interface ToastContextValue {
  toast: (opts: ToastOptions) => void
  /** Height of whatever covers the bottom of the screen (a tab bar), so toasts sit above it. */
  setBottomInset: (height: number) => void
  setScreenEdge: (id: string, edge: ScreenEdge | null) => void
}

// Outside a ToastProvider (a screen rendered on its own in a test), toasts go nowhere.
const ToastContext = createContext<ToastContextValue>({ toast: () => {}, setBottomInset: () => {}, setScreenEdge: () => {} })

export const useToast = () => {
  const { toast } = useContext(ToastContext)
  return { toast }
}

/**
 * Returns a setter for the height of a bar along the bottom of the screen, so
 * toasts sit just above it. Call it from the tab bar's `onLayout`; set 0 when
 * the bar goes away. A `Screen` reports its own pinned action.
 */
export const useToastInset = () => useContext(ToastContext).setBottomInset

/** Keeps toasts above a `Screen`'s pinned action, for as long as it is the last screen opened. */
export const useToastScreenEdge = (height: number, tabBar: boolean) => {
  const id = useId()
  const { setScreenEdge } = useContext(ToastContext)
  useEffect(() => setScreenEdge(id, { height, tabBar }), [setScreenEdge, id, height, tabBar])
  useEffect(() => () => setScreenEdge(id, null), [setScreenEdge, id])
}

const isLink = (action: ToastData['action']): action is ToastLink =>
  typeof action === 'object' && action !== null && !isValidElement(action) && 'onPress' in action && 'label' in action

let idCounter = 0

const PADDING_H = 14

export interface ToastProviderProps {
  children: ReactNode
  /**
   * Distance from the bottom of the provider to the toast. Defaults to
   * 24, or 16 above a bar registered with `useToastInset` or a `Screen`'s pinned action.
   */
  bottomOffset?: number
}

/**
 * Wrap your navigation root with `ToastProvider`. Toasts render in an absolute
 * overlay at the bottom of the screen — the provider must span the full screen
 * height (`flex: 1`) for positioning to work correctly.
 *
 * One toast shows at a time: a new one replaces the old one.
 */
export const ToastProvider = ({ children, bottomOffset }: ToastProviderProps) => {
  const [current, setCurrent] = useState<ToastData | null>(null)
  const [inset, setInset] = useState(0)
  const [edges, setEdges] = useState<ReadonlyMap<string, ScreenEdge>>(new Map())
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const shownId = useRef<string | null>(null)

  const hold = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])

  const dismiss = useCallback((id: string) => {
    if (shownId.current !== id) return
    hold()
    shownId.current = null
    setCurrent(null)
  }, [hold])

  const toast = useCallback((opts: ToastOptions) => {
    const id = String(++idCounter)
    const link = isLink(opts.action)
    hold()
    shownId.current = id
    setCurrent({ ...opts, id, dismissible: opts.dismissible ?? !(link || opts.kind === 'done') })
    if (opts.announce !== false) announce([opts.title, opts.description].filter(Boolean).join('. '))
    timer.current = setTimeout(() => dismiss(id), opts.duration ?? (opts.kind === 'failed' ? 8000 : link ? 6000 : 4000))
    if (link) {
      // Finding the link by ear takes longer than any timer
      void isScreenReaderOn().then((on) => {
        if (!on || shownId.current !== id) return
        hold()
        setCurrent((now) => (now?.id === id ? { ...now, dismissible: true } : now))
      })
    }
  }, [dismiss, hold])

  useEffect(() => hold, [hold])

  const setScreenEdge = useCallback((id: string, edge: ScreenEdge | null) => {
    setEdges((now) => {
      const next = new Map(now)
      if (edge) next.set(id, edge)
      else next.delete(id)
      return next
    })
  }, [])

  const top = [...edges.values()].at(-1)
  const covered = top && top.height > 0 ? top.height + (top.tabBar ? inset : 0) : inset

  const value = useMemo(() => ({ toast, setBottomInset: setInset, setScreenEdge }), [toast, setScreenEdge])

  return (
    <ToastContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        <View
          style={{
            position: 'absolute',
            bottom: covered + (bottomOffset ?? (covered > 0 ? spacing.sp6 : spacing.sp8)),
            left: spacing.sp6,
            right: spacing.sp6,
          }}
          pointerEvents="box-none"
        >
          {current && <ToastCard key={current.id} toast={current} hold={hold} onDismiss={() => dismiss(current.id)} />}
        </View>
      </View>
    </ToastContext.Provider>
  )
}

const ToastCard = ({ toast: t, hold, onDismiss }: { toast: ToastData; hold: () => void; onDismiss: () => void }) => {
  const { tokens, font } = useTheme()
  const [busy, setBusy] = useState(false)
  const link = isLink(t.action) ? t.action : undefined

  const press = () => {
    const result = link?.onPress()
    if (!(result instanceof Promise)) return onDismiss()
    hold()
    setBusy(true)
    result.then(onDismiss, onDismiss)
  }

  return (
    <View
      style={{
        backgroundColor: tokens.surface,
        paddingVertical: spacing.sp5,
        paddingHorizontal: PADDING_H,
        borderWidth: 1,
        borderColor: tokens.border,
        flexDirection: 'row',
        alignItems: link ? 'center' : 'flex-start',
        gap: link ? spacing.sp5 : spacing.sp3,
      }}
    >
      <View style={{ flex: 1, gap: spacing.sp1 }}>
        <Text style={{ color: tokens.fg, fontSize: 14, ...font('body', link ? 'regular' : 'semibold') }}>{t.title}</Text>
        {t.description && <Text style={{ color: tokens.fg2, fontSize: 14, ...font('body') }}>{t.description}</Text>}
        {!link && (t.action as ReactNode)}
      </View>
      {link && (
        <LinkButton strong label={link.label} busy={busy} onPress={press} style={{ marginVertical: -spacing.sp5, alignSelf: 'center', alignItems: 'flex-end' }} />
      )}
      {t.dismissible !== false && (
        // 44pt target around a 12pt glyph, pulled back into the toast's padding
        <TouchableOpacity
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          style={{ width: 44, height: 44, marginVertical: -spacing.sp5, marginRight: -PADDING_H, alignItems: 'center', justifyContent: 'center' }}
        >
          <Glyph name="cross" size={12} color={tokens.fg2} />
        </TouchableOpacity>
      )}
    </View>
  )
}
