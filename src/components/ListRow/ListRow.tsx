import type { ReactNode } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { followLink } from '../../internal/followLink'
import { useLinkComponent, type LinkComponent } from '../../internal/link'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { PHONE } from '../../theme/breakpoints'
import { Button } from '../Button/Button'
import { Menu, type MenuItem } from '../Menu/Menu'
import * as styles from './ListRow.css'
import { useInRowList } from './RowList'

/** Props for the {@link ListRow} component. */
export interface ListRowProps {
  title: string
  /** Under the title: facts joined with " · ", or a line of explanation for a setting. */
  detail?: ReactNode
  /** Before the title: a `Checkbox`, a 20px `Glyph` when it tells rows apart, or a 48px picture. */
  leading?: ReactNode
  /** On the right, in `fg-2`. */
  value?: ReactNode
  /** On the right: a setting's control, such as a `Toggle`, a `Select` 180px wide or an `outline` button. */
  control?: ReactNode
  /**
   * The control is as wide as the page on a phone, and goes under the title there. `ThemeChoice` does. `more` stays
   * beside the title.
   */
  stacked?: boolean
  /** Opens a page. The title is then a real link that covers the row, with a chevron at the end unless there is `more`. */
  href?: string
  /** Does something when the row is pressed. Use `href` for anything that opens a page. */
  onPress?: () => void
  /** Actions, in a menu behind `more`. */
  more?: MenuItem[]
  /** One that is ticked or open beside the list. */
  selected?: boolean
  /** `danger` is for settings only: "Delete account…". */
  tone?: 'default' | 'danger'
  /** A router's link for `href`. Inside `AppShell` it's the shell's. */
  renderLink?: LinkComponent
  className?: string
}

/**
 * One row of a list or of settings: a title, a line under it, and one thing on the right. Borderless, on a hairline;
 * the last in a block has none. For one or two facts each. With three or more to compare, use `Table`.
 *
 * It lights up on hover only when the whole row can be pressed. Put rows in a `Section`, or in a `RowList` when each is
 * a component of your own.
 *
 * @example
 * ```tsx
 * <ListRow title="Kinds" detail="Town, ruin, bridge and 4 more" href="/settings/kinds" />
 * <ListRow title="Share usage and crash data" detail="Your writing is never sent." control={<Toggle … />} />
 * ```
 */
export function ListRow({
  title, detail, leading, value, control, stacked, href, onPress, more, selected, tone = 'default', renderLink, className,
}: ListRowProps) {
  const Link = useLinkComponent(renderLink)
  const inList = useInRowList()
  const phone = useMediaQuery(PHONE)
  const pressable = href !== undefined || onPress !== undefined
  const controlPart = control && <div key="control" className={styles.control}>{control}</div>
  const end = more && more.length > 0 ? (
    <div key="more" className={styles.more}>
      <Menu
        title={title}
        items={more}
        trigger={<Button type="button" variant="ghost" glyph="more" aria-label={`More actions for ${title}`} />}
        {...(renderLink && { renderLink })}
      />
    </div>
  ) : href !== undefined ? (
    <Glyph key="chevron" name="chevron-right" size={16} className={styles.chevron} aria-hidden="true" />
  ) : null
  return (
    <div
      role={inList ? 'listitem' : undefined}
      className={[styles.row, pressable ? styles.pressable : undefined, className].filter(Boolean).join(' ')}
      data-selected={selected || undefined}
      data-stacked={stacked || undefined}
      onClick={href !== undefined ? followLink : undefined}
    >
      {leading && <div className={styles.leading}>{leading}</div>}
      <div className={styles.text}>
        <div className={[styles.title, tone === 'danger' ? styles.danger : undefined].filter(Boolean).join(' ')} data-row-link="">
          {href !== undefined ? (
            <Link href={href} className={styles.link}>{title}</Link>
          ) : onPress ? (
            <button type="button" className={styles.press} onClick={onPress}>{title}</button>
          ) : (
            title
          )}
        </div>
        {detail && <div className={styles.detail}>{detail}</div>}
      </div>
      {value !== undefined && <div className={styles.value}>{value}</div>}
      {/* In the order they're seen: a stacked control is under everything else */}
      {stacked && phone ? [end, controlPart] : [controlPart, end]}
    </div>
  )
}
