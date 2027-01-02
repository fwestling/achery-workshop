import { Fragment, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { Menu } from '../Menu/Menu'
import type { GlyphName } from '../../types/components'
import { textScale } from '../../theme/rem'
import * as styles from './Toolbar.css'

/** Below this toolbar width the switcher shows only the open panel plus "More". */
export const TOOLBAR_NARROW_WIDTH = 720
/** Below this toolbar width (a phone) the breadcrumb takes a row of its own, above the controls. */
export const TOOLBAR_COMPACT_WIDTH = 480

/** One step of the {@link Toolbar} breadcrumb. The last step is the current page. */
export interface ToolbarCrumb {
  label: string
  /** Renders the step as a link (through `renderLink` when given). */
  href?: string
  /** Renders the step as a button. */
  onClick?: () => void
}

/** A side panel the {@link Toolbar}'s switcher can open. */
export interface ToolbarPanel {
  id: string
  /** Sentence case, one or two words. */
  label: string
  glyph?: GlyphName
}

/** Props for a router link rendered by the breadcrumb. */
export interface ToolbarLinkProps {
  href: string
  className?: string
  children: ReactNode
}

/** Props for the {@link Toolbar} component. */
export interface ToolbarProps {
  /** Where you are, outermost first. The last step is the current page and is never truncated away. */
  breadcrumb?: ToolbarCrumb[]
  /** The side panels, in priority order: the first ones stay out of the "More" menu longest. */
  panels?: ToolbarPanel[]
  /** The id of the open panel, or null. */
  openPanel?: string | null
  /** Called with a panel's id when it's pressed, or null when the open panel is pressed again. */
  onPanelChange?: (id: string | null) => void
  /** Actions after the rule: ordinary buttons. A button that opens a menu carries a trailing chevron. */
  actions?: ReactNode
  /** Your router's link component, for breadcrumb steps with an `href`. Falls back to `<a>`. */
  renderLink?: ComponentType<ToolbarLinkProps>
  className?: string
}

/** The trailing chevron for a button that opens a menu: `<Button>Share <MenuChevron /></Button>`. */
export function MenuChevron() {
  return <span className={styles.menuChevron} aria-hidden="true" />
}

/**
 * The header strip of a document view: the breadcrumb on the left; on the right a panel switcher (a
 * segmented control of toggle buttons), a rule, and the actions. 48px tall.
 *
 * Pressing a panel opens it; pressing the open panel closes it. Below 720px of toolbar width the switcher
 * shows only the open panel, and the rest move into a "More" menu. The breadcrumb truncates its earlier
 * steps first and keeps the last.
 *
 * @example
 * ```tsx
 * <Toolbar
 *   breadcrumb={[{ label: 'Atlas', href: '/v/atlas' }, { label: 'Rivers' }]}
 *   panels={[{ id: 'reference', label: 'Reference' }, { id: 'history', label: 'History' }]}
 *   openPanel={panel}
 *   onPanelChange={setPanel}
 *   actions={<Button>Share</Button>}
 * />
 * ```
 */
export function Toolbar({
  breadcrumb = [],
  panels = [],
  openPanel = null,
  onPanelChange,
  actions,
  renderLink: LinkComponent,
  className,
}: ToolbarProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = useState(false)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const width = entry.contentRect.width / textScale()
      setNarrow(width < TOOLBAR_NARROW_WIDTH)
      setCompact(width < TOOLBAR_COMPACT_WIDTH)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const press = (id: string) => onPanelChange?.(openPanel === id ? null : id)

  // Narrow: the open panel stays visible; every other panel goes into "More", in priority order
  const visible = narrow ? panels.filter((p) => p.id === openPanel) : panels
  const overflow = narrow ? panels.filter((p) => p.id !== openPanel) : []

  // Narrow: the earlier breadcrumb steps fold into one "…" menu, so the current page keeps the room
  const folded = narrow && breadcrumb.length > 1 ? breadcrumb.slice(0, -1) : []
  const shownCrumbs = folded.length > 0 ? breadcrumb.slice(-1) : breadcrumb
  const openCrumb = (crumb: ToolbarCrumb) => {
    if (crumb.onClick) crumb.onClick()
    else if (crumb.href) window.location.assign(crumb.href)
  }

  return (
    <div
      ref={ref}
      data-narrow={narrow || undefined}
      data-compact={compact || undefined}
      className={[styles.toolbar, compact ? styles.toolbarCompact : undefined, className].filter(Boolean).join(' ')}
    >
      <nav aria-label="Breadcrumb" className={styles.crumbNav}>
        <ol className={styles.crumbs}>
          {folded.length > 0 && (
            <li className={styles.crumbFold}>
              <Menu
                align="start"
                trigger={
                  <button type="button" className={styles.crumbLink} aria-label="Earlier pages" title="Earlier pages">
                    …
                  </button>
                }
                items={folded.map((crumb, i) => ({
                  id: `${i}-${crumb.label}`,
                  label: crumb.label,
                  disabled: !crumb.onClick && !crumb.href,
                  onSelect: () => openCrumb(crumb),
                }))}
              />
              <span className={styles.crumbSep} aria-hidden="true">
                /
              </span>
            </li>
          )}
          {shownCrumbs.map((crumb, i) => {
            const last = i === shownCrumbs.length - 1
            return (
              <li key={`${i}-${crumb.label}`} className={styles.crumb}>
                {last ? (
                  <span className={styles.crumbCurrent} aria-current="page" title={crumb.label}>
                    {crumb.label}
                  </span>
                ) : crumb.href ? (
                  LinkComponent ? (
                    <LinkComponent href={crumb.href} className={styles.crumbLink}>
                      {crumb.label}
                    </LinkComponent>
                  ) : (
                    <a href={crumb.href} className={styles.crumbLink} title={crumb.label}>
                      {crumb.label}
                    </a>
                  )
                ) : crumb.onClick ? (
                  <button type="button" className={styles.crumbLink} onClick={crumb.onClick} title={crumb.label}>
                    {crumb.label}
                  </button>
                ) : (
                  <span className={styles.crumbText} title={crumb.label}>
                    {crumb.label}
                  </span>
                )}
                {!last && (
                  <span className={styles.crumbSep} aria-hidden="true">
                    /
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      {panels.length > 0 && (
        <div className={styles.group}>
          <div className={styles.switcher} role="group" aria-label="Panels">
            {visible.map((p) => (
              <button
                key={p.id}
                type="button"
                className={styles.panelButton}
                aria-pressed={openPanel === p.id}
                data-panel-id={p.id}
                onClick={() => press(p.id)}
              >
                {p.glyph && <Glyph name={p.glyph} size={16} aria-hidden="true" />}
                {p.label}
              </button>
            ))}
            {overflow.length > 0 && (
              <Menu
                align="end"
                trigger={
                  <button type="button" className={styles.panelButton}>
                    More
                    <MenuChevron />
                  </button>
                }
                items={overflow.map((p) => ({
                  id: p.id,
                  label: p.label,
                  ...(p.glyph ? { glyph: p.glyph } : {}),
                  onSelect: () => press(p.id),
                }))}
              />
            )}
          </div>
        </div>
      )}

      {actions && (
        <Fragment>
          {panels.length > 0 && <span className={styles.sep} aria-hidden="true" />}
          <div className={styles.group}>{actions}</div>
        </Fragment>
      )}
    </div>
  )
}
