import { keyframes, style } from '@vanilla-extract/css'
import { CRAMPED } from '../theme/breakpoints'
import { rem } from '../theme/rem'
import { vars } from '../theme/vars.css'

const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })
const rise = keyframes({ from: { transform: 'translateY(24px)', opacity: 0 }, to: { transform: 'none', opacity: 1 } })

// Above the Sidebar's drawer (200), which can hold a switcher that opens one
export const overlay = style({
  position: 'fixed',
  inset: 0,
  background: 'rgba(20,19,15,0.6)',
  zIndex: 210,
  animation: `${fadeIn} ${vars.duration.base} ${vars.ease.out}`,
})

export const sheet = style({
  position: 'fixed',
  left: 0,
  right: 0,
  // A filter can have fields in it, so it stays above the keyboard
  bottom: 'var(--achery-keyboard, 0px)',
  zIndex: 211,
  display: 'flex',
  flexDirection: 'column',
  maxHeight: ['calc(85vh - var(--achery-keyboard, 0px))', 'calc(85dvh - var(--achery-keyboard, 0px))'],
  background: vars.color.surface,
  color: vars.color.fg,
  borderTop: `1px solid ${vars.color.border}`,
  fontFamily: vars.font.body,
  fontSize: rem(16),
  outline: 'none',
  paddingBottom: 'env(safe-area-inset-bottom)',
  animation: `${rise} ${vars.duration.base} ${vars.ease.out}`,
})

export const head = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  flexShrink: 0,
  minHeight: '52px',
  padding: `0 ${vars.space.sp2} 0 ${vars.space.sp6}`,
  borderBottom: `1px solid ${vars.color.borderMute}`,
})

export const title = style({
  flex: 1,
  minWidth: 0,
  margin: 0,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(18),
  lineHeight: 1.2,
  letterSpacing: '-0.01em',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  '@media': { [CRAMPED]: { whiteSpace: 'normal', overflowWrap: 'anywhere' } },
})

export const body = style({ flex: 1, minHeight: 0, overflowY: 'auto' })

export const foot = style({
  flexShrink: 0,
  display: 'grid',
  padding: `${vars.space.sp5} ${vars.space.sp6}`,
  borderTop: `1px solid ${vars.color.borderMute}`,
})
