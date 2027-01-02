import type { ReactNode, CSSProperties } from 'react'
import { Button } from '../Button/Button'
import { useId } from 'react'
import { rem } from '../../theme/rem'
import * as styles from './DetailRail.css'
import * as panelStyles from '../SidePanel/SidePanel.css'

/** Props for the {@link DetailRail} component. */
export interface DetailRailProps {
  /** Whether the rail is visible. */
  open: boolean
  /** Called when the user clicks the close button or the backdrop. */
  onClose: () => void
  /** Title rendered in the header. */
  title: string
  /**
   * @deprecated Not shown: every side panel has one header, a slab title and a close button (SidePanel).
   * Put the context in the title or the body.
   */
  eyebrow?: string
  /** Main content area. */
  children?: ReactNode
  /** Footer slot — typically action buttons. */
  footer?: ReactNode
  /**
   * Width of the rail on desktop.
   * @default 360
   */
  width?: number
  className?: string
}

/**
 * A slide-in detail panel that appears from the right on desktop and slides up
 * from the bottom on mobile (≤640px). Clicking the backdrop or the close button
 * dismisses it.
 *
 * Useful for showing contextual detail alongside a list or table without
 * navigating away from the page.
 *
 * @example
 * ```tsx
 * <DetailRail open={!!selected} onClose={() => setSelected(null)} title={selected?.name}>
 *   <Field label="Amount"><Input value={selected?.amount} /></Field>
 * </DetailRail>
 * ```
 */
export const DetailRail = ({
  open,
  onClose,
  title,
  children,
  footer,
  width = 360,
  className,
}: DetailRailProps) => {
  const titleId = useId()
  if (!open) return null

  const railStyle: CSSProperties = { width: rem(width) }

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <div
        className={[styles.rail, className].filter(Boolean).join(' ')}
        style={railStyle}
        role="complementary"
        aria-labelledby={titleId}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            onClose()
          }
        }}
      >
        {/* The SidePanel header: a slab title and a close button named after it */}
        <div className={panelStyles.head}>
          <h2 id={titleId} className={panelStyles.title}>{title}</h2>
          <Button variant="ghost" size="sm" glyph="close" onClick={onClose} aria-label={`Close ${title}`} />
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </>
  )
}
