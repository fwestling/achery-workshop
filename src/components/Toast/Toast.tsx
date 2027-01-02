import { useState, useCallback, useEffect, useRef, createContext, useContext, isValidElement } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Glyph } from '../../glyphs/Glyph'
import { textButton } from '../../internal/parts.css'
import { spinner } from '../Button/Button.css'
import * as styles from './Toast.css'

/** One thing to press, as a link at the end of a toast. Pressing it closes the toast, once its promise settles. */
export interface ToastLink {
  label: string
  onPress: () => void | Promise<unknown>
}

/** Shape of a single toast notification. */
export interface ToastData {
  /** Auto-generated unique ID — do not set manually; provided by {@link useToast}. */
  id: string
  /** Primary message. Keep short — one clause. */
  title: string
  /** Secondary detail line. Optional. */
  description?: string
  /**
   * How long (ms) before the toast auto-dismisses. It waits while it's pointed at or has the focus.
   * Pass `0` to keep it on screen until manually dismissed.
   * @default 4000, 6000 with a link, 8000 when `kind` is `failed`
   */
  duration?: number
  /**
   * `{ label, onPress }` is a link at the end of the line, which closes the toast. An element goes below the text
   * instead, and doesn't.
   */
  action?: ReactNode | ToastLink
  /** What it reports, which sets how long it stays: `failed` stays longer. @default 'done' */
  kind?: 'done' | 'failed'
}

interface ToastContextValue {
  toast: (data: Omit<ToastData, 'id'>) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

/**
 * Hook that returns the `toast()` imperative function for firing notifications.
 * Must be called within a component tree wrapped by {@link ToastProvider}.
 *
 * @throws If called outside a `<ToastProvider>`.
 *
 * @example
 * ```tsx
 * function SaveButton() {
 *   const { toast } = useToast()
 *   return (
 *     <Button onClick={() => toast({ title: 'Saved.', description: 'Changes committed.' })}>
 *       Save
 *     </Button>
 *   )
 * }
 * ```
 */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>')
  return ctx
}

/** Props for the {@link ToastProvider} component. */
export interface ToastProviderProps {
  children: ReactNode
}

/**
 * Context provider that manages the toast queue and renders the notification
 * stack into a portal at `document.body`. Place once near the root of your app,
 * inside `<AcheryProvider>`.
 *
 * Use the {@link useToast} hook anywhere in the subtree to fire toasts
 * imperatively.
 *
 * @example
 * ```tsx
 * // app root
 * <AcheryProvider>
 *   <ToastProvider>
 *     <App />
 *   </ToastProvider>
 * </AcheryProvider>
 *
 * // anywhere inside
 * const { toast } = useToast()
 * toast({ title: 'Moved to Kitchen', action: { label: 'Open', onPress: openKitchen } })
 * ```
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([])
  const lastId = useRef(0)

  const toast = useCallback((data: Omit<ToastData, 'id'>) => {
    const id = String(++lastId.current)
    setToasts(prev => [...prev, { ...data, id }])
  }, [])

  const dismiss = useCallback((id: string) => setToasts(prev => prev.filter(t => t.id !== id)), [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {typeof document !== 'undefined' && createPortal(
        <ol className={styles.viewport} aria-live="polite" aria-label="Notifications">
          {toasts.map(t => <ToastItem key={t.id} toast={t} dismiss={dismiss} />)}
        </ol>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}

const isLink = (action: ToastData['action']): action is ToastLink =>
  typeof action === 'object' && action !== null && !isValidElement(action) && 'onPress' in action && 'label' in action

const ToastItem = ({ toast: t, dismiss }: { toast: ToastData; dismiss: (id: string) => void }) => {
  const { id } = t
  const link = isLink(t.action) ? t.action : undefined
  const stays = t.duration ?? (t.kind === 'failed' ? 8000 : link ? 6000 : 4000)
  const [busy, setBusy] = useState(false)
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)
  const ref = useRef<HTMLLIElement>(null)
  const cameFrom = useRef<HTMLElement | null>(null)
  const held = busy || pointed || focused

  // Nobody should have to race it: it waits while it's being used, and then has its whole time again
  useEffect(() => {
    if (held || stays <= 0) return
    const timer = setTimeout(() => dismiss(id), stays)
    return () => clearTimeout(timer)
  }, [held, stays, id, dismiss])

  const close = () => {
    // What was pressed is about to go, and would take the focus with it
    if (ref.current?.contains(document.activeElement) && cameFrom.current?.isConnected) cameFrom.current.focus({ preventScroll: true })
    dismiss(id)
  }

  const press = () => {
    if (busy) return
    const result = link?.onPress()
    if (!(result instanceof Promise)) return close()
    setBusy(true)
    result.then(close, close)
  }

  return (
    <li
      ref={ref}
      className={[styles.toast, link ? styles.withLink : undefined].filter(Boolean).join(' ')}
      role="status"
      onPointerEnter={() => setPointed(true)}
      onPointerLeave={() => setPointed(false)}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) cameFrom.current = e.relatedTarget as HTMLElement | null
        setFocused(true)
      }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false) }}
    >
      <div>
        <div className={styles.toastTitle}>{t.title}</div>
        {t.description && (
          <div className={styles.toastDescription}>{t.description}</div>
        )}
        {!link && t.action && <div className={styles.toastAction}>{t.action as ReactNode}</div>}
      </div>
      {link && (
        <button type="button" className={`${textButton} ${styles.toastLink}`} aria-busy={busy || undefined} onClick={press}>
          {busy && <span className={spinner}><Glyph name="spinner" size={14} aria-hidden="true" /></span>}
          {link.label}
        </button>
      )}
      <button
        type="button"
        className={styles.toastClose}
        onClick={close}
        aria-label="Dismiss"
      >
        <Glyph name="cross" size={12} aria-hidden="true" />
      </button>
    </li>
  )
}
