import { style } from '@vanilla-extract/css'
import { rem } from '../theme/rem'
import { vars } from '../theme/vars.css'

/** Read by screen readers, not shown. */
export const hidden = style({
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: 0,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
  border: 0,
})

/** A text button: words with the prose link's accent underline, for a small action such as "Clear filters". */
export const textButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  padding: 0,
  border: 'none',
  background: 'none',
  cursor: 'pointer',
  fontFamily: vars.font.body,
  fontSize: rem(14),
  fontWeight: 500,
  lineHeight: 1.4,
  color: vars.color.fg,
  textDecoration: 'underline',
  textDecorationThickness: '1px',
  textDecorationColor: vars.color.accent,
  textUnderlineOffset: '3px',
  selectors: {
    '&:hover': { textDecorationColor: vars.color.fg },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
    '&:disabled': { opacity: 0.4, cursor: 'not-allowed' },
  },
})
