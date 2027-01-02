import { style } from '@vanilla-extract/css'
import { rem } from '../theme/rem'
import { vars } from '../theme/vars.css'

export const technical = style({
  margin: 0,
  padding: `10px ${vars.space.sp5}`,
  background: vars.color.bg2,
  border: `1px solid ${vars.color.borderMute}`,
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  lineHeight: 1.5,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  color: vars.color.fg,
})
