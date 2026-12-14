import { style } from '@vanilla-extract/css'
import { vars } from '../../theme/vars.css'
import { controlLabel } from '../../theme/typeStyles'

export const content = style({
  minWidth: 220,
  background: vars.color.surface,
  border: `1.5px solid ${vars.color.border}`,
  borderRadius: vars.radius.sm,
  boxShadow: vars.shadow.stamp,
  padding: `${vars.space.sp2} 0`,
  zIndex: 50,
  animationDuration: vars.duration.fast,
})

export const item = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp3,
  // The control type style: 13px / 600 / 0.01em, sentence case (14px on coarse pointers)
  ...controlLabel,
  minHeight: '32px',
  padding: `0 ${vars.space.sp5}`,
  color: vars.color.fg,
  cursor: 'pointer',
  outline: 'none',
  userSelect: 'none',
  selectors: {
    '&[data-highlighted]': {
      background: vars.color.surface2,
      color: vars.color.fg,
    },
    '&[data-disabled]': {
      opacity: 0.4,
      cursor: 'not-allowed',
      pointerEvents: 'none',
    },
  },
})

export const itemDanger = style({
  selectors: {
    '&[data-highlighted]': {
      background: vars.color.danger,
      color: vars.color.onRust,
    },
  },
})

export const separator = style({
  height: '1px',
  background: vars.color.borderMute,
  margin: `${vars.space.sp2} 0`,
})

export const itemGlyph = style({
  flexShrink: 0,
  opacity: 0.6,
})
