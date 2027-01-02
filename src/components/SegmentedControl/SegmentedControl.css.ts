import { style } from '@vanilla-extract/css'
import { CRAMPED } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'
import { controlLabel } from '../../theme/typeStyles'

export const root = style({
  display: 'inline-flex',
  // As wide as its segments, even in a column or grid that stretches its children
  width: 'fit-content',
  maxWidth: '100%',
  border: `1px solid ${vars.color.border}`,
  '@media': { [CRAMPED]: { flexWrap: 'wrap' } },
})

export const segment = style({
  // The control type style: 13px / 600 / 0.01em, sentence case (14px on coarse pointers)
  ...controlLabel,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.space.sp2,
  // 32px minimum; the global coarse-pointer layer lifts it to 44px
  minHeight: '32px',
  padding: `0 ${vars.space.sp5}`,
  background: vars.color.surface,
  color: vars.color.fg2,
  border: 'none',
  borderRight: `1px solid ${vars.color.border}`,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  transition: `background ${vars.duration.fast} ${vars.ease.out}, color ${vars.duration.fast} ${vars.ease.out}`,
  outline: 'none',
  selectors: {
    '&:last-child': {
      borderRight: 'none',
    },
    '&:hover:not(:disabled)': {
      color: vars.color.fg,
      background: vars.color.bg2,
    },
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '-2px',
    },
    '&:disabled': {
      opacity: 0.4,
      cursor: 'not-allowed',
    },
  },
})

// The selected segment fills with fg and takes bg text (well over 3:1 in both themes)
export const segmentActive = style({
  background: vars.color.fg,
  color: vars.color.bg,
  selectors: {
    '&:hover:not(:disabled)': {
      color: vars.color.bg,
      background: vars.color.fg,
    },
  },
})

export const segmentSm = style({
  padding: `0 ${vars.space.sp4}`,
})

export const segmentLg = style({
  minHeight: '40px',
  padding: `0 ${vars.space.sp6}`,
  fontSize: rem(14),
})
