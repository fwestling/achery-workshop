import { style } from '@vanilla-extract/css'
import { BELOW_WIDE, CRAMPED, PHONE } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const panel = style({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  minHeight: 0,
  background: vars.color.surface,
  color: vars.color.fg,
  fontFamily: vars.font.body,
  outline: 'none',
  borderLeft: `1px solid ${vars.color.border}`,
  '@media': {
    // Over the content, from under AppShell's top bar when it's in one
    [BELOW_WIDE]: {
      position: 'fixed',
      top: 'var(--achery-shell-top, 0px)',
      right: 0,
      bottom: 0,
      zIndex: 40,
      maxWidth: '100%',
    },
    [PHONE]: {
      inset: 0,
      width: '100% !important',
      borderLeft: 'none',
    },
  },
})

// The panel's edge is on its inner side: `side="left"` panels draw it on the right
export const panelLeft = style({
  borderLeft: 'none',
  borderRight: `1px solid ${vars.color.border}`,
  '@media': {
    [BELOW_WIDE]: { right: 'auto', left: 0 },
    [PHONE]: { left: 0, borderRight: 'none' },
  },
})

export const head = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp2,
  minHeight: '44px',
  padding: `0 ${vars.space.sp3} 0 ${vars.space.sp6}`,
  borderBottom: `1px solid ${vars.color.border}`,
  flexShrink: 0,
  '@media': { [PHONE]: { minHeight: '56px' } },
})

/** Previous, Next and Close: 28px, and 44px filling a phone. */
export const headButton = style({
  selectors: {
    '&&': { '@media': { [PHONE]: { width: '44px', minHeight: '44px' } } },
  },
})

export const title = style({
  flex: '1 1 auto',
  margin: 0,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(16),
  lineHeight: 1.2,
  letterSpacing: '-0.02em',
  color: vars.color.fg,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  '@media': { [CRAMPED]: { whiteSpace: 'normal', overflowWrap: 'anywhere' } },
})

export const body = style({
  flex: '1 1 auto',
  minHeight: 0,
  overflow: 'auto',
  padding: vars.space.sp6,
  fontSize: rem(13),
})

export const bodyFlush = style({
  padding: 0,
})

export const foot = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  padding: `${vars.space.sp4} ${vars.space.sp6}`,
  borderTop: `1px solid ${vars.color.borderMute}`,
  flexShrink: 0,
})
