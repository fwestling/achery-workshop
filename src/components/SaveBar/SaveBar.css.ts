import { style } from '@vanilla-extract/css'
import { CRAMPED, PHONE } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const bar = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: vars.space.sp5,
  minHeight: '60px',
  padding: '11px var(--achery-page-padding, 16px)',
  background: vars.color.surface,
  borderTop: `1px solid ${vars.color.border}`,
  fontFamily: vars.font.body,
  fontSize: rem(14),
  color: vars.color.fg,
  '@media': {
    [PHONE]: {
      paddingBottom: 'calc(11px + env(safe-area-inset-bottom))',
    },
  },
})

export const message = style({
  flex: '1 1 0',
  // Its longest word. When even that doesn't fit, the buttons go under it
  minWidth: 'min-content',
  fontWeight: 500,
  // A long reason goes above the buttons
  selectors: { '&[role="alert"]': { '@media': { [PHONE]: { flexBasis: '100%' } } } },
})

export const actions = style({
  display: 'flex',
  gap: vars.space.sp4,
  marginLeft: 'auto',
  '@media': { [CRAMPED]: { flexWrap: 'wrap' } },
})

// Flat: the bar is already raised off the page by its rule
export const button = style({
  selectors: {
    '&&': { boxShadow: 'none', '@media': { [PHONE]: { minHeight: '44px', fontSize: rem(14) } } },
  },
})
