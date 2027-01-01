import type { ReactNode } from 'react'
import { Glyph } from '../glyphs/Glyph'
import type { GlyphName } from '../types/components'
import * as styles from './StateMessage.css'

/** What `EmptyState` and `ErrorState` share: glyph, heading, one sentence and what to press, from the left margin. */
export const StateMessage = ({ glyph, tone, title, hint, role, className, children }: {
  glyph: GlyphName
  tone: 'accent' | 'quiet'
  title: string
  hint: string
  role?: 'alert'
  className?: string | undefined
  children?: ReactNode
}) => (
  <div role={role} className={[styles.root, className].filter(Boolean).join(' ')}>
    <Glyph name={glyph} size={56} className={`${styles.glyph} ${styles[tone]}`} aria-hidden="true" />
    <h2 className={styles.title}>{title}</h2>
    <p className={styles.hint}>{hint}</p>
    {children}
  </div>
)
