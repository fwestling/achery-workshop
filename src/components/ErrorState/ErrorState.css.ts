import { style } from '@vanilla-extract/css'
import { vars } from '../../theme/vars.css'

export const tried = style({
  display: 'block',
  fontSize: '14px',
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
  fontSize: '14px',
  color: vars.color.fg,
})

export const sectionText = style({ flex: 1, minWidth: 0 })

export const technical = style({
  margin: 0,
  fontFamily: vars.font.mono,
  fontSize: '12px',
  lineHeight: 1.5,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  color: vars.color.fg,
})
