import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Text as RNText, View, useWindowDimensions } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { announceAfter, focusScreenReader } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { Button } from './Button'
import { FormError } from './FormError'
import { Modal } from './Modal'
import { Text } from './Text'

export interface ConfirmOptions {
  /** The question, naming the thing: "Delete “Christmas”?" Never "Are you sure?" */
  title?: ReactNode
  /**
   * What goes, what stays, then "This can’t be undone." when it's true. A string is body text, and a list of
   * strings is a short paragraph each.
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

export type ConfirmFn = (opts: ConfirmOptions) => Promise<boolean>

const ConfirmContext = createContext<ConfirmFn | null>(null)

const EMPTY_OPTS: ConfirmOptions = { message: '' }
const BUTTON_GAP = 10

/** Renders a single in-theme confirm dialog. Mount once, inside `NativeThemeProvider`. */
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
    // A second confirm while one is open answers the first with "no".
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

  const cancelRef = useRef<View>(null)
  const question = [opts.title, ...(isParagraphs(opts.message) ? opts.message : [opts.message])]
    .filter((part): part is string => typeof part === 'string')
    .join(' ')
  useEffect(() => {
    if (!open) return
    // On the safe button, and the question read after it: moving there skips past the title
    const timer = setTimeout(() => {
      focusScreenReader(cancelRef.current)
      announceAfter(question)
    }, 300)
    return () => clearTimeout(timer)
  }, [open, question])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={open}
        onClose={() => settle(false)}
        dismissible={!busy}
        title={opts.title}
        showClose={false}
        footer={
          <ConfirmButtons
            opts={opts}
            busy={busy}
            error={error}
            cancelRef={cancelRef}
            onConfirm={() => void run()}
            onCancel={() => settle(false)}
            onAlternative={() => {
              settle(false)
              opts.alternative?.onPress()
            }}
          />
        }
      >
        {isParagraphs(opts.message) ? (
          <View style={{ gap: BUTTON_GAP }}>
            {opts.message.map((paragraph) => <Text key={paragraph} variant="body">{paragraph}</Text>)}
          </View>
        ) : (
          opts.message
        )}
      </Modal>
    </ConfirmContext.Provider>
  )
}

const isParagraphs = (message: ReactNode): message is string[] =>
  Array.isArray(message) && message.every((part) => typeof part === 'string')

interface ConfirmButtonsProps {
  opts: ConfirmOptions
  busy: boolean
  error: string | undefined
  cancelRef: React.Ref<View>
  onConfirm: () => void
  onCancel: () => void
  onAlternative: () => void
}

/** Side by side with Cancel first; stacked when there are three, or a label is too long for half the width. */
const ConfirmButtons = ({ opts, busy, error, cancelRef, onConfirm, onCancel, onAlternative }: ConfirmButtonsProps) => {
  const { tokens, font } = useTheme()
  const { width, fontScale } = useWindowDimensions()
  const { alternative, destructive } = opts
  const confirmLabel = error ? 'Try again' : (opts.confirmLabel ?? 'Confirm')
  const cancelLabel = opts.cancelLabel ?? 'Cancel'

  // The dialog's width less its padding, halved, less a button's own. 8px is a generous letter at 14px
  const room = (Math.min(400, width - spacing.sp7 * 2) - spacing.sp7 * 2 - BUTTON_GAP) / 2 - spacing.sp5 * 2
  const longest = Math.max(cancelLabel.length, confirmLabel.length + (destructive ? 3 : 0)) * 8 * fontScale
  const stacked = !!alternative || longest > room
  const fill = stacked ? ({ alignSelf: 'stretch' } as const) : ({ flex: 1 } as const)

  const cancel = (
    <Button key="cancel" ref={cancelRef} variant="outline" onPress={onCancel} disabled={busy} style={fill}>{cancelLabel}</Button>
  )
  const act = (
    <Button
      key="confirm"
      variant={destructive ? 'danger' : (opts.confirmVariant ?? 'primary')}
      {...(destructive && { glyph: 'trash' as const })}
      busy={busy}
      onPress={onConfirm}
      style={fill}
    >
      {confirmLabel}
    </Button>
  )
  const other = alternative && (
    <Button key="alternative" variant="outline" onPress={onAlternative} disabled={busy} style={fill}>
      <RNText style={{ fontSize: 14, color: alternative.tone === 'danger' ? tokens.danger : tokens.fg, ...font('body', 'semibold') }}>
        {alternative.label}
      </RNText>
    </Button>
  )
  return (
    <View style={{ flex: 1, gap: BUTTON_GAP }}>
      {error && <FormError message={error} />}
      <View style={{ flexDirection: stacked ? 'column' : 'row', gap: BUTTON_GAP }}>
        {/* The safest first. With a third way out, such as discarding, the one that keeps everything is Save */}
        {destructive || !alternative ? [cancel, other, act] : [act, other, cancel]}
      </View>
    </View>
  )
}

/**
 * Returns an async `confirm(opts)` that resolves `true` when the user confirms,
 * `false` when they cancel, tap the scrim or press back.
 *
 * For a delete that can't be undone, affects other people, or takes several things at once. If it can be put back,
 * do it and use `useUndoToast`. Requires `<ConfirmDialogProvider>` above the calling component.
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
 *   if (deleted) router.back()
 * }
 * ```
 */
export const useConfirm = (): ConfirmFn => {
  const fn = useContext(ConfirmContext)
  if (!fn) throw new Error('useConfirm must be used within a ConfirmDialogProvider')
  return fn
}
