import { style, globalStyle, keyframes, styleVariants } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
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
  fontSize: rem(13),
  fontWeight: 600,
  color: vars.color.fg,
  '@media': {
    '(pointer: coarse)': { fontSize: rem(14), marginBottom: '2px' },
  },
})

export const hint = style({
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  color: vars.color.fg3,
  '@media': {
    '(pointer: coarse)': { fontFamily: vars.font.body, fontSize: rem(14), color: vars.color.fg2 },
  },
})

export const errorText = style({
  fontFamily: vars.font.body,
  fontSize: rem(13),
  fontWeight: 500,
  color: vars.color.danger,
  '@media': {
    '(pointer: coarse)': { fontSize: rem(14) },
  },
})

export const inputBase = style({
  fontFamily: vars.font.body,
  fontSize: rem(13),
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
    '(pointer: coarse)': { fontSize: rem(16) },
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

const chevronStroke = `transparent calc(50% - 0.7px), ${vars.color.fg2} calc(50% - 0.7px) calc(50% + 0.7px), transparent calc(50% + 0.7px)`

export const selectInput = style([inputBase, {
  appearance: 'none',
  paddingRight: '28px',
  // The chevron's two strokes, overlapping by 1px so they join. An SVG image here couldn't take the theme's colour.
  backgroundImage: `linear-gradient(45deg, ${chevronStroke}), linear-gradient(-45deg, ${chevronStroke})`,
  backgroundRepeat: 'no-repeat',
  backgroundSize: '6px 6px',
  backgroundPosition: 'right 13px center, right 8px center',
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
