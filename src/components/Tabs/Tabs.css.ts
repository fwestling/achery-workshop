import { style } from '@vanilla-extract/css'
import { CRAMPED } from '../../theme/breakpoints'
import { vars } from '../../theme/vars.css'
import { dialVar } from '../../theme/dial'
import { controlLabel } from '../../theme/typeStyles'

export const tabList = style({
  display: 'flex',
  borderBottom: `1px solid ${vars.color.border}`,
  '@media': {
    // On coarse pointers the strip scrolls sideways instead of wrapping or squeezing
    '(pointer: coarse)': {
      overflowX: 'auto',
      scrollbarWidth: 'none',
    },
    [CRAMPED]: { overflowX: 'auto' },
  },
})

export const tab = style({
  // The control type style: 13px / 600 / 0.01em, sentence case (14px on coarse pointers)
  ...controlLabel,
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp3,
  minHeight: '36px',
  padding: `0 ${vars.space.sp6}`,
  background: 'transparent',
  border: 'none',
  borderRight: `1px solid ${vars.color.borderMute}`,
  borderBottom: '3px solid transparent',
  marginBottom: '-1px',
  color: vars.color.fg2,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  transition: `color ${vars.duration.fast} ${vars.ease.out}`,
  outline: 'none',
  selectors: {
    '&:last-child': {
      borderRight: 'none',
    },
    '&[data-state="active"]': {
      color: vars.color.fg,
      background: vars.color.surface,
      borderBottomColor: dialVar('tabIndicator', vars.color.accent),
    },
    '&:hover:not([data-state="active"])': {
      color: vars.color.fg,
    },
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '-2px',
    },
  },
})

export const tabPanel = style({
  outline: 'none',
})
