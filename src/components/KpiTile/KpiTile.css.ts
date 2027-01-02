import { style, globalStyle } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const wrapper = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  background: 'transparent',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
  textAlign: 'left',
  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '2px',
    },
  },
})

// A tile is pressed as a whole, so its text isn't underlined
export const link = style({
  selectors: {
    '[data-achery-root] &&': { color: vars.color.fg, textDecoration: 'none' },
  },
})

// VE doesn't allow child selectors (`& > *`), so use globalStyle.
// The card is as tall as the button, which a grid stretches to the row.
globalStyle(`${wrapper} > *`, { flexGrow: 1 })

globalStyle(`${wrapper}:hover > *`, {
  background: vars.color.bgSunken,
})

export const inner = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space.sp3,
  transition: `background ${vars.duration.fast} ${vars.ease.out}`,
})

export const value = style({
  fontFamily: vars.font.display,
  fontWeight: 900,
  fontSize: rem(28),
  lineHeight: 1.1,
  letterSpacing: '-0.02em',
  color: vars.color.fg,
})

// Wraps when the tile is too narrow for it, as with large text
export const delta = style({ selectors: { '&&': { whiteSpace: 'normal' } } })
