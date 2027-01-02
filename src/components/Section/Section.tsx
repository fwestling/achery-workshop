import { Children, isValidElement, type ReactNode } from 'react'
import { useLinkComponent, type LinkComponent } from '../../internal/link'
import { textButton } from '../../internal/parts.css'
import { ListRow } from '../ListRow/ListRow'
import { RowList } from '../ListRow/RowList'
import * as styles from './Section.css'

/** Props for the {@link Section} component. */
export interface SectionProps {
  /** In sentence case: the style capitalises it, and screen readers hear it as written. */
  title: string
  /** One sentence under the label. */
  caption?: string
  /** How many things are in it, after the hairline. Not with `action`. */
  count?: number
  /** One text action, after the hairline. With an `href` it's a link, for anything that opens a page. */
  action?: { label: string; onPress: () => void } | { label: string; href: string }
  /** A router's link for the `action`. Inside `AppShell` it's the shell's. */
  renderLink?: LinkComponent
  className?: string
  children?: ReactNode
}

const isRow = (child: ReactNode) => isValidElement(child) && child.type === ListRow

/**
 * A titled block of a page: a small-caps label with a hairline running to the edge. It divides a page into subjects
 * (Appearance, Privacy, Account), in place of a bordered card for each group.
 *
 * With nothing but `ListRow`s put straight into it, screen readers announce a list and how many there are. Put rows
 * from components of your own in a `RowList`.
 *
 * @example
 * ```tsx
 * <Section title="Appearance">
 *   <ThemeChoice value={mode} onChange={setTheme} />
 *   <AccentPicker value={accent} onChange={setAccent} />
 * </Section>
 * ```
 */
export function Section({ title, caption, count, action, renderLink, className, children }: SectionProps) {
  const Link = useLinkComponent(renderLink)
  const content = Children.toArray(children)
  return (
    <section className={[styles.section, className].filter(Boolean).join(' ')}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.line} />
        {action && 'href' in action ? (
          <Link href={action.href} className={textButton}>{action.label}</Link>
        ) : action ? (
          <button type="button" className={textButton} onClick={action.onPress}>{action.label}</button>
        ) : count !== undefined ? (
          <span className={styles.count}>{count}</span>
        ) : null}
      </div>
      {caption && <p className={styles.caption}>{caption}</p>}
      {content.length > 1 && content.every(isRow) ? <RowList>{children}</RowList> : children}
    </section>
  )
}
