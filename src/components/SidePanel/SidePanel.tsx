import { useEffect, useId, useRef, type HTMLAttributes, type ReactNode } from 'react'
import { BELOW_WIDE } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { Button } from '../Button/Button'
import * as styles from './SidePanel.css'

/** Props for the {@link SidePanel} component. */
export interface SidePanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The panel's title: a slab heading, sentence case. It also names the panel and its close button. */
  title: string
  /**
   * Called by the close button and by Escape. Omit it for a panel that can't be closed (no close button,
   * Escape does nothing).
   */
  onClose?: () => void
  /**
   * For a panel opened from a list: shows the item before, or after, this one. Passing either adds both buttons; leave
   * out the one there is nothing for, and it can't be pressed. Mark the open item in the list.
   */
  onPrevious?: () => void
  onNext?: () => void
  /** Optional footer row (actions) under a hairline. */
  footer?: ReactNode
  /**
   * Width in px, 400 at most. It grows with the browser's text size. Below 600px the panel fills the window.
   * @default 320
   */
  width?: number
  /**
   * Which side of the content the panel sits on; its border is drawn on the inner edge.
   * @default 'right'
   */
  side?: 'left' | 'right'
  /** Drop the body's 16px padding, for a list or a table that runs edge to edge. */
  flush?: boolean
  children?: ReactNode
}

/**
 * The container for every detail rail and side panel, with one header: a slab title and a close icon
 * button labelled "Close <title>". Escape closes it, and closing gives focus back to whatever had it when
 * the panel opened (usually the toolbar button that opened it).
 *
 * From 900px it sits beside the content, which gets narrower. From 600 to 899px it is over the content, and below 600px
 * it fills the window; either way focus moves into it, since what opened it may be covered.
 *
 * It's a layout element: place it beside the content (a flex row, or `AppShell`'s `panel`) and render it while open.
 *
 * @example
 * ```tsx
 * <div style={{ display: 'flex' }}>
 *   <main style={{ flex: 1 }}>…</main>
 *   {panel === 'history' && (
 *     <SidePanel title="History" onClose={() => setPanel(null)}>…</SidePanel>
 *   )}
 * </div>
 * ```
 */
export function SidePanel({
  title,
  onClose,
  onPrevious,
  onNext,
  footer,
  width = 320,
  side = 'right',
  flush = false,
  children,
  className,
  style,
  onKeyDown,
  ...props
}: SidePanelProps) {
  const titleId = useId()
  const ref = useRef<HTMLElement>(null)

  // Give focus back to what had it when the panel opened, once the panel goes away. Only when focus is
  // inside the panel or nowhere (the body): never steal it from something the user has moved on to.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const panel = ref.current
    if (panel && !panel.contains(opener) && window.matchMedia?.(BELOW_WIDE).matches) panel.focus()
    return () => {
      const active = document.activeElement
      const focusLost = !active || active === document.body || (panel?.contains(active) ?? false)
      if (focusLost && opener && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <aside
      ref={ref}
      aria-labelledby={titleId}
      tabIndex={-1}
      className={[styles.panel, side === 'left' ? styles.panelLeft : undefined, className].filter(Boolean).join(' ')}
      style={{ width: rem(width), flex: `0 0 ${rem(width)}`, ...style }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.key === 'Escape' && onClose && !e.defaultPrevented) {
          e.stopPropagation()
          onClose()
        }
      }}
      {...props}
    >
      <div className={styles.head}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {(onPrevious || onNext) && (
          <>
            <Button className={styles.headButton} variant="ghost" size="sm" glyph="chevron-up" aria-label="Previous" disabled={!onPrevious} onClick={onPrevious} />
            <Button className={styles.headButton} variant="ghost" size="sm" glyph="chevron-down" aria-label="Next" disabled={!onNext} onClick={onNext} />
          </>
        )}
        {onClose && (
          <Button className={styles.headButton} variant="ghost" size="sm" glyph="close" aria-label={`Close ${title}`} onClick={onClose} />
        )}
      </div>
      <div className={[styles.body, flush ? styles.bodyFlush : undefined].filter(Boolean).join(' ')}>{children}</div>
      {footer && <div className={styles.foot}>{footer}</div>}
    </aside>
  )
}
