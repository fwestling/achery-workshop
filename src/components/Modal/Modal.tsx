import * as RadixDialog from '@radix-ui/react-dialog'
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { BusyButton } from '../../internal/BusyButton'
import { useKeyboardInset } from '../../internal/useKeyboardInset'
import { Button } from '../Button/Button'
import { FormError } from '../FormError/FormError'
import * as styles from './Modal.css'

/** Props for the {@link Modal} component. */
export interface ModalProps {
  /**
   * Controlled open state. When provided alongside `onOpenChange`, the
   * component is fully controlled. Omit for uncontrolled usage with
   * `defaultOpen` and a `trigger`.
   */
  open?: boolean
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean
  /** Called when the open state changes — required for controlled usage. */
  onOpenChange?: (open: boolean) => void
  /** Names the job as its button does: "New location", "Add location". */
  title?: ReactNode
  /** Secondary description line rendered below the title. */
  description?: ReactNode
  /**
   * The id of an element in the body that describes the dialog, when the description isn't the
   * `description` line (ConfirmDialog points it at its message). Ignored when `description` is set.
   */
  'aria-describedby'?: string
  /** Main body content of the dialog — typically a form or informational layout. */
  children?: ReactNode
  /**
   * The buttons under the body, at the right: Cancel (`outline`), then the action (`primary`). On a phone they share
   * the width. For a form, `submitLabel` draws both.
   */
  footer?: ReactNode
  /**
   * Element that opens the dialog when clicked. Rendered as a Radix
   * `asChild` trigger — pass any single React element (e.g. a {@link Button}).
   * Omit when controlling `open` externally.
   */
  trigger?: ReactNode
  /**
   * Dialog width preset.
   * - `sm` — 440px (default)
   * - `md` — 600px
   * - `lg` — 760px, for a table or a picture
   * - `full` — the whole window, no border: an image viewer, a full-screen editor. The body
   *   fills the space between header and footer and scrolls if it must.
   *
   * Below 600px the first three are a sheet across the bottom of the window.
   * @default 'sm'
   */
  size?: 'sm' | 'md' | 'lg' | 'full'
  /**
   * `alertdialog` for a dialog that interrupts to ask for a decision, such as confirming a
   * deletion: screen readers announce it, and its description, straight away. It stays in the middle of the window
   * on a phone.
   * @default 'dialog'
   */
  role?: 'dialog' | 'alertdialog'
  /** @deprecated Does nothing: the body of every dialog scrolls when the window is short. */
  scrollable?: boolean
  /**
   * Pass `false` for a question that has to be answered from its own buttons: there is no close button, and pressing
   * outside does nothing. Escape still calls `onOpenChange(false)`, so give that an answer.
   * @default true
   */
  dismissible?: boolean
  /** Pass `false` when Cancel is the way out, as in a question. Escape and pressing outside still close it. @default `dismissible` */
  showClose?: boolean
  /**
   * Makes the dialog a form: the body and footer are wrapped in a `<form>`, so Enter in a field submits.
   * In a text area Enter adds a line, and Ctrl Enter or ⌘ Enter submits. The page never reloads
   * (`preventDefault` is called for you) and the dialog stays open until you close it. Pressing outside does nothing,
   * so a slip can't lose work.
   *
   * Return a promise and the dialog waits for it: it can't be changed, submitted again or closed meanwhile. If the
   * promise rejects, the footer says it wasn't saved.
   *
   * With a `footer` of your own, give the action `type="submit"` and every other button, Cancel included,
   * `type="button"`: a `<button>` in a form submits unless it says otherwise.
   */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => unknown
  /** The form's action, such as "Add location". Draws the footer: Cancel, then this, busy while `onSubmit` is. */
  submitLabel?: string
  /**
   * Something was typed, so closing asks first. Cancel asks too when `submitLabel` draws it; one in a `footer` of your
   * own closes the dialog itself.
   */
  dirty?: boolean
  /** Why it wasn't saved, in the footer: "Couldn’t save. The server isn’t answering. What you typed is still here." */
  error?: string
  className?: string
}

/** Ctrl Enter or ⌘ Enter in a text area, where plain Enter adds a line, submits as Enter does elsewhere. */
function submitFromTextArea(event: KeyboardEvent<HTMLFormElement>) {
  if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey) || event.defaultPrevented) return
  const form = event.currentTarget
  // React events also bubble here from portals, such as another dialog opened from this one
  if (!(event.target instanceof HTMLTextAreaElement) || event.target.form !== form) return
  event.preventDefault()
  // As Enter does in a field: press the form's first submit button, which does nothing while it's disabled
  const submit = Array.from(form.elements).find(
    (el): el is HTMLButtonElement | HTMLInputElement =>
      (el instanceof HTMLButtonElement || el instanceof HTMLInputElement) && el.type === 'submit',
  )
  if (submit) submit.click()
  else form.requestSubmit()
}

const FAILED = 'Couldn’t save. What you typed is still here.'

const FIELDS = 'input:not([type="hidden"]):not([type="radio"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), [contenteditable="true"]'

/** Focus starts in the first field. A combobox opens its list on focus, so one of those waits to be asked. */
const focusFirstField = (body: HTMLElement | null): boolean => {
  const field = body?.querySelector<HTMLElement>(FIELDS)
  if (!field || field.getAttribute('role') === 'combobox') return false
  field.focus()
  return document.activeElement === field
}

const focused = () => (document.activeElement instanceof HTMLElement ? document.activeElement : null)

/** Notes what had focus before the dialog took it. While rendering, since a field with `autoFocus` has it by the first effect. */
const RememberFocus = ({ into }: { into: RefObject<HTMLElement | null> }) => {
  useState(() => { into.current = focused() })
  return null
}

const isPromise = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === 'object' && value !== null && 'then' in value && typeof value.then === 'function'

/**
 * A dialog for one short job that doesn't need a page of its own: making something with four fields or fewer, or
 * changing one thing. For a question use `useConfirm`, and for anything longer a page.
 *
 * Built on Radix Dialog, in a portal at `document.body`. Focus starts in the first field, stays inside, and goes back
 * to what opened it. The title and footer stay put while the body scrolls. Below 600px it's a sheet from the bottom.
 *
 * Theme CSS vars are inherited via `data-achery-root` on `<html>`, so
 * the modal matches the active theme and accent even though it is portaled.
 *
 * @example
 * ```tsx
 * // A form: Enter submits, and a save that fails says so
 * <Modal
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   title="New location"
 *   submitLabel="Add location"
 *   dirty={name !== ''}
 *   onSubmit={async () => { await add(name); setIsOpen(false) }}
 * >
 *   <Field label="Name"><Input value={name} onChange={…} /></Field>
 * </Modal>
 *
 * // Opened by its own trigger
 * <Modal trigger={<Button variant="outline">Shortcuts</Button>} title="Keyboard shortcuts" size="md">…</Modal>
 * ```
 */
export function Modal({
  open,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  footer,
  trigger,
  size = 'sm',
  dismissible = true,
  showClose = dismissible,
  onSubmit,
  submitLabel,
  dirty = false,
  error,
  role = 'dialog',
  'aria-describedby': describedBy,
  className,
}: ModalProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isOpen = open ?? ownOpen
  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
  }

  const contentRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  // Radix gives focus back to its Trigger on close, and a controlled Modal has none, so focus fell to
  // <body>. Without a trigger, focus goes back to whatever had it when the dialog opened.
  const opener = useRef<HTMLElement | null>(null)

  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [asking, setAsking] = useState(false)
  // The save being waited for, and the field to go back to if it fails
  const saving = useRef<{ field: HTMLElement | null } | null>(null)

  useEffect(() => {
    if (isOpen) return
    // Closed by the app. A save still going has nothing left to say here.
    saving.current = null
    setBusy(false)
    setFailed(false)
    setAsking(false)
  }, [isOpen])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // A portal's events still bubble through React: don't submit a form this dialog was opened from
    event.stopPropagation()
    if (saving.current) return
    setFailed(false)
    const result = onSubmit?.(event)
    if (!isPromise(result)) return
    const active = focused()
    const save = { field: bodyRef.current?.contains(active) ? active : null }
    saving.current = save
    // The fields go inert, which would drop focus out of the dialog
    if (save.field) contentRef.current?.focus()
    setBusy(true)
    const settled = (didFail: boolean) => {
      if (saving.current !== save) return
      setBusy(false)
      setFailed(didFail)
    }
    result.then(() => settled(false), () => settled(true))
  }

  useEffect(() => {
    if (busy || !saving.current) return
    const { field } = saving.current
    saving.current = null
    if (field?.isConnected && document.activeElement === contentRef.current) field.focus()
  }, [busy])

  const close = () => {
    if (busy) return
    if (dirty) setAsking(true)
    else setOpen(false)
  }

  const isSheet = size !== 'full' && role !== 'alertdialog'
  const keyboard = useKeyboardInset(isOpen && isSheet)
  const message = busy ? undefined : error ?? (failed ? FAILED : undefined)
  const buttons = footer ?? (submitLabel !== undefined && (
    <>
      <Button type="button" variant="outline" disabled={busy} onClick={close}>Cancel</Button>
      <BusyButton type="submit" variant="primary" busy={busy}>{submitLabel}</BusyButton>
    </>
  ))

  const content = (
    <>
      <div ref={bodyRef} className={styles.body} inert={busy}>{children}</div>
      {(buttons || message) && (
        <div className={styles.footer}>
          {message && <FormError message={message} className={styles.error} />}
          {buttons}
        </div>
      )}
    </>
  )

  return (
    <>
      <RadixDialog.Root open={isOpen} onOpenChange={(next) => (next ? setOpen(true) : close())}>
        {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
        <RadixDialog.Portal>
          <RadixDialog.Overlay className={styles.overlay} />
          <RadixDialog.Content
            ref={contentRef}
            className={[styles.contentSized({ size }), isSheet ? styles.sheet : undefined, className].filter(Boolean).join(' ')}
            style={keyboard ? { '--achery-keyboard': `${keyboard}px` } as CSSProperties : undefined}
            role={role}
            onInteractOutside={(event) => { if (!dismissible || onSubmit) event.preventDefault() }}
            onOpenAutoFocus={(event) => {
              opener.current = focused()
              if (focusFirstField(bodyRef.current)) event.preventDefault()
            }}
            onCloseAutoFocus={(event) => {
              if (trigger || !opener.current?.isConnected) return
              event.preventDefault()
              opener.current.focus()
            }}
            // Radix links Description to the content with its own generated id. Without one, the caller's
            // describedBy (an element in the body) or, failing that, undefined: Radix's documented way to
            // say "no description" (no console warning)
            {...(description ? {} : { 'aria-describedby': describedBy })}
          >
            <RememberFocus into={opener} />
            <div className={styles.header}>
              <div className={styles.heading}>
                {title && (
                  <RadixDialog.Title className={styles.title}>{title}</RadixDialog.Title>
                )}
                {description && (
                  <RadixDialog.Description className={styles.description}>
                    {description}
                  </RadixDialog.Description>
                )}
              </div>
              {showClose && (
                <RadixDialog.Close className={styles.closeButton} aria-label="Close">
                  <Glyph name="close" size={18} aria-hidden="true" />
                </RadixDialog.Close>
              )}
            </div>
            {onSubmit ? (
              <form className={styles.form} onSubmit={submit} onKeyDown={submitFromTextArea}>
                {content}
              </form>
            ) : (
              content
            )}
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
      {dirty && (
        <Modal
          open={asking}
          onOpenChange={setAsking}
          role="alertdialog"
          showClose={false}
          title="Discard what you typed?"
          footer={
            <>
              <Button type="button" variant="outline" autoFocus onClick={() => setAsking(false)}>Keep editing</Button>
              <Button type="button" variant="danger" onClick={() => { setAsking(false); setOpen(false) }}>Discard</Button>
            </>
          }
        >
          <p className={styles.question}>It hasn’t been saved.</p>
        </Modal>
      )}
    </>
  )
}
