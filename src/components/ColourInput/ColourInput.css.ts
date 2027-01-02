import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const root = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp2,
})

export const swatch = style({
  width: 36,
  height: 36,
  border: `1px solid ${vars.color.border}`,
  padding: 2,
  cursor: 'pointer',
  background: 'transparent',
  flexShrink: 0,
  selectors: {
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },
})

export const textWrapper = style({
  display: 'flex',
  alignItems: 'center',
  flex: 1,
  minWidth: 0,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.bgSunken,
  transition: `border-color ${vars.duration.fast} ${vars.ease.out}`,
  selectors: {
    '&:focus-within': {
      borderColor: vars.color.accent,
      borderWidth: '2px',
    },
  },
})

export const textWrapperError = style({
  borderColor: vars.color.danger,
  boxShadow: `inset 0 0 0 1px ${vars.color.danger}`,
  selectors: {
    '&:focus-within': {
      borderColor: vars.color.danger,
      boxShadow: 'none',
    },
  },
})

export const prefix = style({
  padding: '6px 0 6px 8px',
  fontFamily: vars.font.mono,
  fontSize: rem(13),
  color: vars.color.fg3,
  userSelect: 'none',
  lineHeight: '1',
})

export const textInput = style({
  flex: 1,
  // Or it keeps room for 20 characters, which a narrow field hasn't got
  minWidth: 0,
  fontFamily: vars.font.mono,
  fontSize: rem(13),
  border: 'none',
  padding: '6px 8px 6px 2px',
  background: 'transparent',
  color: vars.color.fg,
  outline: 'none',
  '@media': {
    // Touch: 16px, which also stops iOS zooming in on focus
    '(pointer: coarse)': { fontSize: rem(16) },
  },
  selectors: {
    '&::placeholder': {
      color: vars.color.fg3,
    },
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },
})
