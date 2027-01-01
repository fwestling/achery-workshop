import { style } from '@vanilla-extract/css'
import { COARSE, PHONE } from '../../theme/breakpoints'
import { vars } from '../../theme/vars.css'

const columns = 'repeat(auto-fill, minmax(min(var(--achery-card-min, 210px), 100%), 1fr))'

export const grid = style({
  display: 'grid',
  gridTemplateColumns: columns,
  gap: vars.space.sp6,
  // Keeps the last column's stamp inside the page
  paddingRight: '2px',
  '@media': { [PHONE]: { gridTemplateColumns: 'minmax(0, 1fr)' } },
})

export const photos = style({ display: 'grid', gridTemplateColumns: columns, gap: vars.space.sp2 })

export const tile = style({
  position: 'relative',
  aspectRatio: '1',
  background: vars.color.bgSunken,
  selectors: {
    '&::after': { content: '""', position: 'absolute', inset: 0, pointerEvents: 'none' },
    '&:hover::after': { border: `1px solid ${vars.color.border}` },
    '&[data-selected]::after': { border: `3px solid ${vars.color.accent}` },
  },
})

export const tileLink = style({
  display: 'block',
  height: '100%',
  outline: 'none',
  selectors: {
    '[data-achery-root] &&': { textDecoration: 'none' },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
})

export const photo = style({ display: 'block', width: '100%', height: '100%', objectFit: 'cover' })

export const check = style({
  position: 'absolute',
  top: vars.space.sp4,
  left: vars.space.sp4,
  zIndex: 1,
  display: 'flex',
  opacity: 0,
  selectors: {
    [`${tile}:hover &, ${tile}[data-selecting] &, &:focus-within`]: { opacity: 1 },
  },
  // Nothing to hover with
  '@media': { [COARSE]: { opacity: 1 } },
})
