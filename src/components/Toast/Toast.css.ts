import { style, keyframes } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

const slideIn = keyframes({
  from: { opacity: 0, transform: 'translateY(8px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
})

const slideOut = keyframes({
  from: { opacity: 1, transform: 'translateY(0)' },
  to: { opacity: 0, transform: 'translateY(4px)' },
})

export const viewport = style({
  position: 'fixed',
  // Above AppShell's pinned bar, while there is one
  bottom: `calc(${vars.space.sp8} + var(--achery-toast-inset, 0px))`,
  right: vars.space.sp8,
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space.sp4,
  zIndex: 200,
  width: rem(360),
  maxWidth: 'calc(100vw - 48px)',
  listStyle: 'none',
  padding: 0,
  margin: 0,
})

export const toast = style({
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  padding: `${vars.space.sp5} ${vars.space.sp6}`,
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  gap: vars.space.sp4,
  alignItems: 'start',
  animation: `${slideIn} ${vars.duration.base} ${vars.ease.out}`,
  selectors: {
    '&[data-state="closed"]': {
      animation: `${slideOut} ${vars.duration.fast} ${vars.ease.out}`,
    },
  },
})

// One line: what happened, then what can be done about it
export const withLink = style({ gridTemplateColumns: '1fr auto auto', alignItems: 'center', columnGap: vars.space.sp5 })
export const toastLink = style({ gap: vars.space.sp3, fontWeight: 600 })

export const toastTitle = style({
  fontFamily: vars.font.body,
  fontSize: rem(13),
  fontWeight: 600,
  color: vars.color.fg,
  marginBottom: vars.space.sp1,
})

export const toastDescription = style({
  fontFamily: vars.font.body,
  fontSize: rem(12),
  color: vars.color.fg2,
  lineHeight: 1.5,
})

export const toastClose = style({
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  color: vars.color.fg3,
  padding: vars.space.sp1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  transition: `color ${vars.duration.fast} ${vars.ease.out}`,
  selectors: {
    '&:hover': {
      color: vars.color.fg,
    },
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '2px',
    },
  },
})

export const toastAction = style({
  marginTop: vars.space.sp3,
})
