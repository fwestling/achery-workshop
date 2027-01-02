import type { GlyphName } from '../../types/components'
import type { AccentColor } from '../../types/theme'
import { Glyph } from '../../glyphs/Glyph'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { ActionButton, type ActionTarget } from '../../internal/ActionButton'
import { useLinkComponent, type LinkComponent } from '../../internal/link'
import { PHONE } from '../../theme/breakpoints'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { Menu, type MenuItem } from '../Menu/Menu'
import * as styles from './PageHeader.css'

/** Props for the {@link PageHeader} component. */
export interface PageHeaderProps {
  /** The page's only `h1`, which matches its name in the navigation. It wraps, and is never cut off. */
  title: string
  /** Only when the page sits inside another: the parent's name, as the sidebar spells it. */
  back?: { label: string; href: string }
  /** One line for a count or some context. */
  subtitle?: string
  badge?: { label: string; hue?: AccentColor }
  /** The main thing to do here, in the accent. With an `href` it's a link, for one that opens a page, as the others are. */
  action?: { label: string; glyph?: GlyphName } & ActionTarget
  /** Up to two others. Below 600px only two actions are shown, and the rest move into `more`. */
  secondary?: ({ label: string } & ActionTarget)[]
  /** Everything else, in a menu. Delete goes here, or at the end of the form if the page has one. */
  more?: MenuItem[]
  /** A router's link for `back` and the actions. Inside `AppShell` it's the shell's. */
  renderLink?: LinkComponent
  className?: string
}

/**
 * The top of every page: its title, what it belongs to, and what can be done here.
 *
 * @example
 * ```tsx
 * <PageHeader title="Locations" subtitle="5 places in Thornhaven"
 *   action={{ label: 'New location', onPress: add }} secondary={[{ label: 'Import', onPress: importAll }]} />
 * <PageHeader title="Harrowgate" back={{ label: 'Locations', href: '/locations' }} subtitle="Town in Eastmarch"
 *   badge={{ label: 'Stub' }} more={[{ label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: remove }]} />
 * ```
 */
export function PageHeader({ title, back, subtitle, badge, action, secondary = [], more = [], renderLink, className }: PageHeaderProps) {
  const phone = useMediaQuery(PHONE)
  const Link = useLinkComponent(renderLink)
  const shown = phone ? secondary.slice(0, action ? 1 : 2) : secondary
  const menu: MenuItem[] = [...secondary.slice(shown.length), ...more]

  const actions = (shown.length > 0 || action) && (
    <div key="actions" className={styles.actions}>
      {shown.map((each) => (
        <ActionButton key={each.label} action={each} variant="outline" renderLink={renderLink} className={styles.button} />
      ))}
      {action && <ActionButton action={action} variant="accent" renderLink={renderLink} className={styles.button} />}
    </div>
  )
  const moreButton = menu.length > 0 && (
    <div key="more" className={styles.more}>
      <Menu
        title={title}
        items={menu}
        {...(renderLink && { renderLink })}
        trigger={<Button type="button" variant="outline" glyph="more" className={styles.moreButton} aria-label={`More actions for ${title}`} />}
      />
    </div>
  )

  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      {back && (
        <Link href={back.href} className={styles.back}>
          <Glyph name="arrow-left" size={16} aria-hidden="true" />
          {back.label}
        </Link>
      )}
      <div className={styles.grid}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{title}</h1>
          {badge && <Badge dot {...(badge.hue && { hue: badge.hue })}>{badge.label}</Badge>}
        </div>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {/* In the order they're seen: on a phone `more` is beside the title, above the rest */}
        {phone ? [moreButton, actions] : [actions, moreButton]}
      </div>
    </div>
  )
}
