import { createContext, useCallback, useContext, useId, useRef, useState, type ReactNode } from 'react'
import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { Body } from '../Typography/Typography'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ConfirmOptions {
  /** Modal title. */
  title?: ReactNode
  /** Body message. */
  message: ReactNode
  /** Label for the confirm button. @default 'Confirm' */
  confirmLabel?: string
  /** Variant for the confirm button. Ignored when `destructive`. @default 'accent' */
  confirmVariant?: 'accent' | 'secondary' | 'ghost'
  /** Label for the cancel button. @default 'Cancel' */
  cancelLabel?: string
  /**
   * When true, the confirm button uses Button's `danger` variant (the theme's
   * `danger` fill, with `bg`-coloured text).
   * @default false
   */
  destructive?: boolean
}

type ConfirmFn = (opts: ConfirmOptions) => Promise<boolean>

// ─── Context ──────────────────────────────────────────────────────────────────

const ConfirmContext = createContext<ConfirmFn | null>(null)

// ─── Provider ─────────────────────────────────────────────────────────────────

interface State {
  open: boolean
  opts: ConfirmOptions
  resolve: (value: boolean) => void
}

const EMPTY_OPTS: ConfirmOptions = { message: '' }
const NOOP_RESOLVE = (_: boolean) => {}

/** Renders a single in-theme confirm dialog. Mount once at your app root. */
export const ConfirmDialogProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<State>({
    open: false,
    opts: EMPTY_OPTS,
    resolve: NOOP_RESOLVE,
  })

  const confirm = useCallback<ConfirmFn>((opts) => {
    return new Promise<boolean>((resolve) => {
      setState({ open: true, opts, resolve })
    })
  }, [])

  const settle = (value: boolean) => {
    state.resolve(value)
    setState((s) => ({ ...s, open: false }))
  }

  // The message describes the dialog, so a screen reader announces it with the title on open
  const messageId = useId()
  const { open, opts } = state
  const confirmLabel = opts.confirmLabel ?? 'Confirm'
  const cancelLabel = opts.cancelLabel ?? 'Cancel'

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={open}
        onOpenChange={(o) => { if (!o) settle(false) }}
        title={opts.title}
        aria-describedby={messageId}
        // A confirmation interrupts to ask for a decision
        role="alertdialog"
        size="sm"
        footer={
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', width: '100%' }}>
            <Button variant="outline" size="sm" onClick={() => settle(false)}>
              {cancelLabel}
            </Button>
            <Button
              variant={opts.destructive ? 'danger' : (opts.confirmVariant ?? 'accent')}
              size="sm"
              onClick={() => settle(true)}
            >
              {confirmLabel}
            </Button>
          </div>
        }
      >
        <div id={messageId}>
          {typeof opts.message === 'string'
            ? <Body variant="small">{opts.message}</Body>
            : opts.message}
        </div>
      </Modal>
    </ConfirmContext.Provider>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Returns an async `confirm(opts)` function that resolves `true` if the user
 * clicks confirm, `false` if they cancel or close the dialog.
 *
 * Requires `<ConfirmDialogProvider>` to be mounted above the calling component.
 *
 * @example
 * ```tsx
 * const confirm = useConfirm()
 *
 * async function handleDelete() {
 *   const ok = await confirm({
 *     title: 'Delete task',
 *     message: 'This cannot be undone.',
 *     confirmLabel: 'Delete',
 *     destructive: true,
 *   })
 *   if (!ok) return
 *   await deleteTask(id)
 * }
 * ```
 */
export const useConfirm = (): ConfirmFn => {
  const fn = useContext(ConfirmContext)
  if (!fn) throw new Error('useConfirm must be used within a ConfirmDialogProvider')
  return fn
}
