import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import type { GlyphName } from '../../types/components'
import { Glyph } from '../../glyphs/Glyph'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { LinkProvider, type LinkComponent } from '../../internal/link'
import { WIDE } from '../../theme/breakpoints'
import { AppBar } from '../AppBar/AppBar'
import * as barStyles from '../AppBar/AppBar.css'
import { Button } from '../Button/Button'
import { Menu } from '../Menu/Menu'
import { SaveBar, type SaveBarProps } from '../SaveBar/SaveBar'
import { Sidebar, type NavItemDef } from '../Sidebar/Sidebar'
import * as sidebarStyles from '../Sidebar/Sidebar.css'
import * as styles from './AppShell.css'
import { PageFrameProvider, usePageFrames } from './pageFrame'

/** A page in an {@link AppShell}'s navigation. */
export interface NavItem {
  label: string
  glyph?: GlyphName
  href: string
  count?: number
}

/** Who is signed in, or how to. */
export type AppShellAccount = { name: string; email: string; onSignOut: () => void } | { onSignIn: () => void }

/** Props for the {@link AppShell} component. */
export interface AppShellProps {
  /**
   * - `sidebar` — grouped links down the left. Most apps
   * - `top` — links in the top bar, and centred content: for five destinations or fewer
   * - `document` — the app's tree of pages down the left (`tree`), and content that runs to the edges for a `Toolbar`
   * @default 'sidebar'
   */
  variant?: 'sidebar' | 'top' | 'document'
  /** The app's glyph and name, which link to the first page: the first in `nav`, or `href`. */
  app: { name: string; glyph: GlyphName; href?: string }
  /** Groups of links to pages. Filters, forms and "New" buttons belong on the page. Settings is passed separately. */
  nav: { label?: string; items: NavItem[] }[]
  settings: NavItem
  /** The path of the page that's open. Its link is marked, or the link of the page it sits inside. */
  current: string
  /** With `variant="document"`: the page tree, such as a {@link Tree}, in place of `nav`. */
  tree?: ReactNode
  /** Chooses the project, family or vault. In the drawer below 900px. */
  switcher?: ReactNode
  /** Opens search across the whole app. So does Ctrl K, or ⌘K on Apple devices, where Ctrl K edits text. */
  onSearch?: () => void
  /** What the search covers: "Search the project". @default 'Search' */
  searchLabel?: string
  onHelp?: () => void
  account: AppShellAccount
  /** One `StatusBanner`, under the top bar. */
  banner?: ReactNode
  /**
   * How wide the content gets: `text` 720px for forms, settings and reading; `page` 960px; `wide` 1280px for tables
   * with many columns; `full` for photos, maps and graphs. A page inside a router's layout sets this, and the three
   * below, with {@link usePageFrame}.
   * @default 'page'
   */
  width?: 'text' | 'page' | 'wide' | 'full' | undefined
  /** No padding, for a page that draws to the edges. @default true for `document`, otherwise false */
  flush?: boolean | undefined
  /** The bar for unsaved changes, while there are any. */
  pinned?: SaveBarProps | undefined
  /** A `SidePanel`, while one is open. From 900px it sits beside the content; below that it covers it. */
  panel?: ReactNode
  /** Lets people hide the sidebar, with the menu button. It hides completely, and stays that way in this browser. */
  hideable?: boolean
  /** A router's link, which must pass on every prop it's given. What is inside that opens pages uses it too. */
  renderLink?: LinkComponent
  children: ReactNode
}

const HIDDEN_KEY = 'achery-sidebar-hidden'
const readHidden = () => {
  try { return localStorage.getItem(HIDDEN_KEY) === 'true' } catch { return false }
}

/** The link for the page that's open: its own, else the nearest it sits inside. */
const currentHref = (items: NavItem[], current: string) => {
  const path = current.split(/[?#]/)[0]!.replace(/(.)\/+$/, '$1')
  return items
    .map((item) => item.href)
    .filter((href) => href === path || path.startsWith(href.endsWith('/') ? href : `${href}/`))
    // "/" is every page's parent, so it only matches itself
    .filter((href) => href !== '/' || path === '/')
    .sort((a, b) => b.length - a.length)[0]
}

const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform)

/** Calls `onHeight` with the element's height, and again whenever it changes; with 0 once it has gone. */
const useHeight = (ref: RefObject<HTMLElement | null>, present: boolean, onHeight: (height: number) => void) => {
  useEffect(() => {
    const el = ref.current
    if (!present || !el) return
    const report = () => onHeight(el.offsetHeight)
    report()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(report)
    observer?.observe(el)
    return () => {
      observer?.disconnect()
      onHeight(0)
    }
  }, [ref, present, onHeight])
}

/**
 * The frame for every page of a web app: the top bar, the navigation, a place for a banner, the content column and the
 * bar for unsaved changes. A page gives it content and picks a width, and adds no page padding of its own. Where a
 * router puts the page inside the shell, it picks with {@link usePageFrame}.
 *
 * Below 900px the navigation is a drawer, search is a button, and the switcher and help move into the drawer.
 *
 * @example
 * ```tsx
 * <AppShell
 *   app={{ name: 'Atlas', glyph: 'compass' }}
 *   nav={[{ label: 'World', items: [{ label: 'Locations', glyph: 'map', href: '/locations' }] }]}
 *   settings={{ label: 'Settings', glyph: 'settings', href: '/settings' }}
 *   current={pathname}
 *   renderLink={RouterLink}
 *   onSearch={openSearch}
 *   onHelp={openHelp}
 *   account={{ name: 'Robin Bell', email: 'robin@example.com', onSignOut }}
 * >
 *   <PageHeader title="Locations" />
 * </AppShell>
 * ```
 */
export function AppShell({
  variant = 'sidebar', app, nav, settings, current, tree, switcher, onSearch, searchLabel = 'Search', onHelp, account,
  banner, width: ownWidth = 'page', flush: ownFlush = variant === 'document', pinned: ownPinned, panel: ownPanel,
  hideable = false, renderLink, children,
}: AppShellProps) {
  const { set: setPageFrame, asked } = usePageFrames()
  const width = asked('width')?.value ?? ownWidth
  const flush = asked('flush')?.value ?? ownFlush
  const fromPage = asked('pinned')
  const pinned = fromPage?.value ?? ownPinned
  const fromPanel = asked('panel')
  const panel = fromPanel ? fromPanel.value : ownPanel
  const wide = useMediaQuery(WIDE)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [hidden, setHidden] = useState(readHidden)
  const [apple, setApple] = useState(false)
  const [topHeight, setTopHeight] = useState(0)
  const topRef = useRef<HTMLDivElement>(null)
  const pinnedRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => setApple(isApple()), [])
  // Wider again with the drawer open: it mustn't come back open when the window is narrowed
  useEffect(() => { if (wide) setDrawerOpen(false) }, [wide])
  useHeight(topRef, true, setTopHeight)
  // Toasts sit above the bar. They render into the body, so the height goes on the root element.
  useHeight(pinnedRef, pinned !== undefined, useCallback((height: number) => {
    const root = document.documentElement.style
    if (height) root.setProperty('--achery-toast-inset', `${height}px`)
    else root.removeProperty('--achery-toast-inset')
  }, []))

  const searchRef = useRef(onSearch)
  useEffect(() => { searchRef.current = onSearch })
  const hasSearch = onSearch !== undefined
  useEffect(() => {
    if (!hasSearch) return
    const onKeyDown = (e: KeyboardEvent) => {
      const held = isApple() ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey
      if (e.key.toLowerCase() !== 'k' || !held || e.shiftKey || e.altKey || e.defaultPrevented) return
      e.preventDefault()
      searchRef.current?.()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [hasSearch])

  const all = [...nav.flatMap((group) => group.items), settings]
  const active = currentHref(all, current)
  const itemOf = (item: NavItem): NavItemDef => ({ ...item, id: item.href })
  const groups = nav.map((group) => ({ ...group, items: group.items.map(itemOf) }))
  const inTop = variant === 'top' && wide
  const canHide = hideable && !inTop && wide
  const showsSidebar = !inTop && !(canHide && hidden)

  const toggleHidden = () => {
    const next = !hidden
    setHidden(next)
    try { localStorage.setItem(HIDDEN_KEY, String(next)) } catch {}
  }

  const Link = renderLink ?? 'a'
  const help = onHelp && (
    <Button type="button" variant="ghost" glyph="help" aria-label="Help" onClick={onHelp} />
  )

  const sidebar = (
    <Sidebar
      className={sidebarStyles.inShell}
      aria-label={app.name}
      groups={groups}
      settings={itemOf(settings)}
      {...(active !== undefined && { activeId: active })}
      {...(renderLink && { renderLink })}
      {...(!wide && {
        mobileOpen: drawerOpen,
        onMobileOpenChange: setDrawerOpen,
        mobileTitle: app.name,
        mobileHeader: switcher && <div className={styles.drawerSwitcher}>{switcher}</div>,
        footer: onHelp && (
          <Button type="button" variant="ghost" glyph="help" className={styles.drawerHelp} onClick={() => { setDrawerOpen(false); onHelp() }}>
            Help
          </Button>
        ),
      })}
    >
      {variant === 'document' ? tree : undefined}
    </Sidebar>
  )

  return (
    <LinkProvider value={renderLink}>
      <div className={styles.shell} style={{ '--achery-shell-top': `${topHeight || 56}px` } as CSSProperties}>
        <a
          href="#achery-main"
          className={styles.skip}
          onClick={(e) => {
            // Not through the address, which may be a router's
            e.preventDefault()
            mainRef.current?.focus()
            mainRef.current?.scrollIntoView?.({ block: 'start' })
          }}
        >
          Skip to content
        </a>
        <div ref={topRef} className={styles.top}>
          <AppBar
            className={barStyles.inShell}
            brandName={app.name}
            brandLogo={<Glyph name={app.glyph} size={20} className={styles.appGlyph} aria-hidden="true" />}
            brandHref={app.href ?? nav[0]?.items[0]?.href ?? settings.href}
            {...(renderLink && { renderLink })}
            {...(wide ? canHide && { onMenuClick: toggleHidden, menuOpen: !hidden } : { onMenuClick: () => setDrawerOpen(true), menuOpen: drawerOpen })}
            {...(onSearch && { onSearchOpen: onSearch, searchPlaceholder: searchLabel, searchKbd: apple ? '⌘K' : 'Ctrl K' })}
            leading={
              <>
                {wide && switcher}
                {inTop && (
                  <nav aria-label={app.name} className={styles.topNav}>
                    {all.map((item) => (
                      <Link key={item.href} href={item.href} className={styles.topLink} aria-current={item.href === active ? 'page' : undefined}>
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                )}
              </>
            }
            trailing={
              <>
                {wide && help}
                <Account account={account} />
              </>
            }
          />
          {banner}
        </div>
        <div className={styles.columns}>
          {showsSidebar && (wide ? <div className={styles.side}>{sidebar}</div> : sidebar)}
          <div className={styles.column}>
            <main
              ref={mainRef}
              id="achery-main"
              tabIndex={-1}
              className={[styles.main, flush ? styles.mainFlush : undefined].filter(Boolean).join(' ')}
            >
              <div className={[styles.width[width], inTop ? styles.centred : undefined].filter(Boolean).join(' ')}>
                <PageFrameProvider value={setPageFrame}>{children}</PageFrameProvider>
              </div>
            </main>
            {pinned && (
              <div ref={pinnedRef} className={styles.pinned}>
                {/* A bar of its own for each page, so one page's failed save isn't shown on the next */}
                <SaveBar key={fromPage?.id ?? 'shell'} {...pinned} />
              </div>
            )}
          </div>
          {panel && <div className={styles.panel}>{panel}</div>}
        </div>
      </div>
    </LinkProvider>
  )
}

const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/)
  return [words[0], words.length > 1 ? words.at(-1) : undefined].map((word) => (word ? Array.from(word)[0] : '')).join('').toUpperCase()
}

const Account = ({ account }: { account: AppShellAccount }) => {
  if ('onSignIn' in account) {
    return <Button type="button" variant="outline" onClick={account.onSignIn}>Sign in</Button>
  }
  return (
    <Menu
      title={account.name}
      header={<div className={styles.who}><strong>{account.name}</strong><span>{account.email}</span></div>}
      items={[{ label: 'Sign out', onPress: account.onSignOut }]}
      trigger={
        <button type="button" className={styles.account} aria-label={`Account: ${account.name}`}>
          {initialsOf(account.name)}
        </button>
      }
    />
  )
}
