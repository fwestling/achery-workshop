import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const card = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'flex-start',
  gap: vars.space.sp5,
  minWidth: 0,
  padding: `${vars.space.sp5} 14px`,
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  boxShadow: vars.shadow.stamp,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  color: vars.color.fg2,
  transition: `box-shadow ${vars.duration.fast} ${vars.ease.out}`,
  selectors: { '&:hover': { boxShadow: vars.shadow.stampLg } },
})

export const image = style({
  flexShrink: 0,
  width: '64px',
  height: '64px',
  objectFit: 'cover',
  border: `1px solid ${vars.color.borderMute}`,
  background: vars.color.bgSunken,
})

export const body = style({ flex: 1, minWidth: 0 })

export const title = style({
  margin: 0,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(18),
  lineHeight: 1.2,
  overflowWrap: 'anywhere',
})

export const link = style({
  outline: 'none',
  selectors: {
    '[data-achery-root] &&': { color: vars.color.fg, textDecoration: 'none' },
    // The link's target is the card
    '&::after': { content: '""', position: 'absolute', inset: 0 },
    [`[data-achery-root] ${card}:hover &&`]: { textDecoration: 'underline', textDecorationThickness: '1px', textDecorationColor: vars.color.accent, textUnderlineOffset: '3px' },
    '&:focus-visible::after': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
})

export const detail = style({
  margin: `${vars.space.sp1} 0 0`,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const facts = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: `${vars.space.sp3} 10px`,
  marginTop: vars.space.sp4,
})

export const more = style({ position: 'relative', zIndex: 1, flexShrink: 0, margin: '-6px -8px 0 0' })
