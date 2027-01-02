import { style } from '@vanilla-extract/css'
import { rem } from '../theme/rem'
import { vars } from '../theme/vars.css'

export const root = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  maxWidth: rem(342),
  paddingTop: vars.space.sp10,
  fontFamily: vars.font.body,
  textAlign: 'left',
})

// Pulled left by the space inside the glyph, so its ink starts on the margin
export const glyph = style({ marginLeft: '-10px', marginBottom: '14px' })

export const title = style({
  margin: `0 0 ${vars.space.sp3}`,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(20),
  lineHeight: 1.2,
  color: vars.color.fg,
  overflowWrap: 'anywhere',
})

export const hint = style({ margin: `0 0 ${vars.space.sp7}`, fontSize: rem(16), lineHeight: 1.45, color: vars.color.fg2 })

export const accent = style({ color: vars.color.accent })
export const quiet = style({ color: vars.color.fg2 })
