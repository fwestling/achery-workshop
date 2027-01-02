import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'
import { eyebrowLabel } from '../../theme/typeStyles'

export const content = style({
  minWidth: `min(${rem(224)}, calc(100vw - 16px))`,
  maxWidth: `min(${rem(320)}, calc(100vw - 16px))`,
  maxHeight: 'var(--radix-dropdown-menu-content-available-height)',
  overflowY: 'auto',
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.none,
  boxShadow: vars.shadow.stamp,
  padding: `${vars.space.sp2} 0`,
  // Above a dialog (101) and the Sidebar's drawer (200), either of which can hold the button that opens it
  zIndex: 210,
  animationDuration: vars.duration.fast,
})

export const item = style({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  fontFamily: vars.font.body,
  fontSize: rem(14),
  fontWeight: 500,
  lineHeight: 1.2,
  minHeight: '34px',
  padding: `${vars.space.sp2} ${vars.space.sp5}`,
  color: vars.color.fg,
  textDecoration: 'none',
  cursor: 'pointer',
  outline: 'none',
  userSelect: 'none',
  selectors: {
    '&[data-highlighted]': {
      background: vars.color.fg,
      color: vars.color.bg,
    },
    '&[data-off]': { cursor: 'not-allowed', color: vars.color.fg3 },
    '&[data-off][data-highlighted]': { background: vars.color.surface2, color: vars.color.fg3 },
    '&[data-disabled]': { pointerEvents: 'none' },
  },
})

// Marked by its own colour at rest; under the pointer it fills like any other item
export const itemDanger = style({
  color: vars.color.danger,
})

export const itemText = style({ flex: 1, minWidth: 0 })

export const reason = style({
  display: 'block',
  marginTop: vars.space.sp1,
  fontSize: rem(13),
  fontWeight: 400,
  color: vars.color.fg2,
})

export const shortcut = style({
  marginLeft: 'auto',
  paddingLeft: vars.space.sp6,
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  fontWeight: 400,
  color: vars.color.fg3,
  selectors: { '[data-highlighted] > &': { color: 'inherit' } },
})

export const header = style({
  padding: `${vars.space.sp4} ${vars.space.sp5}`,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  color: vars.color.fg,
})

export const groupLabel = style({
  ...eyebrowLabel,
  lineHeight: 1,
  color: vars.color.fg2,
  padding: `10px ${vars.space.sp5} ${vars.space.sp3}`,
})

export const separator = style({
  height: '1px',
  background: vars.color.borderMute,
  margin: `${vars.space.sp2} 0`,
})

export const itemGlyph = style({
  flexShrink: 0,
  color: vars.color.fg2,
  selectors: {
    '[data-highlighted] > &': { color: 'inherit' },
    [`${itemDanger} > &`]: { color: 'inherit' },
    '[data-off] > &': { color: 'inherit' },
  },
})

// ─── As a sheet ───────────────────────────────────────────────────────────────

export const sheetBlock = style({
  padding: `${vars.space.sp2} 0`,
  selectors: { '& + &': { borderTop: `1px solid ${vars.color.borderMute}` } },
})

export const sheetHeader = style({
  padding: `${vars.space.sp5} ${vars.space.sp6}`,
  borderBottom: `1px solid ${vars.color.borderMute}`,
})

export const sheetLabel = style({
  ...eyebrowLabel,
  color: vars.color.fg2,
  padding: `${vars.space.sp5} ${vars.space.sp6} ${vars.space.sp2}`,
})

export const sheetRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp5,
  boxSizing: 'border-box',
  width: '100%',
  minHeight: '56px',
  padding: `${vars.space.sp4} ${vars.space.sp6}`,
  border: 'none',
  background: 'none',
  textAlign: 'left',
  textDecoration: 'none',
  fontFamily: vars.font.body,
  fontSize: rem(16),
  fontWeight: 500,
  lineHeight: 1.3,
  color: vars.color.fg,
  cursor: 'pointer',
  selectors: {
    [`&${itemDanger}`]: { color: vars.color.danger },
    '&[data-off]': { color: vars.color.fg3, cursor: 'not-allowed' },
    '&:active:not([data-off])': { background: vars.color.surface2 },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '-2px' },
  },
})
