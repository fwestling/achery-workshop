import { globalStyle, style } from '@vanilla-extract/css'
import { CRAMPED, PHONE } from '../../theme/breakpoints'
import { fits, rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const root = style({ margin: `${vars.space.sp7} 0 10px`, fontFamily: vars.font.body, fontSize: rem(14), color: vars.color.fg })

export const bar = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space.sp4,
  // The same with rows selected, so the list under it doesn't move
  minHeight: '36px',
  '@media': { [PHONE]: { flexWrap: 'nowrap', minHeight: '44px' }, [CRAMPED]: { flexWrap: 'wrap' } },
})

export const search = style({
  flex: `0 1 ${rem(240)}`,
  minWidth: rem(140),
  height: fits(36, 22),
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  padding: '0 10px',
  border: `1px solid ${vars.color.border}`,
  background: vars.color.surface,
  color: vars.color.fg3,
  cursor: 'text',
  selectors: {
    '&:focus-within': { borderColor: vars.color.accent, boxShadow: `inset 0 0 0 1px ${vars.color.accent}` },
  },
  '@media': { [PHONE]: { flex: 1, minWidth: 0, height: fits(44, 26) }, '(pointer: coarse)': { height: fits(44, 26) }, [CRAMPED]: { flexBasis: '100%' } },
})

export const searchInput = style({
  flex: 1,
  minWidth: 0,
  // Fills the field, which is what shows the focus
  height: '100%',
  padding: 0,
  border: 'none',
  outline: 'none',
  background: 'none',
  fontFamily: vars.font.body,
  fontSize: rem(14),
  color: vars.color.fg,
  selectors: {
    '&::placeholder': { color: vars.color.fg3, opacity: 1 },
    // Inside a field with its own edge
    '[data-achery-root] &': { '@media': { '(pointer: coarse)': { minHeight: 0 } } },
  },
  '@media': { [PHONE]: { fontSize: rem(16) }, '(pointer: coarse)': { fontSize: rem(16) } },
})

export const filter = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp3,
  flexShrink: 0,
  height: fits(36, 22),
  padding: `0 ${vars.space.sp4} 0 ${vars.space.sp5}`,
  border: `1px solid ${vars.color.border2}`,
  background: vars.color.surface,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  fontWeight: 500,
  lineHeight: 1,
  color: vars.color.fg2,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  outline: 'none',
  selectors: {
    '&:hover': { borderColor: vars.color.border },
    '&[data-state="open"]': { borderColor: vars.color.border, background: vars.color.surface2 },
    '&[data-on]': { borderColor: vars.color.border, background: vars.color.surface2, boxShadow: `inset 0 -2px 0 0 ${vars.color.accent}` },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
  '@media': { [PHONE]: { height: fits(44, 26), padding: `0 ${vars.space.sp5}`, fontSize: rem(16) } },
})

export const chosen = style({ fontWeight: 600, color: vars.color.fg })

export const view = style({ marginLeft: 'auto' })
globalStyle(`${view} > button`, { width: '36px', minHeight: '34px', padding: 0 })

export const mark = style({ display: 'inline-flex', marginLeft: 'auto', paddingLeft: vars.space.sp5, boxSizing: 'content-box' })

export const count = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: `0 ${vars.space.sp5}`,
  minHeight: '22px',
  margin: '10px 0 0',
  color: vars.color.fg2,
  outline: 'none',
  fontSize: rem(14),
})

// 44px to touch, without making the line taller when it appears
export const clear = style({ '@media': { '(pointer: coarse)': { margin: '-11px 0' } } })

export const selected = style({ marginRight: vars.space.sp4, fontWeight: 600 })
export const action = style({ selectors: { '&&': { padding: `0 ${vars.space.sp5}` } } })
export const actionDanger = style({ selectors: { '&&': { color: vars.color.danger } } })
export const clearSelection = style({ marginLeft: vars.space.sp4 })

// A typed filter's fields, under its button
export const panel = style({
  width: rem(300),
  maxWidth: 'calc(100vw - 16px)',
  maxHeight: 'var(--radix-popover-content-available-height)',
  overflowY: 'auto',
  padding: vars.space.sp5,
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  boxShadow: vars.shadow.stamp,
  outline: 'none',
  // As a menu's
  zIndex: 210,
})
export const morePanel = style({ display: 'grid', gap: vars.space.sp6, width: rem(340) })

/** The two ends of a range. */
export const ends = style({ display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'start', gap: vars.space.sp5 })
globalStyle(`${ends} > *`, { minWidth: 0 })
export const clearOne = style({ marginTop: vars.space.sp5 })

export const sheet = style({ display: 'grid', gap: vars.space.sp7, padding: `${vars.space.sp6} ${vars.space.sp6} ${vars.space.sp7}` })
export const chipsLabel = style({ marginBottom: vars.space.sp4, fontSize: rem(14), fontWeight: 600 })
export const chips = style({ display: 'flex', flexWrap: 'wrap', gap: vars.space.sp4 })
export const chip = style({
  height: fits(44, 26),
  padding: '0 14px',
  border: `1px solid ${vars.color.border2}`,
  background: 'none',
  fontFamily: vars.font.body,
  fontSize: rem(14),
  fontWeight: 500,
  color: vars.color.fg,
  cursor: 'pointer',
  selectors: {
    '&[aria-pressed="true"]': { background: vars.color.fg, borderColor: vars.color.fg, color: vars.color.bg },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
    [`${morePanel} &`]: { height: fits(34, 22), padding: '0 10px' },
  },
})
export const done = style({ selectors: { '&&': { boxShadow: 'none' } } })
