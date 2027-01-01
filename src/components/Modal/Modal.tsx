import * as RadixDialog from '@radix-ui/react-dialog'
import { useRef, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Glyph } from '../../glyphs/Glyph'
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
  /** Dialog title rendered in display typeface above the description. */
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
   * Footer slot rendered below the body with a top border. Typically holds
   * confirm/cancel {@link Button} elements aligned to the trailing edge.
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
   * - `sm` — 400px (default)
   * - `md` — 560px
   * - `lg` — 760px
   * - `full` — the whole window, no border: an image viewer, a full-screen editor. The body
   *   fills the space between header and footer and scrolls if it must.
   * @default 'sm'
   */
  size?: 'sm' | 'md' | 'lg' | 'full'
  /**
   * `alertdialog` for a dialog that interrupts to ask for a decision, such as confirming a
   * deletion: screen readers announce it, and its description, straight away.
   * @default 'dialog'
   */
  role?: 'dialog' | 'alertdialog'
  /**
   * When true, the body area becomes scrollable with `max-height: 70vh`.
   * Use for modals with variable-length content.
   * @default false
   */
  scrollable?: boolean
  /**
   * Pass `false` for a question that has to be answered from its own buttons: there is no close button, and pressing
   * outside does nothing. Escape still calls `onOpenChange(false)`, so give that an answer.
   * @default true
   */
  dismissible?: boolean
  /**
   * Makes the dialog a form: the body and footer are wrapped in a `<form>`, so Enter in a field submits.
   * In a text area Enter adds a line, and Ctrl Enter or ⌘ Enter submits. The page never reloads
   * (`preventDefault` is called for you) and the dialog stays open until you close it.
   *
   * A `<button>` in a form submits unless it says otherwise, so give the action `type="submit"` and every
   * other button, Cancel included, `type="button"`.
   */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void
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

/**
 * Accessible dialog built on Radix Dialog. Renders into a portal at
 * `document.body`, so it appears above all other content regardless of
 * stacking context. Includes focus trapping, `Escape` to close, and
 * backdrop click to dismiss.
 *
 * Theme CSS vars are inherited via `data-achery-root` on `<html>`, so
 * the modal matches the active theme and accent even though it is portaled.
 *
 * @example
 * ```tsx
 * // Uncontrolled with trigger
 * <Modal
 *   trigger={<Button variant="accent" glyph="plus">New recipe</Button>}
 *   title="New recipe"
 *   size="md"
 *   footer={<><Button variant="outline">Cancel</Button><Button variant="primary">Save</Button></>}
 * >
 *   <Field label="Name"><Input autoFocus /></Field>
 * </Modal>
 *
 * // A form: Enter submits
 * <Modal
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   title="New location"
 *   onSubmit={save}
 *   footer={<><Button type="button" variant="outline" onClick={close}>Cancel</Button><Button type="submit" variant="primary">Add location</Button></>}
 * >
 *   <Field label="Name"><Input autoFocus /></Field>
 * </Modal>
 *
 * // Controlled + scrollable
 * <Modal open={isOpen} onOpenChange={setIsOpen} title="Confirm" scrollable>…</Modal>
 * ```
 */
export function Modal({
  open,
  defaultOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  trigger,
  size = 'sm',
  scrollable = false,
  dismissible = true,
  onSubmit,
  role = 'dialog',
  'aria-describedby': describedBy,
  className,
}: ModalProps) {
  // Radix gives focus back to its Trigger on close, and a controlled Modal has none, so focus fell to
  // <body>. Without a trigger, focus goes back to whatever had it when the dialog opened.
  const opener = useRef<HTMLElement | null>(null)

  const content = (
    <>
      <div className={size === 'full' ? styles.bodyFull : scrollable ? styles.bodyScrollable : styles.body}>
        {children}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </>
  )

  return (
    <RadixDialog.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(onOpenChange !== undefined ? { onOpenChange } : {})}
    >
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={styles.overlay} />
        <RadixDialog.Content
          className={[styles.contentSized({ size }), className].filter(Boolean).join(' ')}
          role={role}
          onInteractOutside={(event) => { if (!dismissible) event.preventDefault() }}
          onOpenAutoFocus={() => {
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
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
            {dismissible && (
              <RadixDialog.Close className={styles.closeButton} aria-label="Close">
                <Glyph name="cross" size={14} aria-hidden="true" />
              </RadixDialog.Close>
            )}
          </div>
          {onSubmit ? (
            <form
              className={size === 'full' ? styles.formFull : undefined}
              onSubmit={(event) => {
                event.preventDefault()
                // A portal's events still bubble through React: don't submit a form this dialog was opened from
                event.stopPropagation()
                onSubmit(event)
              }}
              onKeyDown={submitFromTextArea}
            >
              {content}
            </form>
          ) : (
            content
          )}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
