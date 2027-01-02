import type { CSSProperties, ReactNode } from 'react'
import { useLinkComponent, type LinkComponent } from '../../internal/link'
import { rem } from '../../theme/rem'
import { Checkbox } from '../Checkbox/Checkbox'
import * as styles from './CardGrid.css'

/** Props for the {@link CardGrid} component. */
export interface CardGridProps {
  /** The narrowest a column gets, in px. Cards, not photos, grow with the browser's text size. As many as fit, and one below 600px. @default 210 */
  minWidth?: number
  /** For {@link PhotoTile}s: 4px between them, and as many as fit on a phone too. */
  photos?: boolean
  className?: string
  children: ReactNode
}

/**
 * `ListCard`s in columns, for about twenty things or fewer that each have a picture, a status or a date. With `photos`,
 * `PhotoTile`s, for when the picture is the thing.
 *
 * @example
 * ```tsx
 * <CardGrid>{lists.map((list) => <ListCard key={list.id} title={list.name} href={`/lists/${list.id}`} />)}</CardGrid>
 * <CardGrid photos minWidth={140}>{photos.map((photo) => <PhotoTile key={photo.id} … />)}</CardGrid>
 * ```
 */
export function CardGrid({ minWidth = 210, photos = false, className, children }: CardGridProps) {
  return (
    <div
      className={[photos ? styles.photos : styles.grid, className].filter(Boolean).join(' ')}
      style={{ '--achery-card-min': photos ? `${minWidth}px` : rem(minWidth) } as CSSProperties}
    >
      {children}
    </div>
  )
}

/** Props for the {@link PhotoTile} component. */
export interface PhotoTileProps {
  src: string
  /** What screen readers say for it: its title or its date. "Photo 3" isn't a name. */
  name: string
  href: string
  selected?: boolean
  /** Adds the checkbox, which shows on hover. */
  onSelectedChange?: (selected: boolean) => void
  /** Keeps every checkbox showing: pass it while any tile is selected. */
  selecting?: boolean
  /** A router's link. Inside `AppShell` it's the shell's. */
  renderLink?: LinkComponent
}

/** A photo in a `CardGrid` with `photos`: no words and no stamp, and a link to the photo's page. */
export function PhotoTile({ src, name, href, selected = false, onSelectedChange, selecting = selected, renderLink }: PhotoTileProps) {
  const Link = useLinkComponent(renderLink)
  return (
    <div className={styles.tile} data-selected={selected || undefined} data-selecting={selecting || undefined}>
      <Link href={href} className={styles.tileLink}><img src={src} alt={name} loading="lazy" className={styles.photo} /></Link>
      {onSelectedChange && (
        <span className={styles.check}>
          <Checkbox checked={selected} onChange={(next) => onSelectedChange(next === true)} aria-label={`Select ${name}`} />
        </span>
      )}
    </div>
  )
}
