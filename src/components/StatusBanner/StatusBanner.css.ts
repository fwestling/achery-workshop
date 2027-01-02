import { globalStyle, style } from '@vanilla-extract/css'
import { COARSE } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const root = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: vars.space.sp5,
  padding: '10px 16px',
  background: vars.color.bg2,
  color: vars.color.fg,
  borderBottom: `1px solid ${vars.color.border}`,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  lineHeight: 1.4,
})

export const stop = style({ background: vars.color.fg, color: vars.color.bg, borderBottomColor: vars.color.fg })

/** The square and the message: a button when there are details. */
export const line = style({
  display: 'flex',
  alignItems: 'flex-start',
  flex: 1,
  gap: '10px',
  minWidth: 0,
})

export const press = style({
  padding: 0,
  border: 'none',
  background: 'none',
  font: 'inherit',
  color: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  selectors: {
    '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: '2px' },
    // The banner is as tall as a finger already
    '[data-achery-root] &': { '@media': { [COARSE]: { minHeight: '24px' } } },
  },
})

export const marker = style({
  flexShrink: 0,
  width: '10px',
  height: '10px',
  marginTop: '5px',
  border: `1px solid ${vars.color.border}`,
  background: vars.color.warn,
  selectors: {
    [`${stop} &`]: { background: vars.color.bg, borderColor: vars.color.bg },
  },
})

export const note = style({ background: vars.color.info })

// Two lines is a limit on the wording. One that needs a third gets it, since the end often says their data is safe.
export const message = style({
  minWidth: 0,
  overflowWrap: 'break-word',
  selectors: {
    [`${press}:hover &`]: { textDecoration: 'underline', textDecorationThickness: '1px', textUnderlineOffset: '3px' },
  },
})

export const action = style({
  gap: vars.space.sp3,
  fontWeight: 600,
  selectors: {
    [`${stop} &`]: { color: vars.color.bg, textDecorationColor: vars.color.bg },
    [`${stop} &:focus-visible`]: { outlineColor: vars.color.bg },
    // 44px to a finger, without making the banner taller
    '[data-achery-root] &': { '@media': { [COARSE]: { margin: '-12px 0', justifyContent: 'flex-end' } } },
  },
})

export const link = style({
  selectors: {
    // Over the theme's own link style
    '[data-achery-root] &&': { color: 'inherit', fontWeight: 600 },
    [`[data-achery-root] ${stop} &&`]: { textDecorationColor: 'currentColor' },
  },
})

export const dismiss = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '32px',
  height: '32px',
  margin: '-6px -8px -6px 0',
  padding: 0,
  border: 'none',
  background: 'none',
  color: 'inherit',
  cursor: 'pointer',
  selectors: {
    '&:hover': { background: vars.color.surface2 },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '-2px' },
    '[data-achery-root] &': { '@media': { [COARSE]: { margin: '-12px -12px -12px 0' } } },
  },
})

export const details = style({ display: 'grid', gap: vars.space.sp5 })
globalStyle(`${details} > p`, { margin: 0 })
