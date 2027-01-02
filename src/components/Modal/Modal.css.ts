import { globalStyle, keyframes, style } from '@vanilla-extract/css'
import { recipe } from '@vanilla-extract/recipes'
import { PHONE } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'
import { buttonMarker } from '../Button/buttonMarker.css'

const fadeIn = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
})

const slideUp = keyframes({
  from: { opacity: 0, transform: 'translate(-50%, calc(-50% + 8px))' },
  to: { opacity: 1, transform: 'translate(-50%, -50%)' },
})

const rise = keyframes({
  from: { opacity: 0, transform: 'translateY(24px)' },
  to: { opacity: 1, transform: 'none' },
})

// The same layer as the dialog, so a question on top of a form dims the form as well
const LAYER = 101

export const overlay = style({
  position: 'fixed',
  inset: 0,
  background: 'rgba(20,19,15,0.6)',
  zIndex: LAYER,
  animation: `${fadeIn} ${vars.duration.base} ${vars.ease.out}`,
})

/** The title and footer stay put, and the body between them scrolls. */
export const contentSized = recipe({
  base: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    display: 'flex',
    flexDirection: 'column',
    background: vars.color.surface,
    color: vars.color.fg,
    border: `1px solid ${vars.color.border}`,
    boxShadow: vars.shadow.stampLg,
    fontFamily: vars.font.body,
    width: 'calc(100vw - 40px)',
    maxHeight: ['calc(100vh - 48px)', 'calc(100dvh - 48px)'],
    overflow: 'hidden',
    outline: 'none',
    zIndex: LAYER,
    borderRadius: vars.radius.none,
    animation: `${slideUp} ${vars.duration.slow} ${vars.ease.out}`,
  },
  variants: {
    size: {
      sm: { maxWidth: rem(440) },
      md: { maxWidth: rem(600) },
      lg: { maxWidth: rem(760) },
      full: {
        width: '100vw',
        height: '100dvh',
        maxWidth: 'none',
        maxHeight: 'none',
        border: 'none',
        boxShadow: 'none',
      },
    },
  },
  defaultVariants: { size: 'sm' },
})

/** Below 600px: a sheet from the bottom, above the keyboard. */
export const sheet = style({
  selectors: {
    '&&': {
      '@media': {
        [PHONE]: {
          top: 'auto',
          left: 0,
          right: 0,
          bottom: 'var(--achery-keyboard, 0px)',
          transform: 'none',
          width: 'auto',
          maxWidth: 'none',
          maxHeight: ['calc(85vh - var(--achery-keyboard, 0px))', 'calc(85dvh - var(--achery-keyboard, 0px))'],
          border: 'none',
          borderTop: `1px solid ${vars.color.border}`,
          boxShadow: 'none',
          paddingBottom: 'env(safe-area-inset-bottom)',
          animationName: rise,
        },
      },
    },
  },
})

export const header = style({
  display: 'flex',
  alignItems: 'flex-start',
  flexShrink: 0,
  gap: vars.space.sp5,
  padding: '16px 12px 0 20px',
  '@media': { [PHONE]: { padding: '12px 4px 0 16px' } },
})

/** The title and description: everything the close button leaves. */
export const heading = style({
  flex: 1,
  minWidth: 0,
  paddingTop: '4px',
  overflowWrap: 'break-word',
  '@media': { [PHONE]: { paddingTop: '9px' } },
})

export const title = style({
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(20),
  lineHeight: 1.25,
  color: vars.color.fg,
  margin: 0,
})

export const description = style({
  fontFamily: vars.font.body,
  fontSize: rem(14),
  lineHeight: 1.45,
  color: vars.color.fg2,
  margin: `${vars.space.sp2} 0 0`,
})

export const closeButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '32px',
  height: '32px',
  padding: 0,
  background: 'transparent',
  border: '1px solid transparent',
  borderRadius: vars.radius.none,
  cursor: 'pointer',
  color: vars.color.fg,
  transition: `background ${vars.duration.fast} ${vars.ease.out}`,
  selectors: {
    '&:hover': { background: vars.color.surface2, borderColor: vars.color.border2 },
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '2px',
    },
  },
  '@media': { [PHONE]: { width: '44px', height: '44px' } },
})

/** The form around the body and footer, passing the dialog's height on to the body. */
export const form = style({
  flex: '1 1 auto',
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
})

export const body = style({
  flex: '1 1 auto',
  minHeight: 0,
  overflow: 'auto',
  overscrollBehavior: 'contain',
  padding: '12px 20px 20px',
  fontSize: rem(14),
  lineHeight: 1.45,
  '@media': { [PHONE]: { padding: '12px 16px 20px', fontSize: rem(16) } },
})

export const footer = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'flex-end',
  flexShrink: 0,
  gap: vars.space.sp4,
  padding: '12px 20px',
  borderTop: `1px solid ${vars.color.borderMute}`,
  '@media': { [PHONE]: { padding: '12px 16px', gap: '10px' } },
})

// On a phone the buttons share the width, at touch size
globalStyle(`${footer} .${buttonMarker}`, { '@media': { [PHONE]: { minHeight: '44px', fontSize: rem(14) } } })
globalStyle(`${footer} > .${buttonMarker}`, { '@media': { [PHONE]: { flex: '1 1 0' } } })

export const question = style({ margin: 0 })

/** Why it wasn't saved, beside the buttons, or above them on a phone. */
export const error = style({
  flex: `1 1 ${rem(160)}`,
  '@media': { [PHONE]: { flexBasis: '100%' } },
})
