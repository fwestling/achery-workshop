import { style } from '@vanilla-extract/css'
import { fits, rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const trigger = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  height: fits(36, 22),
  padding: '0 10px',
  border: `1px solid ${vars.color.border2}`,
  background: vars.color.surface,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  fontWeight: 500,
  color: vars.color.fg,
  cursor: 'pointer',
  outline: 'none',
  selectors: {
    '&:hover': { borderColor: vars.color.border },
    '&[data-state="open"]': { background: vars.color.surface2, borderColor: vars.color.border },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
})

export const square = style({ width: '18px', height: '18px', border: `1px solid ${vars.color.border}` })

export const popover = style({
  zIndex: 210,
  width: rem(348),
  maxWidth: 'calc(100vw - 16px)',
  padding: vars.space.sp5,
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  boxShadow: vars.shadow.stamp,
  fontFamily: vars.font.body,
  color: vars.color.fg,
  outline: 'none',
})

export const note = style({ margin: `0 ${vars.space.sp2} ${vars.space.sp4}`, fontSize: rem(13), color: vars.color.fg2 })

export const options = style({ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', rowGap: vars.space.sp2 })

export const option = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: vars.space.sp2,
  padding: `${vars.space.sp3} 0`,
  border: 'none',
  background: 'none',
  fontFamily: vars.font.body,
  fontSize: rem(13),
  fontWeight: 500,
  color: vars.color.fg,
  cursor: 'pointer',
  outline: 'none',
  selectors: {
    '&:hover': { background: vars.color.bg2 },
    '&[aria-checked="true"]': { fontWeight: 600 },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '-2px' },
  },
})

export const swatch = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '40px',
  height: '40px',
  border: `1px solid ${vars.color.border}`,
  selectors: {
    [`${option}[aria-checked="true"] > &`]: { outline: `2px solid ${vars.color.fg}`, outlineOffset: '2px' },
  },
})
