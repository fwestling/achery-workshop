import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'
import { fontSizes, letterSpacings } from '../../tokens/typography'

export const display = style({
  fontFamily: vars.font.display,
  fontWeight: 900,
  fontSize: rem(88),
  lineHeight: 0.95,
  letterSpacing: '-0.02em',
  color: vars.color.fg,
  margin: 0,
})

export const h1 = style({
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(46),
  lineHeight: 1.08,
  letterSpacing: '-0.02em',
  color: vars.color.fg,
  margin: 0,
})

export const h2 = style({
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(34),
  lineHeight: 1.08,
  letterSpacing: '-0.01em',
  color: vars.color.fg,
  margin: 0,
})

export const h3 = style({
  fontFamily: vars.font.display,
  fontWeight: 500,
  fontSize: rem(26),
  lineHeight: 1.2,
  color: vars.color.fg,
  margin: 0,
})

export const h4 = style({
  fontFamily: vars.font.display,
  fontWeight: 500,
  fontSize: rem(20),
  lineHeight: 1.2,
  color: vars.color.fg,
  margin: 0,
})

export const h5 = style({
  fontFamily: vars.font.body,
  fontWeight: 600,
  fontSize: rem(14),
  letterSpacing: letterSpacings.wide, // the design system's h5 (0.04em); sentence case, never uppercase
  color: vars.color.fg,
  margin: 0,
})

export const body = style({
  fontFamily: vars.font.body,
  fontSize: rem(14),
  lineHeight: 1.45,
  color: vars.color.fg,
  margin: 0,
})

export const bodyLead = style({
  fontFamily: vars.font.body,
  fontSize: rem(16),
  lineHeight: 1.45,
  color: vars.color.fg2,
  margin: 0,
})

export const bodySmall = style({
  fontFamily: vars.font.body,
  fontSize: rem(12),
  lineHeight: 1.45,
  color: vars.color.fg2,
  margin: 0,
})

export const mono = style({
  fontFamily: vars.font.mono,
  fontSize: rem(fontSizes.sm), // the design system's mono (12px)
  lineHeight: 1.45,
  color: vars.color.fg,
  fontVariantNumeric: 'tabular-nums',
  margin: 0,
})

export const monoSmall = style({
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  lineHeight: 1.45,
  color: vars.color.fg2,
  fontVariantNumeric: 'tabular-nums',
  margin: 0,
})
