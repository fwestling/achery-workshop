import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const root = style({
  display: 'flex',
  alignItems: 'baseline',
  gap: '10px',
  minWidth: 0,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  lineHeight: 1.4,
  color: vars.color.fg,
})

export const marker = style({
  flexShrink: 0,
  width: '10px',
  height: '10px',
  border: `1px solid ${vars.color.border}`,
  background: vars.color.danger,
})

export const message = style({ flex: 1, minWidth: 0, overflowWrap: 'break-word' })

export const action = style({ fontWeight: 600 })
