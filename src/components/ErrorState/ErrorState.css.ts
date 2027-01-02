import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const tried = style({
  display: 'block',
  fontSize: rem(14),
  color: vars.color.fg2,
  selectors: { 'button + &:not(:empty)': { marginTop: vars.space.sp5 } },
})

export const details = style({ selectors: { 'span + &': { marginTop: vars.space.sp5 } } })

export const section = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp5,
  minHeight: '52px',
  fontFamily: vars.font.body,
  fontSize: rem(14),
  color: vars.color.fg,
})

export const sectionText = style({ flex: 1, minWidth: 0 })
