import type { ReactNode } from 'react'
import { textButton } from '../../internal/parts.css'
import * as styles from './Section.css'

/** Props for the {@link Section} component. */
export interface SectionProps {
  /** In sentence case: the style capitalises it, and screen readers hear it as written. */
  title: string
  /** One sentence under the label. */
  caption?: string
  /** How many things are in it, after the hairline. Not with `action`. */
  count?: number
  /** One text action, after the hairline. */
  action?: { label: string; onPress: () => void }
  className?: string
  children?: ReactNode
}

/**
 * A titled block of a page: a small-caps label with a hairline running to the edge. It divides a page into subjects
 * (Appearance, Privacy, Account), in place of a bordered card for each group.
 *
 * @example
 * ```tsx
 * <Section title="Appearance">
 *   <ThemeChoice value={mode} onChange={setTheme} />
 *   <AccentPicker value={accent} onChange={setAccent} />
 * </Section>
 * ```
 */
export function Section({ title, caption, count, action, className, children }: SectionProps) {
  return (
    <section className={[styles.section, className].filter(Boolean).join(' ')}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.line} />
        {action ? (
          <button type="button" className={textButton} onClick={action.onPress}>{action.label}</button>
        ) : count !== undefined ? (
          <span className={styles.count}>{count}</span>
        ) : null}
      </div>
      {caption && <p className={styles.caption}>{caption}</p>}
      {children}
    </section>
  )
}
