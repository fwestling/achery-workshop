import { style } from '@vanilla-extract/css'
import { PHONE } from '../../theme/breakpoints'
import { vars } from '../../theme/vars.css'

export const bar = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp5,
  minHeight: '60px',
  padding: '11px var(--achery-page-padding, 16px)',
  background: vars.color.surface,
  borderTop: `1px solid ${vars.color.border}`,
  fontFamily: vars.font.body,
  fontSize: '14px',
  color: vars.color.fg,
  '@media': {
    [PHONE]: {
      // A long reason goes above the buttons
      flexWrap: 'wrap',
      paddingBottom: 'calc(11px + env(safe-area-inset-bottom))',
    },
  },
})

export const message = style({
  flex: '1 1 0',
  minWidth: 0,
  fontWeight: 500,
  selectors: { '&[role="alert"]': { '@media': { [PHONE]: { flexBasis: '100%' } } } },
})

export const actions = style({
  display: 'flex',
  gap: vars.space.sp4,
  marginLeft: 'auto',
})

// Flat: the bar is already raised off the page by its rule
export const button = style({
  selectors: {
    '&&': { boxShadow: 'none', '@media': { [PHONE]: { minHeight: '44px', fontSize: '14px' } } },
  },
})
