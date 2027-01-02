import { style } from '@vanilla-extract/css'
import { COARSE, PHONE } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const root = style({ fontFamily: vars.font.body, color: vars.color.fg })

export const back = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp3,
  marginBottom: '10px',
  fontSize: rem(14),
  fontWeight: 500,
  lineHeight: 1.2,
  outline: 'none',
  selectors: {
    '[data-achery-root] &&': { color: vars.color.fg2, textDecorationColor: vars.color.borderMute },
    '[data-achery-root] &&:hover': { color: vars.color.fg, textDecorationColor: vars.color.accent },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
  // 44px to touch, without pushing the title down
  '@media': { [COARSE]: { marginTop: '-12px', marginBottom: '-2px' } },
})

export const grid = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto auto',
  alignItems: 'start',
  '@media': { [PHONE]: { gridTemplateColumns: 'minmax(0, 1fr) auto' } },
})

export const titleRow = style({
  gridColumn: 1,
  gridRow: 1,
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '4px 10px',
  minHeight: '38px',
  '@media': { [PHONE]: { minHeight: '44px' } },
})

export const title = style({
  margin: 0,
  minWidth: 0,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(34),
  lineHeight: 1.1,
  letterSpacing: '-0.01em',
  overflowWrap: 'anywhere',
  '@media': { [PHONE]: { fontSize: rem(26) } },
})

export const subtitle = style({
  gridColumn: 1,
  gridRow: 2,
  margin: `${vars.space.sp2} 0 0`,
  fontSize: rem(14),
  color: vars.color.fg2,
})

export const actions = style({
  gridColumn: 2,
  gridRow: '1 / span 2',
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  marginLeft: vars.space.sp8,
  '@media': {
    [PHONE]: { gridColumn: '1 / -1', gridRow: 3, flexWrap: 'wrap', marginLeft: 0, marginTop: vars.space.sp5 },
  },
})

// 36px and flat, so the title leads. On a phone its touch area still reaches 44px.
export const button = style({
  selectors: {
    '&&': { position: 'relative', boxShadow: 'none' },
    '&::after': { '@media': { [PHONE]: { content: '""', position: 'absolute', inset: '-5px 0' } } },
  },
})

export const more = style({
  gridColumn: 3,
  gridRow: '1 / span 2',
  marginLeft: vars.space.sp4,
  selectors: {
    // Alone, it keeps clear of the title
    [`${titleRow} + &, ${subtitle} + &`]: { marginLeft: vars.space.sp8, '@media': { [PHONE]: { marginLeft: vars.space.sp5 } } },
  },
  '@media': { [PHONE]: { gridColumn: 2, gridRow: 1, marginLeft: vars.space.sp5 } },
})

export const moreButton = style({
  selectors: {
    '&&': { borderColor: vars.color.border2, '@media': { [PHONE]: { width: '44px', minHeight: '44px' } } },
  },
})
