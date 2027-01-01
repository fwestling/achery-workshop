import { style, globalStyle, keyframes, styleVariants } from '@vanilla-extract/css'
import { vars } from '../../theme/vars.css'

const spin = keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
})

export const fieldRoot = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space.sp2,
})

export const label = style({
  fontFamily: vars.font.body,
  fontSize: '13px',
  fontWeight: 600,
  color: vars.color.fg,
  '@media': {
    '(pointer: coarse)': { fontSize: '14px', marginBottom: '2px' },
  },
})

export const hint = style({
  fontFamily: vars.font.mono,
  fontSize: '12px',
  color: vars.color.fg3,
  '@media': {
    '(pointer: coarse)': { fontFamily: vars.font.body, fontSize: '14px', color: vars.color.fg2 },
  },
})

export const errorText = style({
  fontFamily: vars.font.body,
  fontSize: '13px',
  fontWeight: 500,
  color: vars.color.danger,
  '@media': {
    '(pointer: coarse)': { fontSize: '14px' },
  },
})

export const inputBase = style({
  fontFamily: vars.font.body,
  fontSize: '13px',
  color: vars.color.fg,
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.none,
  padding: '7px 10px',
  width: '100%',
  outline: 'none',
  transition: `border-color ${vars.duration.fast} ${vars.ease.out}`,
  '@media': {
    // Touch: 16px, which also stops iOS zooming in on focus
    '(pointer: coarse)': { fontSize: '16px' },
  },
  selectors: {
    '&::placeholder': {
      color: vars.color.fg3,
    },
    '&:focus': {
      borderColor: vars.color.accent,
      borderWidth: '2px',
      padding: '6px 9px',
    },
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },
})

// 2px of danger. At rest the second pixel is an inset shadow, so the text doesn't move; focus widens the border itself.
export const inputError = style({
  borderColor: vars.color.danger,
  boxShadow: `inset 0 0 0 1px ${vars.color.danger}`,
  selectors: {
    '&:focus': {
      borderColor: vars.color.danger,
      boxShadow: 'none',
    },
  },
})

export const textarea = style([inputBase, {
  resize: 'vertical',
  minHeight: '80px',
}])

export const selectInput = style([inputBase, {
  appearance: 'none',
  paddingRight: '28px',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 8px center',
  cursor: 'pointer',
}])

export const inputWrapper = style({
  position: 'relative',
  width: '100%',
})

export const inputWithStatus = style([inputBase, {
  paddingRight: '28px',
  selectors: {
    '&:focus': {
      paddingRight: '27px',
    },
  },
}])

export const textareaWithStatus = style({
  paddingRight: '28px',
  selectors: {
    '&:focus': {
      paddingRight: '27px',
    },
  },
})

export const selectWithStatus = style({
  paddingRight: '48px',
})

export const statusIcon = style({
  position: 'absolute',
  right: '9px',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
})

export const statusIconTextarea = style([statusIcon, {
  top: '10px',
  transform: 'none',
}])

export const statusIconVariants = styleVariants({
  saving: { color: vars.color.fg3, animation: `${spin} 1s linear infinite` },
  saved: { color: vars.color.accent },
  error: { color: vars.color.danger },
})

export const searchWrapper = style({
  position: 'relative',
})

export const searchIcon = style({
  position: 'absolute',
  left: '9px',
  top: '50%',
  transform: 'translateY(-50%)',
  color: vars.color.fg3,
  pointerEvents: 'none',
})

export const searchInput = style([inputBase, {
  paddingLeft: '30px',
  selectors: {
    '&:focus': {
      paddingLeft: '29px',
    },
  },
}])
