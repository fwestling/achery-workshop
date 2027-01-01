import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import type { RecipeVariants } from '@vanilla-extract/recipes'
import { Glyph } from '../../glyphs/Glyph'
import type { GlyphName } from '../../types/components'
import * as styles from './Button.css'

type ButtonVariants = NonNullable<RecipeVariants<typeof styles.button>>

/** Visual options shared by every element styled as a button. */
export interface ButtonStyleOptions {
  /**
   * Visual style of the button.
   * - `primary` — high-emphasis, filled in foreground ink with stamp shadow
   * - `secondary` — the default: filled, `surface2` with a `border2` edge
   * - `outline` — transparent with an edge (`border2`, or the accent under the chrome and surface dials)
   * - `accent` — accent-colour fill with `accentFg` text; use for the single primary CTA per view
   * - `ghost` — icon and toolbar buttons only (give it an `aria-label`): transparent at rest, filled and
   *   edged on hover and focus
   * - `danger` — destructive actions: `dangerFill` with `onDanger` text and a `border` edge
   * @default 'secondary'
   */
  variant?: ButtonVariants['variant']
  /**
   * Size of the button.
   * - `sm` — 28px tall; use in toolbars, table rows
   * - `md` — 36px tall (default)
   * - `lg` — 44px tall with a 14px label; use for primary CTAs
   *
   * Labels are 13px, sentence case. Every size is 44px tall on coarse pointers.
   * @default 'md'
   */
  size?: ButtonVariants['size']
}

/**
 * Class names for an element styled as a {@link Button}. Use it for elements the Button can't render
 * itself, such as a router's `<Link>`. Glyphs, `kbd` and `loading` are not applied.
 *
 * @example
 * ```tsx
 * <Link to="/lists" className={buttonClassName({ variant: 'accent' })}>My lists</Link>
 * ```
 */
export const buttonClassName = ({ variant = 'secondary', size = 'md' }: ButtonStyleOptions = {}): string =>
  styles.button({ variant, size })

const iconOnlyClassName = ({ variant = 'secondary', size = 'md' }: ButtonStyleOptions): string =>
  styles.button({ variant, size, iconOnly: true })

interface ButtonContentProps extends ButtonStyleOptions {
  /** Name of a {@link Glyph} to render alongside the label. */
  glyph?: GlyphName
  /**
   * Which side the glyph appears on.
   * @default 'start'
   */
  glyphPosition?: 'start' | 'end'
  /**
   * Keyboard shortcut hint rendered as a subtle badge at the button's trailing edge.
   * Display only — does not wire up any keyboard listener.
   * @example kbd="⌘K"
   */
  kbd?: string
  /**
   * When true, replaces the button content with a spinning `spinner` glyph and an optional
   * `loadingLabel`, and sets `disabled` to prevent double-submission. The button keeps
   * its current dimensions so the layout does not shift.
   */
  loading?: boolean
  /**
   * Label shown alongside the spinner when `loading` is true.
   * @default 'Loading…'
   */
  loadingLabel?: string
  children?: ReactNode
  className?: string
}

/** Props for the {@link Button} component rendering a `<button>`. */
export interface ButtonProps extends ButtonContentProps, ButtonHTMLAttributes<HTMLButtonElement> {
  href?: undefined
}

/** Props for the {@link Button} component rendering a link (`<a>`): pass `href`. */
export interface ButtonLinkProps extends ButtonContentProps, AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
}

/**
 * The primary interactive element. Supports six variants, three sizes, optional
 * glyphs, and keyboard shortcut hints. Pass `href` to render a link that looks like a button.
 *
 * @example
 * ```tsx
 * <Button variant="accent" glyph="plus">New entry</Button>
 * <Button variant="ghost" size="sm" glyph="cross" aria-label="Close" />
 * <Button variant="primary" kbd="⌘S">Save</Button>
 * <Button variant="accent" size="lg" href="/signup">Start a list</Button>
 * ```
 */
export function Button({
  variant = 'secondary',
  size = 'md',
  glyph,
  glyphPosition = 'start',
  kbd,
  loading = false,
  loadingLabel = 'Loading…',
  children,
  className,
  ...elementProps
}: ButtonProps | ButtonLinkProps) {
  const glyphSize = size === 'sm' ? 14 : 16
  const iconOnly = !!glyph && (children === undefined || children === null || children === false) && !loading && !kbd
  const classes = [iconOnly ? iconOnlyClassName({ variant, size }) : buttonClassName({ variant, size }), className]
    .filter(Boolean)
    .join(' ')

  const content = loading ? (
    <>
      <span className={styles.spinner} aria-hidden="true">
        <Glyph name="spinner" size={glyphSize} />
      </span>
      {loadingLabel}
    </>
  ) : (
    <>
      {glyph && glyphPosition === 'start' && <Glyph name={glyph} size={glyphSize} aria-hidden="true" />}
      {children}
      {glyph && glyphPosition === 'end' && <Glyph name={glyph} size={glyphSize} aria-hidden="true" />}
      {kbd && <span className={styles.kbdHint}>{kbd}</span>}
    </>
  )

  if (isLinkProps(elementProps)) {
    // Links can't be disabled; while loading, the styles' aria-disabled rule blocks pointer events
    return (
      <a
        {...elementProps}
        className={classes}
        aria-busy={loading || elementProps['aria-busy']}
        aria-disabled={loading || elementProps['aria-disabled'] || undefined}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      {...elementProps}
      className={classes}
      disabled={loading || elementProps.disabled}
      aria-busy={loading || elementProps['aria-busy']}
    >
      {content}
    </button>
  )
}

type ElementProps =
  | Omit<ButtonProps, keyof ButtonContentProps>
  | Omit<ButtonLinkProps, keyof ButtonContentProps>

const isLinkProps = (props: ElementProps): props is Omit<ButtonLinkProps, keyof ButtonContentProps> =>
  props.href !== undefined
