import { style } from '@vanilla-extract/css'
import { PHONE } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const row = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp5,
  minHeight: '52px',
  padding: `${vars.space.sp4} 0`,
  fontFamily: vars.font.body,
  color: vars.color.fg,
  borderBottom: `1px solid ${vars.color.borderMute}`,
  selectors: {
    '&:last-child': { borderBottom: 'none' },
    // Each row can be in a wrapper of its own, where it's always the last. There it's the last if nothing around it has
    // anything after it.
    '[data-achery-rows] :not(:last-child) &': { borderBottom: `1px solid ${vars.color.borderMute}` },
    // Out to the page's padding, so the fill doesn't touch the words
    '&::before': { content: '""', position: 'absolute', inset: `0 calc(-1 * ${vars.space.sp4})`, zIndex: -1 },
    // For a control as wide as the page: on a phone it goes under the title
    '&[data-stacked]': { '@media': { [PHONE]: { flexWrap: 'wrap', paddingBottom: vars.space.sp5 } } },
    '&[data-selected]::before': { background: vars.color.surface2, boxShadow: `inset 3px 0 0 ${vars.color.accent}` },
  },
  isolation: 'isolate',
  '@media': { [PHONE]: { minHeight: '56px' } },
})

export const pressable = style({
  cursor: 'pointer',
  selectors: {
    '&:hover::before': { background: vars.color.bg2 },
    '&:active::before': { background: vars.color.surface2 },
  },
})

export const leading = style({ display: 'flex', flexShrink: 0 })

export const text = style({ flex: '1 1 0', minWidth: 0 })

export const title = style({
  fontSize: rem(14),
  fontWeight: 500,
  lineHeight: 1.4,
  overflowWrap: 'break-word',
  '@media': { [PHONE]: { fontSize: rem(16) } },
})

export const danger = style({ color: vars.color.danger })

export const link = style({
  outline: 'none',
  selectors: {
    '[data-achery-root] &&': { color: 'inherit', textDecoration: 'none' },
    [`[data-achery-root] ${pressable}:hover &&`]: { textDecoration: 'underline', textDecorationThickness: '1px', textDecorationColor: vars.color.accent, textUnderlineOffset: '3px' },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
})

// The whole row is the button's target
export const press = style({
  padding: 0,
  border: 'none',
  background: 'none',
  font: 'inherit',
  color: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  outline: 'none',
  selectors: {
    '&::after': { content: '""', position: 'absolute', inset: 0 },
    '&:focus-visible::after': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '-2px' },
    '[data-achery-root] &': { '@media': { '(pointer: coarse)': { minHeight: 0 } } },
  },
})

export const detail = style({
  marginTop: '1px',
  fontSize: rem(13),
  lineHeight: 1.4,
  color: vars.color.fg2,
  overflowWrap: 'break-word',
  '@media': { [PHONE]: { fontSize: rem(14) } },
})

export const value = style({ flexShrink: 0, maxWidth: '50%', fontSize: rem(14), color: vars.color.fg2, textAlign: 'right' })

// Above the whole-row target, so it can be pressed itself
export const control = style({
  position: 'relative',
  zIndex: 1,
  flexShrink: 0,
  selectors: { '[data-stacked] > &': { '@media': { [PHONE]: { flexBasis: '100%' } } } },
})

export const more = style({ position: 'relative', zIndex: 1, flexShrink: 0, marginRight: `calc(-1 * ${vars.space.sp4})` })

export const chevron = style({ flexShrink: 0, color: vars.color.fg3 })
