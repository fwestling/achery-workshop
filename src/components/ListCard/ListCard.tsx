import type { AccentColor } from '../../types/theme'
import { useLinkComponent, type LinkComponent } from '../../internal/link'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { Menu, type MenuItem } from '../Menu/Menu'
import * as styles from './ListCard.css'

/** Props for the {@link ListCard} component. */
export interface ListCardProps {
  /** A link that covers the whole card. */
  title: string
  href: string
  /** One line. */
  detail?: string
  /** A picture's address. It's decoration beside the title, so screen readers skip it. */
  image?: string
  /** Up to three, along the foot: words, or a badge. */
  facts?: (string | { badge: string; hue?: AccentColor })[]
  /** Actions, in a menu behind `more`: the only other control on the card. */
  more?: MenuItem[]
  /** A router's link. Inside `AppShell` it's the shell's. */
  renderLink?: LinkComponent
  className?: string
}

/**
 * A stamped card for one item, for when each has a picture, a status or a date and there are about twenty or fewer.
 * They go in a `CardGrid`.
 *
 * @example
 * ```tsx
 * <ListCard title="Christmas" href="/lists/1" detail="24 December" facts={[{ badge: 'Shared' }, '8 items']} />
 * ```
 */
export function ListCard({ title, href, detail, image, facts = [], more, renderLink, className }: ListCardProps) {
  const Link = useLinkComponent(renderLink)
  return (
    <div className={[styles.card, className].filter(Boolean).join(' ')}>
      {image && <img src={image} alt="" className={styles.image} />}
      <div className={styles.body}>
        <h3 className={styles.title}><Link href={href} className={styles.link}>{title}</Link></h3>
        {detail && <p className={styles.detail}>{detail}</p>}
        {facts.length > 0 && (
          <div className={styles.facts}>
            {facts.slice(0, 3).map((fact) =>
              typeof fact === 'string'
                ? <span key={fact}>{fact}</span>
                : <Badge key={fact.badge} dot {...(fact.hue && { hue: fact.hue })}>{fact.badge}</Badge>,
            )}
          </div>
        )}
      </div>
      {more && more.length > 0 && (
        <div className={styles.more}>
          <Menu
            title={title}
            items={more}
            trigger={<Button type="button" variant="ghost" glyph="more" aria-label={`More actions for ${title}`} />}
            {...(renderLink && { renderLink })}
          />
        </div>
      )}
    </div>
  )
}
