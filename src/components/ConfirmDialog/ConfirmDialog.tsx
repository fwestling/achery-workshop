import { createContext, useCallback, useContext, useId, useRef, useState, type ReactNode } from 'react'
import { BusyButton } from '../../internal/BusyButton'
import { Button } from '../Button/Button'
import { FormError } from '../FormError/FormError'
import { Modal } from '../Modal/Modal'
import * as styles from './ConfirmDialog.css'

// ─── Types ────────────────────────────────────────────────────────────────────

/** What {@link useConfirm} asks. The same options as the native one. */
export interface ConfirmOptions {
  /** The question, naming the thing: "Delete “Christmas”?" Never "Are you sure?" */
  title?: ReactNode
  /**
   * What goes, what stays, then "This can’t be undone." when it's true. A list of strings is a short paragraph each.
   */
  message: ReactNode
  /** The verb and the thing: "Delete list". @default 'Confirm' */
  confirmLabel?: string
  /** Variant for the confirm button. Ignored when `destructive`. @default 'primary' */
  confirmVariant?: 'primary' | 'accent' | 'secondary' | 'ghost'
  /** Label for the cancel button. @default 'Cancel' */
  cancelLabel?: string
  /** For deleting: the confirm button is solid red with the `trash` glyph. @default false */
  destructive?: boolean
  /**
   * Does it, with the dialog still open and its button busy. When the promise settles the dialog closes and
   * `confirm` resolves `true`. If it rejects, the dialog stays, says so, and offers "Try again".
   */
  onConfirm?: () => Promise<unknown>
  /**
   * What to say when `onConfirm` fails, or a function of its error: "Deleted 3 of 5 photos. The other 2 are still
   * here." @default "Couldn’t delete it. Nothing was deleted." when `destructive`, otherwise "That didn’t work."
   */
  failedMessage?: string | ((error: unknown) => string)
  /** A third way out, such as "Discard changes". It closes the dialog, and `confirm` resolves `false`. */
  alternative?: { label: string; onPress: () => void; tone?: 'danger' }
}

type ConfirmFn = (opts: ConfirmOptions) => Promise<boolean>

// ─── Context ──────────────────────────────────────────────────────────────────

const ConfirmContext = createContext<ConfirmFn | null>(null)

// ─── Provider ─────────────────────────────────────────────────────────────────

const EMPTY_OPTS: ConfirmOptions = { message: '' }

/** Renders a single in-theme confirm dialog. Mount once at your app root. */
export const ConfirmDialogProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false)
  const [opts, setOpts] = useState<ConfirmOptions>(EMPTY_OPTS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const resolveRef = useRef<((value: boolean) => void) | null>(null)
  const running = useRef(false)

  const confirm = useCallback<ConfirmFn>((next) => {
    // The one on screen is doing what it was asked: nothing may take its place
    if (running.current) return Promise.resolve(false)
    // A second confirm while one is open answers the first with "no"
    resolveRef.current?.(false)
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve
      setOpts(next)
      setError(undefined)
      setOpen(true)
    })
  }, [])

  const settle = (value: boolean) => {
    resolveRef.current?.(value)
    resolveRef.current = null
    setOpen(false)
  }

  const run = async () => {
    if (!opts.onConfirm) return settle(true)
    if (running.current) return
    running.current = true
    setBusy(true)
    setError(undefined)
    try {
      await opts.onConfirm()
      settle(true)
    } catch (e) {
      const failed = opts.failedMessage ?? (opts.destructive ? 'Couldn’t delete it. Nothing was deleted.' : 'That didn’t work.')
      setError(typeof failed === 'string' ? failed : failed(e))
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  // The message describes the dialog, so a screen reader announces it with the title on open
  const messageId = useId()

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={open}
        onOpenChange={(next) => { if (!next && !running.current) settle(false) }}
        title={opts.title}
        aria-describedby={messageId}
        // A confirmation interrupts to ask for a decision
        role="alertdialog"
        showClose={false}
        footer={
          <div className={styles.footer}>
            {error && <FormError message={error} />}
            <ConfirmButtons
              opts={opts}
              busy={busy}
              failed={error !== undefined}
              onConfirm={() => void run()}
              onCancel={() => settle(false)}
              onAlternative={() => {
                settle(false)
                opts.alternative?.onPress()
              }}
            />
          </div>
        }
      >
        <div id={messageId} className={styles.message}>
          {isParagraphs(opts.message)
            ? opts.message.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
            : typeof opts.message === 'string' ? <p>{opts.message}</p> : opts.message}
        </div>
      </Modal>
    </ConfirmContext.Provider>
  )
}

const isParagraphs = (message: ReactNode): message is string[] =>
  Array.isArray(message) && message.every((part) => typeof part === 'string')

interface ConfirmButtonsProps {
  opts: ConfirmOptions
  busy: boolean
  failed: boolean
  onConfirm: () => void
  onCancel: () => void
  onAlternative: () => void
}

const ConfirmButtons = ({ opts, busy, failed, onConfirm, onCancel, onAlternative }: ConfirmButtonsProps) => {
  const { alternative, destructive } = opts
  const cancel = (
    <Button key="cancel" type="button" variant="outline" autoFocus disabled={busy} onClick={onCancel}>{opts.cancelLabel ?? 'Cancel'}</Button>
  )
  const act = (
    <BusyButton
      key="confirm"
      type="button"
      variant={destructive ? 'danger' : (opts.confirmVariant ?? 'primary')}
      {...(destructive && { glyph: 'trash' as const })}
      busy={busy}
      onClick={onConfirm}
    >
      {failed ? 'Try again' : (opts.confirmLabel ?? 'Confirm')}
    </BusyButton>
  )
  const other = alternative && (
    <Button
      key="alternative"
      type="button"
      variant="outline"
      disabled={busy}
      onClick={onAlternative}
      {...(alternative.tone === 'danger' && { className: styles.dangerText })}
    >
      {alternative.label}
    </Button>
  )
  return (
    <div className={alternative ? styles.stacked : styles.buttons}>
      {/* The safest first. With a third way out, such as discarding, the one that keeps everything is Save */}
      {destructive || !alternative ? [cancel, other, act] : [act, other, cancel]}
    </div>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Returns an async `confirm(opts)` that resolves `true` when the user confirms, `false` when they cancel, press
 * Escape or press outside.
 *
 * For a delete that can't be undone, affects other people, or takes several things at once. If it can be put back, do
 * it and show a toast with Undo. Requires `<ConfirmDialogProvider>` above the calling component.
 *
 * @example
 * ```tsx
 * const confirm = useConfirm()
 *
 * const handleDelete = async () => {
 *   const deleted = await confirm({
 *     title: 'Delete “Christmas”?',
 *     message: ['All 4 items go, and Mia and Theo can’t see it any more.', 'This can’t be undone.'],
 *     confirmLabel: 'Delete list',
 *     destructive: true,
 *     onConfirm: () => deleteList.mutateAsync(id),
 *   })
 *   if (deleted) navigate('/lists')
 * }
 * ```
 */
export const useConfirm = (): ConfirmFn => {
  const fn = useContext(ConfirmContext)
  if (!fn) throw new Error('useConfirm must be used within a ConfirmDialogProvider')
  return fn
}
