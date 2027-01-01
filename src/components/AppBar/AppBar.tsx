import { useEffect, type ReactNode } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { Button } from '../Button/Button'
import { Avatar } from '../Avatar/Avatar'
import { accentColors, pickableAccents } from '../../tokens/accents'
import type { AccentColor } from '../../types/theme'
import { useAppBarSearch } from '../../context/AppBarSearchContext'
import { useLinkComponent, type LinkComponent } from '../../internal/link'
import * as styles from './AppBar.css'

/** Props for the {@link AppBar} component. */
export interface AppBarProps {
  /**
   * Primary brand name shown beside the hex mark.
   * @default 'Achery'
   */
  brandName?: string
  /** Secondary brand descriptor shown after a divider — e.g. a workspace or project name. */
  brandSub?: string
  /**
   * Custom brand mark rendered in place of the default hex glyph — e.g. a
   * product logo. Keep it roughly 20×20 to match the default. When omitted, the
   * built-in hex mark is shown.
   */
  brandLogo?: ReactNode
  /** Makes the brand a link to the app's first page. */
  brandHref?: string
  /** A router's link for the brand, as the `Sidebar`'s `renderLink`. */
  renderLink?: LinkComponent
  /** What comes straight after the brand, at every width: a project switcher, or navigation. */
  leading?: ReactNode
  /** What comes last, at every width: help and the account. The `actions` are hidden on narrow screens; this isn't. */
  trailing?: ReactNode
  /**
   * The app has its own search, such as a command palette. The field becomes a button that opens it, which narrow
   * screens show as a glyph. `onSearch` and `onSearchFocus` are then not used.
   */
  onSearchOpen?: () => void
  /**
   * Show the central search field.
   * @default true, and with `trailing` only when there is an `onSearchOpen`
   */
  showSearch?: boolean
  /** Placeholder text for the search field. @default 'Search…' */
  searchPlaceholder?: string
  /** Keyboard shortcut hint displayed inside the search field (display only). */
  searchKbd?: string
  /**
   * Arbitrary content inserted after the built-in controls (theme toggle, accent
   * picker, new button) and before the avatar. Use for custom action buttons.
   *
   * **Mobile note:** the `actions` slot (along with search and `brandSub`) is
   * hidden via CSS below 768 px. If an action must remain reachable on mobile,
   * also pass it as `footer` to the accompanying `<Sidebar>` so it appears in
   * the mobile overlay. See {@link SidebarProps.footer} for a usage example.
   */
  actions?: ReactNode
  /** Currently active accent colour — drives the accent picker selection indicator. */
  accent?: AccentColor
  /**
   * Called when the user selects a new accent colour via the built-in picker.
   * When omitted, the accent picker is hidden.
   */
  onAccentChange?: (accent: AccentColor) => void
  /**
   * Called when the theme toggle button is clicked.
   * When omitted, the theme toggle is hidden.
   */
  onToggleTheme?: () => void
  /** Pass `true` when the dark theme is active to show the correct toggle icon. */
  isDark?: boolean
  /**
   * When provided, renders a hamburger menu button at the leading edge of the bar.
   * Use to toggle the mobile sidebar overlay.
   */
  onMenuClick?: () => void
  /** Whether what the menu button opens is open, for screen readers. */
  menuOpen?: boolean
  /** Called when the user presses Enter in the search field. */
  onSearch?: (query: string) => void
  /** Called when the search input gains focus. */
  onSearchFocus?: () => void
  /** Up to two initials rendered in the avatar circle at the trailing edge. */
  avatarInitials?: string
  /**
   * Called when the "New" button is clicked.
   * When omitted, the new button is hidden.
   */
  onNewClick?: () => void
  className?: string
}

/**
 * Top-of-page application bar. Contains brand identity, search, theme and
 * accent controls, and a slot for custom actions.
 *
 * Each built-in slot is opt-in — only provide the callback/prop to show it:
 * - `onAccentChange` → renders accent colour picker swatches
 * - `onToggleTheme` → renders sun/moon theme toggle button
 * - `onNewClick` → renders accent "New" button
 * - `avatarInitials` → renders user avatar circle
 *
 * @example
 * ```tsx
 * const { theme, toggleTheme, accent, setAccent } = useTheme()
 *
 * <AppBar
 *   brandName="Achery"
 *   brandSub="Field Guide"
 *   brandLogo={<img src="/logo.svg" width={20} height={20} alt="" />}
 *   isDark={theme === 'dark'}
 *   onToggleTheme={toggleTheme}
 *   accent={accent}
 *   onAccentChange={setAccent}
 *   onNewClick={() => setModalOpen(true)}
 *   avatarInitials="FW"
 * />
 * ```
 */
export function AppBar({
  brandName = 'Achery',
  brandSub,
  brandLogo,
  brandHref,
  renderLink,
  leading,
  trailing,
  onSearchOpen,
  showSearch = onSearchOpen !== undefined || trailing === undefined,
  searchPlaceholder = 'Search…',
  searchKbd,
  actions,
  accent = 'terracotta',
  onAccentChange,
  onToggleTheme,
  isDark,
  avatarInitials,
  onNewClick,
  onMenuClick,
  menuOpen,
  onSearch,
  onSearchFocus,
  className,
}: AppBarProps) {
  const searchCtx = useAppBarSearch()
  const BrandLink = useLinkComponent(renderLink)
  const publishSearch = showSearch && !onSearchOpen

  // Publish search config into context so Sidebar can render it in mobile overlay
  useEffect(() => {
    if (!searchCtx || !publishSearch) return
    searchCtx.setSearchConfig({
      placeholder: searchPlaceholder,
      ...(searchKbd !== undefined && { kbd: searchKbd }),
      ...(onSearch !== undefined && { onSearch }),
      ...(onSearchFocus !== undefined && { onSearchFocus }),
    })
    return () => searchCtx.setSearchConfig(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publishSearch, searchPlaceholder, searchKbd, onSearch, onSearchFocus])

  const brand = (
    <>
      {brandLogo ?? <Glyph name="hex" size={20} aria-hidden="true" />}
      <span className={styles.brandName}>{brandName}</span>
      {brandSub && (
        <>
          <span className={styles.brandDivider} />
          <span className={styles.brandSub}>{brandSub}</span>
        </>
      )}
    </>
  )

  return (
    <header className={[styles.appBar, className].filter(Boolean).join(' ')}>
      {onMenuClick && (
        <Button
          variant="ghost"
          size="sm"
          glyph="menu"
          className={styles.menuButton}
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
        />
      )}
      {brandHref !== undefined ? (
        <BrandLink href={brandHref} className={`${styles.brand} ${styles.brandLink}`}>{brand}</BrandLink>
      ) : (
        <div className={styles.brand}>{brand}</div>
      )}
      {leading}

      {onSearchOpen && showSearch ? (
        <>
          <button type="button" className={styles.searchButton} onClick={onSearchOpen} aria-keyshortcuts="Control+K Meta+K">
            <Glyph name="search" size={16} aria-hidden="true" />
            <span className={styles.searchButtonText}>{searchPlaceholder}</span>
            {searchKbd && <kbd className={styles.searchKbd} aria-hidden="true">{searchKbd}</kbd>}
          </button>
          <div className={styles.searchGap} />
        </>
      ) : (
        <div className={showSearch ? styles.searchArea : styles.searchSpacer}>
          {showSearch && (
            <>
              <Glyph name="compass" size={12} aria-hidden="true" />
              <input
                type="search"
                placeholder={searchPlaceholder}
                className={styles.searchInput}
                aria-label="Search"
                onFocus={() => onSearchFocus?.()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSearch?.((e.target as HTMLInputElement).value)
                }}
              />
              {searchKbd && <span className={styles.searchKbd}>{searchKbd}</span>}
            </>
          )}
        </div>
      )}

      <div className={styles.actions}>
        <div className={styles.actionsInner}>
          {onAccentChange && (
            <div className={styles.accentPicker} role="group" aria-label="Brand colour">
              {pickableAccents.map(name => (
                <button
                  key={name}
                  className={styles.accentSwatch}
                  data-active={name === accent}
                  onClick={() => onAccentChange(name)}
                  aria-label={name}
                  aria-pressed={name === accent}
                  style={{ background: accentColors[name].main }}
                />
              ))}
            </div>
          )}

          {onToggleTheme && (
            <Button
              variant="ghost"
              size="sm"
              glyph={isDark ? 'sun' : 'moon'}
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            />
          )}

          {onNewClick && (
            <Button variant="accent" size="sm" glyph="plus" onClick={onNewClick}>
              New
            </Button>
          )}

          {actions}
        </div>

        {avatarInitials && (
          <Avatar initials={avatarInitials} size="sm" tone="neutral" />
        )}
        {trailing}
      </div>
    </header>
  )
}
