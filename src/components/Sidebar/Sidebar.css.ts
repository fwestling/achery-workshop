import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { BELOW_DESKTOP } from '../../theme/breakpoints'
import { vars } from '../../theme/vars.css'

/** `AppShell`'s sidebar: larger links, 216px wide, and a 300px drawer. Its sizes are set where each part is. */
export const inShell = style({})

export const sidebar = style({
  display: 'flex',
  flexDirection: 'column',
  width: rem(220),
  borderRight: `1px solid ${vars.color.border}`,
  background: vars.color.bg2,
  padding: `${vars.space.sp6} 0 0`,
  height: '100%',
  overflow: 'auto',
  transition: `width ${vars.duration.base} ${vars.ease.out}`,
  selectors: {
    '&[data-collapsed="true"]': {
      width: '52px',
    },
    [`&${inShell}`]: { width: rem(216), padding: `${vars.space.sp5} ${vars.space.sp4}` },
  },
})

export const sidebarMobile = style({
  position: 'fixed',
  top: 0,
  left: `-${rem(220)}`,
  height: '100%',
  width: rem(220),
  maxWidth: '100vw',
  zIndex: 200,
  transition: `left ${vars.duration.base} ${vars.ease.out}`,
  selectors: {
    '&[data-mobile-open="true"]': {
      left: '0',
    },
    [`&${inShell}`]: { left: 0, width: rem(300), maxWidth: 'calc(100vw - 44px)', transform: 'translateX(-100%)', transition: `transform ${vars.duration.base} ${vars.ease.out}` },
    [`&${inShell}[data-mobile-open="true"]`]: { transform: 'none' },
  },
})

export const mobileHead = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexShrink: 0,
  minHeight: '44px',
  marginBottom: vars.space.sp2,
  paddingLeft: '10px',
})

export const mobileTitle = style({
  minWidth: 0,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(18),
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const backdrop = style({
  position: 'fixed',
  inset: 0,
  background: 'rgba(20,19,15,0.45)',
  zIndex: 199,
  animation: 'none',
  selectors: { [`&:has(+ ${inShell})`]: { background: 'rgba(20,19,15,0.6)' } },
})

export const collapseToggle = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: `0 0 ${vars.space.sp4}`,
  color: vars.color.fg3,
  width: '100%',
  transition: `color ${vars.duration.fast} ${vars.ease.out}`,
  selectors: {
    '&:hover': { color: vars.color.fg },
  },
})

export const group = style({
  padding: `0 ${vars.space.sp5} ${vars.space.sp6}`,
  borderBottom: `1px dashed ${vars.color.borderMute}`,
  marginBottom: vars.space.sp5,
  selectors: {
    '&:last-child': {
      borderBottom: 'none',
      marginBottom: 0,
    },
    [`${inShell} &`]: { padding: 0, margin: 0, borderBottom: 'none' },
  },
})

export const groupLabel = style({
  display: 'block',
  fontFamily: vars.font.body,
  fontSize: rem(12),
  fontWeight: 600,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: vars.color.fg3,
  marginBottom: vars.space.sp4,
  selectors: {
    [`${inShell} &`]: { margin: 0, padding: '14px 10px 8px', lineHeight: 1, color: vars.color.fg2 },
  },
})

export const navItem = style({
  display: 'grid',
  gridTemplateColumns: '14px 1fr auto',
  alignItems: 'center',
  gap: vars.space.sp3,
  padding: `5px ${vars.space.sp4}`,
  width: '100%',
  background: 'transparent',
  border: 'none',
  borderRadius: vars.radius.none,
  textAlign: 'left',
  fontFamily: vars.font.body,
  fontSize: rem(13),
  color: vars.color.fg,
  cursor: 'pointer',
  transition: `background ${vars.duration.fast} ${vars.ease.out}`,
  outline: 'none',
  textDecoration: 'none',
  selectors: {
    // Link items must beat the theme's prose-link rule, `[data-achery-root] a:not(.<buttonMarker>)` at
    // (0,2,1). The class is doubled (`&&`) to reach (0,3,0); `[data-achery-root] &` alone is (0,2,0) and lost.
    '[data-achery-root] &&': {
      textDecoration: 'none',
      color: vars.color.fg,
    },
    '&:hover': {
      background: vars.color.bg,
    },
    '[data-achery-root] &&:hover': {
      color: vars.color.fg,
      textDecoration: 'none',
    },
    '&[data-active="true"]': {
      background: vars.color.fg,
      color: vars.color.bg,
    },
    '[data-achery-root] &&[data-active="true"]': {
      color: vars.color.bg,
      textDecoration: 'none',
    },
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '-2px',
    },
    '[data-collapsed="true"] &': {
      gridTemplateColumns: '14px',
      justifyContent: 'center',
      padding: `8px 0`,
    },
    [`${inShell} &`]: { gridTemplateColumns: '18px 1fr auto', gap: '10px', minHeight: '34px', padding: '0 10px', fontSize: rem(14), fontWeight: 500 },
    [`${inShell} &:not([data-active="true"]):hover`]: { background: vars.color.surface2 },
    // The drawer's, whatever the pointer: below 900px links are 44px tall
    [`${inShell}${sidebarMobile} &`]: { minHeight: '44px', fontSize: rem(16) },
  },
})

export const navGlyph = style({
  selectors: {
    [`${inShell} &`]: { width: '18px', height: '18px', color: vars.color.fg2 },
    [`${inShell} [data-active="true"] > &`]: { color: 'inherit' },
  },
})

/** Settings, held at the foot. */
export const settings = style({
  borderTop: `1px solid ${vars.color.borderMute}`,
  padding: `${vars.space.sp4} ${vars.space.sp5}`,
  selectors: { [`${inShell} &`]: { marginTop: vars.space.sp4, padding: `${vars.space.sp4} 0 0` } },
})

export const navItemCount = style({
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  opacity: 0.65,
  color: 'inherit',
})

export const footer = style({
  padding: vars.space.sp5,
  borderTop: `1px solid ${vars.color.borderMute}`,
})

/** Wraps the mobile search field and footer so they sit together at the bottom. */
export const bottomSlot = style({
  marginTop: 'auto',
})

/**
 * Search field rendered in the Sidebar on mobile, mirroring the AppBar search
 * that is CSS-hidden below 768px. Hidden on desktop.
 */
export const mobileSearch = style({
  display: 'none',
  '@media': {
    [BELOW_DESKTOP]: {
      display: 'flex',
      alignItems: 'center',
      gap: vars.space.sp4,
      padding: `6px ${vars.space.sp5}`,
      margin: `${vars.space.sp4} ${vars.space.sp5}`,
      border: `1px solid ${vars.color.border}`,
      background: vars.color.bg,
    },
  },
})

export const mobileSearchInput = style({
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

export const countAccent = style({
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  background: vars.color.accent,
  color: vars.color.accentFg,
  padding: '1px 5px',
  borderRadius: vars.radius.none,
})
