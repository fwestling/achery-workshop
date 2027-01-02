import { style } from '@vanilla-extract/css'
import { dialVar } from '../../theme/dial'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

const fill = dialVar('tickFill', vars.color.accent)

export const root = style({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', fontFamily: vars.font.body, color: vars.color.fg })

export const option = style({ display: 'flex', alignItems: 'center', gap: vars.space.sp5 })

// The whole line is what's pressed
export const label = style({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'flex-start',
  gap: vars.space.sp4,
  minHeight: '36px',
  padding: `${vars.space.sp3} 0`,
  boxSizing: 'border-box',
  cursor: 'pointer',
  '@media': { '(pointer: coarse)': { minHeight: '44px', padding: `${vars.space.sp4} 0` } },
  selectors: { '&[data-disabled]': { opacity: 0.4, cursor: 'not-allowed' } },
})

export const radio = style({
  appearance: 'none',
  flexShrink: 0,
  width: '18px',
  height: '18px',
  margin: '1px 0 0',
  padding: 0,
  border: `1.5px solid ${vars.color.border}`,
  borderRadius: '50%',
  background: vars.color.surface,
  cursor: 'inherit',
  '@media': {
    // The dot is a background, which forced colours drop, so there it's the browser's own
    '(forced-colors: active)': { appearance: 'auto' },
  },
  selectors: {
    '&:checked': { borderColor: fill, background: fill, boxShadow: `inset 0 0 0 3.5px ${vars.color.surface}` },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
    '[data-invalid] &': { borderColor: vars.color.danger },
    '[data-achery-root] &': { '@media': { '(pointer: coarse)': { minWidth: 0, minHeight: 0 } } },
  },
})

export const text = style({
  minWidth: 0,
  fontSize: rem(14),
  lineHeight: 1.4,
  overflowWrap: 'anywhere',
  '@media': { '(pointer: coarse)': { fontSize: rem(16) } },
})

export const detail = style({
  display: 'block',
  fontSize: rem(13),
  color: vars.color.fg2,
  '@media': { '(pointer: coarse)': { fontSize: rem(14) } },
})

export const aside = style({ flexShrink: 0 })
