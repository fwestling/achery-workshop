import { style, styleVariants, keyframes } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'
import { hitArea } from '../../theme/hitArea'

const spin = keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
})

// 36 × 18px track, square, hollow when off; its hit area reaches 24px (44px on coarse pointers)
export const track = style([hitArea(36, 18), {
  display: 'inline-flex',
  alignItems: 'center',
  width: '36px',
  height: '18px',
  borderRadius: vars.radius.none,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.bg,
  cursor: 'pointer',
  padding: '0 1px',
  transition: `background ${vars.duration.fast} ${vars.ease.out}`,
  flexShrink: 0,
  selectors: {
    '&[data-state="on"]': {
      background: vars.color.accent,
    },
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '2px',
    },
    '&:disabled': {
      opacity: 0.4,
      cursor: 'not-allowed',
    },
  },
}])

export const thumb = style({
  width: '14px',
  height: '14px',
  background: vars.color.fg,
  transition: `transform ${vars.duration.base} ${vars.ease.snap}`,
  selectors: {
    '[data-state="on"] &': {
      transform: 'translateX(18px)',
      background: vars.color.accentFg,
    },
  },
})

export const wrapper = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp4,
})

export const label = style({
  fontFamily: vars.font.body,
  fontSize: rem(13),
  color: vars.color.fg,
  userSelect: 'none',
})

export const statusIndicator = style({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
})

export const statusIndicatorVariants = styleVariants({
  saving: { color: vars.color.fg3, animation: `${spin} 1s linear infinite` },
  saved: { color: vars.color.accent },
  error: { color: vars.color.danger },
})
