import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AccessibilityInfo, TouchableOpacity, View, Text } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'
import { Glyph } from './Glyph'

export interface ToastData {
  id: string
  title: string
  description?: string
  duration?: number
  /** E.g. an undo button, below the text. The toast is `surface`, so give it `fg` text. */
  action?: ReactNode
  /**
   * Show the ✕ dismiss button. Turn off for a one-line confirmation that
   * leaves on its own ("Moved to Kitchen").
   * @default true
   */
  dismissible?: boolean
  /**
   * Read the toast out to VoiceOver / TalkBack when it appears.
   * @default true
   */
  announce?: boolean
}

export type ToastOptions = Omit<ToastData, 'id'>

interface ToastContextValue {
  toast: (opts: ToastOptions) => void
  /** Height of whatever covers the bottom of the screen (a tab bar), so toasts sit above it. */
  setBottomInset: (height: number) => void
}

// Outside a ToastProvider (a screen rendered on its own in a test), toasts go nowhere.
const ToastContext = createContext<ToastContextValue>({ toast: () => {}, setBottomInset: () => {} })

export const useToast = () => {
  const { toast } = useContext(ToastContext)
  return { toast }
}

/**
 * Returns a setter for the height of a bar along the bottom of the screen, so
 * toasts sit just above it. Call it from the tab bar's `onLayout`; set 0 when
 * the bar goes away.
 */
export const useToastInset = () => useContext(ToastContext).setBottomInset

let idCounter = 0

const PADDING_H = 14

export interface ToastProviderProps {
  children: ReactNode
  /**
   * Distance from the bottom of the provider to the lowest toast. Defaults to
   * 24, or 16 above a bar registered with `useToastInset`.
   */
  bottomOffset?: number
}

/**
 * Wrap your navigation root with `ToastProvider`. Toasts render in an absolute
 * overlay at the bottom of the screen — the provider must span the full screen
 * height (`flex: 1`) for positioning to work correctly.
 */
export const ToastProvider = ({ children, bottomOffset }: ToastProviderProps) => {
  const { tokens, font } = useTheme()
  const [toasts, setToasts] = useState<ToastData[]>([])
  const [inset, setInset] = useState(0)
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
    const timer = timers.current.get(id)
    if (timer) { clearTimeout(timer); timers.current.delete(id) }
  }, [])

  const toast = useCallback((opts: ToastOptions) => {
    const id = String(++idCounter)
    const duration = opts.duration ?? 4000
    setToasts(prev => [...prev, { ...opts, id }])
    if (opts.announce !== false) {
      AccessibilityInfo.announceForAccessibility([opts.title, opts.description].filter(Boolean).join('. '))
    }
    const timer = setTimeout(() => dismiss(id), duration)
    timers.current.set(id, timer)
  }, [dismiss])

  useEffect(() => {
    const t = timers.current
    return () => t.forEach(timer => clearTimeout(timer))
  }, [])

  return (
    <ToastContext.Provider value={{ toast, setBottomInset: setInset }}>
      <View style={{ flex: 1 }}>
        {children}
        <View
          style={{
            position: 'absolute',
            bottom: inset + (bottomOffset ?? (inset > 0 ? spacing.sp6 : spacing.sp8)),
            left: spacing.sp6,
            right: spacing.sp6,
            gap: spacing.sp2,
          }}
          pointerEvents="box-none"
        >
          {toasts.map(t => (
            <View
              key={t.id}
              style={{
                backgroundColor: tokens.surface,
                paddingVertical: spacing.sp5,
                paddingHorizontal: PADDING_H,
                borderWidth: 1,
                borderColor: tokens.border,
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: spacing.sp3,
              }}
            >
              <View style={{ flex: 1, gap: spacing.sp1 }}>
                <Text
                  style={{
                    color: tokens.fg,
                    fontSize: 14,
                    ...font('body', 'semibold'),
                  }}
                >
                  {t.title}
                </Text>
                {t.description && (
                  <Text style={{ color: tokens.fg2, fontSize: 14, ...font('body') }}>
                    {t.description}
                  </Text>
                )}
                {t.action}
              </View>
              {t.dismissible !== false && (
                // 44pt target around a 12pt glyph, pulled back into the toast's padding
                <TouchableOpacity
                  onPress={() => dismiss(t.id)}
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss"
                  style={{ width: 44, height: 44, marginVertical: -spacing.sp5, marginRight: -PADDING_H, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Glyph name="cross" size={12} color={tokens.fg2} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      </View>
    </ToastContext.Provider>
  )
}
