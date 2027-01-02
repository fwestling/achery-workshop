import { style, keyframes } from '@vanilla-extract/css'
import { em } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

const slideInRight = keyframes({
  from: { transform: 'translateX(100%)' },
  to: { transform: 'translateX(0)' },
})

const slideInUp = keyframes({
  from: { transform: 'translateY(100%)' },
  to: { transform: 'translateY(0)' },
})

const fadeIn = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
})

export const backdrop = style({
  position: 'fixed',
  inset: 0,
  zIndex: 29,
  background: 'transparent',
})

export const rail = style({
  position: 'fixed',
  top: 0,
  right: 0,
  bottom: 0,
  background: vars.color.surface,
  borderLeft: `1px solid ${vars.color.border}`,
  display: 'flex',
  flexDirection: 'column',
  overflowY: 'auto',
  zIndex: 30,
  animation: `${slideInRight} ${vars.duration.base} ${vars.ease.out}`,
  '@media': {
    [`(max-width: ${em(640)})`]: {
      top: 'auto',
      left: 0,
      right: 0,
      bottom: 0,
      height: '70vh',
      borderLeft: 'none',
      borderTop: `1px solid ${vars.color.border}`,
      animation: `${slideInUp} ${vars.duration.base} ${vars.ease.out}`,
    },
  },
})

export const backdropVisible = style({
  animation: `${fadeIn} ${vars.duration.fast} ${vars.ease.out}`,
})

export const body = style({
  flex: 1,
  overflowY: 'auto',
  padding: vars.space.sp5,
})

export const footer = style({
  padding: vars.space.sp4,
  borderTop: `1px solid ${vars.color.border}`,
  flexShrink: 0,
})
