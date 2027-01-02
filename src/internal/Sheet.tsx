import * as RadixDialog from '@radix-ui/react-dialog'
import { useRef, type CSSProperties, type ReactElement, type ReactNode } from 'react'
import { Button } from '../components/Button/Button'
import { useKeyboardInset } from './useKeyboardInset'
import * as styles from './Sheet.css'

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** The button that opens it, and gets focus back. */
  trigger: ReactNode
  /** Once it has closed and focus is back on the trigger, so another dialog can open from there. */
  onClosed?: () => void
  footer?: ReactNode
  children: ReactNode
}

/** What a menu or a set of filters opens as on a phone: a sheet across the bottom of the window. */
export function Sheet({ open, onOpenChange, title, trigger, onClosed, footer, children }: SheetProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const keyboard = useKeyboardInset(open)
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Trigger asChild ref={triggerRef}>{trigger as ReactElement}</RadixDialog.Trigger>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={styles.overlay} />
        <RadixDialog.Content
          className={styles.sheet}
          style={keyboard ? { '--achery-keyboard': `${keyboard}px` } as CSSProperties : undefined}
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            triggerRef.current?.focus()
            onClosed?.()
          }}
        >
          <div className={styles.head}>
            <RadixDialog.Title className={styles.title}>{title}</RadixDialog.Title>
            <RadixDialog.Close asChild>
              <Button variant="ghost" size="lg" glyph="close" aria-label="Close" />
            </RadixDialog.Close>
          </div>
          <div className={styles.body}>{children}</div>
          {footer && <div className={styles.foot}>{footer}</div>}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
