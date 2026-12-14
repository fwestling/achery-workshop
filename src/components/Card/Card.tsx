import type { HTMLAttributes, ReactNode } from 'react'
import type { RecipeVariants } from '@vanilla-extract/recipes'
import { Marginalia } from '../Marginalia/Marginalia'
import type { GlyphName } from '../../types/components'
import * as styles from './Card.css'

type CardVariants = NonNullable<RecipeVariants<typeof styles.card>>

/** Props for the {@link Card} component. */
export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * Visual style.
   * - `flat` — surface background, hairline border (default)
   * - `stamp` — adds the characteristic hard-offset stamp shadow
   * - `stampLg` — the larger stamp, for the one card that matters most in a view
   * - `occasion` — for a bounded, infrequent moment (a confirmation, a receipt, one featured card): an
   *   accent band holding `title` (or `header`), a metal hairline under it, the body, and an optional
   *   `footer` over a metal rule. Replaces the retired MaterialCard.
   * @default 'flat'
   */
  variant?: CardVariants['variant']
  /**
   * Internal padding.
   * - `none` — no padding; manage internally
   * - `sm` — compact (12px)
   * - `md` — standard (24px, default)
   * - `lg` — generous (32px)
   * @default 'md'
   */
  padding?: CardVariants['padding']
  /**
   * Optional header slot — rendered above the body with a border-bottom rule.
   * Use for {@link Eyebrow} labels, titles, or action rows.
   */
  header?: ReactNode
  /** `occasion` only: the band's title, set in the slab face. Takes the place of `header` there. */
  title?: ReactNode
  /** `occasion` only: a footer row (actions, a total) over a metal rule. */
  footer?: ReactNode
  /**
   * Name of a {@link Glyph} to render as a decorative {@link Marginalia}
   * element in the card's bottom-right corner.
   */
  marginalia?: GlyphName
  /**
   * Size of the marginalia glyph in pixels.
   * @default 80
   */
  marginaliaSize?: number
  children?: ReactNode
  className?: string
}

/**
 * Container surface for grouping related content. Two variants — `flat` for
 * standard surfaces and `stamp` for the elevated hard-shadow look.
 *
 * Use the `header` slot for section labels and the `marginalia` prop for
 * decorative botanical ornamentation in the corner.
 *
 * @example
 * ```tsx
 * <Card variant="stamp" header={<Eyebrow>Field notes</Eyebrow>} marginalia="fern">
 *   <Body>Mix oak gall and vitriol…</Body>
 * </Card>
 * ```
 */
export function Card({
  variant = 'flat',
  padding = 'md',
  header,
  title,
  footer,
  marginalia,
  marginaliaSize = 80,
  children,
  className,
  ...props
}: CardProps) {
  if (variant === 'occasion') {
    return (
      <div className={[styles.card({ variant, padding: 'none' }), className].filter(Boolean).join(' ')} {...props}>
        {(title || header) && (
          <div className={styles.occasionBand}>
            {title ? <h3 className={styles.occasionTitle}>{title}</h3> : header}
          </div>
        )}
        <div className={[styles.occasionBody, styles.occasionBodyPadding[padding]].join(' ')}>{children}</div>
        {footer && <div className={styles.occasionFoot}>{footer}</div>}
        {marginalia && <Marginalia glyph={marginalia} size={marginaliaSize} />}
      </div>
    )
  }

  return (
    <div
      className={[styles.card({ variant, padding }), className].filter(Boolean).join(' ')}
      {...props}
    >
      {header && <div className={styles.cardHeader}>{header}</div>}
      {children}
      {marginalia && (
        <Marginalia glyph={marginalia} size={marginaliaSize} />
      )}
    </div>
  )
}
