import { style, styleVariants } from '@vanilla-extract/css'
import { BELOW_WIDE, PHONE, WIDE } from '../../theme/breakpoints'
import { hitArea } from '../../theme/hitArea'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

// The window scrolls, and the top bar, sidebar, side panel and pinned bar stick to its edges. A shell shown inside
// something else, as on the docs site, sets --achery-shell-height to that thing's height.
const height = 'var(--achery-shell-height, 100vh)'
const shellTop = 'var(--achery-shell-top, 56px)'
const belowTop = `calc(${height} - ${shellTop})`

export const shell = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  minHeight: height,
  background: vars.color.bg,
  color: vars.color.fg,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  vars: { '--achery-page-padding': vars.space.sp9 },
  '@media': {
    [BELOW_WIDE]: { vars: { '--achery-page-padding': vars.space.sp8 } },
    [PHONE]: { fontSize: rem(16), vars: { '--achery-page-padding': vars.space.sp6 } },
  },
})

export const skip = style({
  position: 'absolute',
  top: vars.space.sp4,
  left: vars.space.sp4,
  zIndex: 250,
  padding: `10px ${vars.space.sp6}`,
  background: vars.color.fg,
  fontSize: rem(14),
  fontWeight: 600,
  transform: 'translateY(-200%)',
  selectors: {
    '[data-achery-root] &&': { color: vars.color.bg, textDecoration: 'none' },
    '&:focus': { transform: 'none', outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
})

/** The top bar, and the banner under it. */
export const top = style({ position: 'sticky', top: 0, zIndex: 30 })

export const appGlyph = style({ color: vars.color.accent })

export const topNav = style({
  display: 'flex',
  alignSelf: 'stretch',
  gap: vars.space.sp2,
  minWidth: 0,
  overflowX: 'auto',
})

export const topLink = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  padding: '0 10px',
  fontSize: rem(14),
  fontWeight: 500,
  whiteSpace: 'nowrap',
  outline: 'none',
  selectors: {
    '[data-achery-root] &&': { color: vars.color.fg2, textDecoration: 'none' },
    '[data-achery-root] &&:hover, [data-achery-root] &&[aria-current]': { color: vars.color.fg },
    '&[aria-current]': { fontWeight: 600, boxShadow: `inset 0 -3px 0 ${vars.color.accent}` },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '-2px' },
  },
})

export const account = style({
  ...hitArea(32, 32),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '32px',
  height: '32px',
  padding: 0,
  borderRadius: vars.radius.pill,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.surface2,
  color: vars.color.fg,
  fontFamily: vars.font.body,
  fontSize: '12px',
  fontWeight: 600,
  lineHeight: 1,
  cursor: 'pointer',
  outline: 'none',
  selectors: {
    ...hitArea(32, 32).selectors,
    '&[data-state="open"]': { background: vars.color.fg, color: vars.color.bg },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
})

export const who = style({ display: 'grid', gap: vars.space.sp1, overflowWrap: 'anywhere' })

export const drawerSwitcher = style({ padding: `${vars.space.sp2} 10px ${vars.space.sp4}` })

export const drawerHelp = style({
  selectors: { '&&': { width: '100%', justifyContent: 'flex-start', minHeight: '44px', padding: '0 10px', fontSize: rem(16), fontWeight: 500 } },
})

export const columns = style({ flex: 1, display: 'flex', alignItems: 'stretch', minWidth: 0 })

// Its own scrolling, under the top bar
export const side = style({
  position: 'sticky',
  top: shellTop,
  flexShrink: 0,
  height: belowTop,
})

export const column = style({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' })

export const main = style({
  flex: 1,
  minWidth: 0,
  padding: '28px var(--achery-page-padding)',
  outline: 'none',
  scrollMarginTop: shellTop,
  '@media': { [PHONE]: { paddingTop: vars.space.sp7, paddingBottom: vars.space.sp7 } },
})

export const mainFlush = style({ padding: 0, '@media': { [PHONE]: { padding: 0 } } })

export const width = styleVariants({
  text: { maxWidth: rem(720) },
  page: { maxWidth: rem(960) },
  wide: { maxWidth: rem(1280) },
  full: {},
})

export const centred = style({ marginInline: 'auto' })

// In the flow, so it never covers the end of the page
export const pinned = style({ position: 'sticky', bottom: 0, zIndex: 20 })

// Only from 900px: a narrower panel is fixed over everything, which it couldn't be inside a sticky box
export const panel = style({
  display: 'flex',
  '@media': { [WIDE]: { position: 'sticky', top: shellTop, flexShrink: 0, height: belowTop } },
})
