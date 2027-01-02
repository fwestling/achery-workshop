import { style } from '@vanilla-extract/css'
import { BELOW_DESKTOP, BELOW_WIDE, CRAMPED, PHONE } from '../../theme/breakpoints'
import { fits, rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

/** `AppShell`'s top bar: tighter, with a lighter name and room for 44px buttons on a phone. */
export const inShell = style({})

export const appBar = style({
  display: 'flex',
  alignItems: 'center',
  // Pages place things under it at 56px, so it only grows once text is more than twice as large
  height: fits(56, 28),
  padding: `0 ${vars.space.sp6}`,
  borderBottom: `1px solid ${vars.color.border}`,
  background: vars.color.surface,
  gap: vars.space.sp6,
  flexShrink: 0,
  selectors: {
    [`&${inShell}`]: { gap: vars.space.sp5, '@media': { [PHONE]: { gap: vars.space.sp2, padding: `0 ${vars.space.sp2}` } } },
  },
})

export const menuButton = style({
  selectors: {
    [`${inShell} &&`]: { width: '36px', minHeight: '36px', '@media': { [PHONE]: { width: '44px', minHeight: '44px' } } },
  },
})

export const brand = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  flexShrink: 0,
  '@media': { [CRAMPED]: { flexShrink: 1, minWidth: 0 } },
})

export const brandName = style({
  fontFamily: vars.font.display,
  fontWeight: 900,
  fontSize: rem(18),
  color: vars.color.fg,
  letterSpacing: '-0.01em',
  whiteSpace: 'nowrap',
  '@media': { [CRAMPED]: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' } },
  selectors: { [`${inShell} &`]: { fontWeight: 700 } },
})

export const brandLink = style({
  outline: 'none',
  selectors: {
    // Over the theme's prose-link rule, as the Sidebar's links are
    '[data-achery-root] &&': { color: vars.color.fg, textDecoration: 'none' },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '4px' },
  },
})

/** A button as wide as the field it looks like, up to 420px. Below 900px it's only its glyph, on the right. */
export const searchButton = style({
  flex: '1 1 auto',
  maxWidth: rem(420),
  minWidth: 0,
  height: fits(36, 22),
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  padding: `0 ${vars.space.sp4} 0 10px`,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.bg,
  color: vars.color.fg3,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  textAlign: 'left',
  cursor: 'pointer',
  selectors: {
    '&:hover': { color: vars.color.fg2 },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
  '@media': {
    [BELOW_WIDE]: {
      flex: 'none', order: 1, width: '36px', height: '36px', justifyContent: 'center', padding: 0, border: 'none', background: 'none', color: vars.color.fg,
    },
    [PHONE]: { width: '44px', height: '44px' },
  },
})

// Kept for screen readers when only the glyph shows
export const searchButtonText = style({
  flex: 1,
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  '@media': { [BELOW_WIDE]: { position: 'absolute', width: '1px', height: '1px', clipPath: 'inset(50%)' } },
})

export const searchGap = style({ flex: '1 0 0', '@media': { [PHONE]: { flexBasis: 0 } } })

export const brandDivider = style({
  width: '1px',
  height: '16px',
  background: vars.color.borderMute,
  '@media': {
    [BELOW_DESKTOP]: {
      display: 'none',
    },
  },
})

export const brandSub = style({
  fontFamily: vars.font.body,
  fontSize: rem(12),
  fontWeight: 600,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: vars.color.fg3,
  '@media': {
    [BELOW_DESKTOP]: {
      display: 'none',
    },
  },
})

/** Invisible flex-grow spacer used when `showSearch={false}` to push actions to the trailing edge. */
export const searchSpacer = style({
  flex: 1,
  minWidth: 0,
})

export const searchArea = style({
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.bg,
  padding: `6px ${vars.space.sp5}`,
  minWidth: 0,
  '@media': {
    [BELOW_DESKTOP]: {
      display: 'none',
    },
  },
})

export const searchInput = style({
  flex: 1,
  border: 'none',
  background: 'transparent',
  fontFamily: vars.font.body,
  fontSize: rem(13),
  color: vars.color.fg,
  outline: 'none',
  selectors: {
    '&::placeholder': {
      color: vars.color.fg3,
    },
  },
})

export const searchKbd = style({
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  color: vars.color.fg3,
  border: `1px solid ${vars.color.borderMute}`,
  padding: '1px 5px',
  whiteSpace: 'nowrap',
  selectors: {
    [`${searchButton} &`]: { background: 'none', color: vars.color.fg2, '@media': { [BELOW_WIDE]: { display: 'none' } } },
  },
})

export const actions = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  flexShrink: 0,
  order: 2,
  selectors: { [`${inShell} &`]: { '@media': { [PHONE]: { gap: vars.space.sp2, marginRight: vars.space.sp4 } } } },
})

/** Wraps all action slots except the avatar — hidden on mobile. */
export const actionsInner = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  '@media': {
    [BELOW_DESKTOP]: {
      display: 'none',
    },
  },
})

export const accentPicker = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp2,
})

export const accentSwatch = style({
  width: '16px',
  height: '16px',
  border: `1px solid ${vars.color.borderMute}`,
  borderRadius: vars.radius.none,
  cursor: 'pointer',
  flexShrink: 0,
  selectors: {
    '&[data-active="true"]': {
      outline: `2px solid ${vars.color.fg}`,
      outlineOffset: '1px',
    },
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '2px',
    },
  },
})

export const avatar = style({
  width: '28px',
  height: '28px',
  background: vars.color.fg,
  color: vars.color.bg,
  border: `1px solid ${vars.color.border}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: vars.font.display,
  fontWeight: 900,
  fontSize: '12px',
  flexShrink: 0,
  userSelect: 'none',
})
