import type { CSSProperties } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import type { GlyphName } from '../../types/components'
import { LetterStamp } from '../LetterStamp/LetterStamp'
import type { LetterStampTone } from '../LetterStamp/LetterStamp'
import * as styles from './EntityPill.css'

/** Props for the {@link EntityPill} component. */
export interface EntityPillProps {
  /**
   * - `chip` — a bordered identifier: a {@link LetterStamp} and a label (default)
   * - `mention` — an inline mention inside prose: the label in `fg` at 500, a 2px accent underline over a
   *   10% accent tint, at the surrounding text size. `glyph` (0.9em, leading) is the only other prop it reads.
   * @default 'chip'
   */
  variant?: 'chip' | 'mention'
  /** `mention` only: the target doesn't exist yet — a dashed underline and `fg2` text. */
  missing?: boolean
  /** Visible label text. */
  label: string
  /** Single character displayed in the stamp. Mutually exclusive with `glyph`. */
  letter?: string
  /** Glyph in the stamp. Mutually exclusive with `letter`. */
  glyph?: GlyphName
  /** Tone applied to both stamp fill and border. @default 'neutral' */
  tone?: LetterStampTone
  /**
   * Raw hex colour — sets the stamp fill AND the pill border.
   * Takes precedence over `tone` for both.
   */
  colour?: string
  /** Size variant. @default 'md' */
  size?: 'sm' | 'md'
  /** Makes the pill a `<button>` with click handler. */
  onClick?: () => void
  /** Makes the pill an `<a>` link. */
  href?: string
  className?: string
  style?: CSSProperties
}

/**
 * Compact entity identifier pill — combines a {@link LetterStamp} with a text label.
 * Renders as `<button>` when `onClick`, `<a>` when `href`, or `<span>` otherwise.
 *
 * @example
 * ```tsx
 * <EntityPill label="Acme Corp" letter="A" tone="moss" />
 * <EntityPill label="Subscriptions" glyph="flask" tone="rust" onClick={handleClick} />
 * <p>Fed by <EntityPill variant="mention" label="Tarn Water" href="/p/tarn" /> in spring.</p>
 * ```
 */
export function EntityPill({
  variant = 'chip',
  missing = false,
  label,
  letter,
  glyph,
  tone = 'neutral',
  colour,
  size = 'md',
  onClick,
  href,
  className,
  style,
}: EntityPillProps) {
  if (variant === 'mention') {
    const mentionClass = [
      styles.mention,
      missing ? styles.mentionMissing : undefined,
      !onClick && !href ? styles.mentionStatic : undefined,
      className,
    ].filter(Boolean).join(' ')
    const inner = (
      <>
        {glyph && <Glyph name={glyph} className={styles.mentionGlyph} aria-hidden="true" />}
        {label}
      </>
    )
    if (href) return <a href={href} className={mentionClass} style={style}>{inner}</a>
    if (onClick) return <button type="button" onClick={onClick} className={mentionClass} style={style}>{inner}</button>
    return <span className={mentionClass} style={style}>{inner}</span>
  }

  const stampSize = size === 'sm' ? 20 : 28
  const isInteractive = Boolean(onClick || href)

  const pillClass = [
    styles.pill({ tone, size, interactive: isInteractive }),
    className,
  ].filter(Boolean).join(' ')

  const pillStyle: CSSProperties = {
    ...(colour ? { borderColor: colour } : {}),
    ...style,
  }

  const labelClass = size === 'sm' ? styles.labelSm : styles.labelMd

  const content = (
    <>
      <LetterStamp
        {...(letter !== undefined ? { letter } : {})}
        {...(glyph !== undefined ? { glyph } : {})}
        {...(colour !== undefined ? { colour } : {})}
        tone={tone}
        size={stampSize}
      />
      <span className={labelClass}>{label}</span>
    </>
  )

  if (href) {
    return (
      <a href={href} className={pillClass} style={pillStyle}>
        {content}
      </a>
    )
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={pillClass} style={pillStyle}>
        {content}
      </button>
    )
  }

  return <span className={pillClass} style={pillStyle}>{content}</span>
}
