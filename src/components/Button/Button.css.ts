import { recipe } from '@vanilla-extract/recipes'
import { style, keyframes } from '@vanilla-extract/css'
import { CRAMPED } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'
import { buttonMarker } from './buttonMarker.css'
import { dialVar } from '../../theme/dial'
import { controlLabel } from '../../theme/typeStyles'

const spin = keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
})

export const spinner = style({
  display: 'inline-flex',
  animation: `${spin} 1s linear infinite`,
})

export const button = recipe({
  base: [buttonMarker, {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vars.space.sp4,
    // The control type style: 13px / 600 / 0.01em, sentence case (14px on lg and on coarse pointers)
    ...controlLabel,
    '@media': { ...controlLabel['@media'], [CRAMPED]: { whiteSpace: 'normal', overflowWrap: 'anywhere', maxWidth: '100%' } },
    border: `1px solid ${vars.color.border}`,
    borderRadius: vars.radius.none,
    cursor: 'pointer',
    transition: `transform ${vars.duration.fast} ${vars.ease.out}, box-shadow ${vars.duration.fast} ${vars.ease.out}, background ${vars.duration.fast} ${vars.ease.out}`,
    outline: 'none',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    selectors: {
      '&:focus-visible': {
        outline: `2px solid ${vars.color.accent}`,
        outlineOffset: '2px',
      },
      '&:disabled, &[aria-disabled="true"]': {
        opacity: 0.4,
        cursor: 'not-allowed',
        pointerEvents: 'none',
      },
    },
  }],
  variants: {
    variant: {
      primary: {
        background: vars.color.fg,
        color: vars.color.bg,
        borderColor: vars.color.fg,
        boxShadow: vars.shadow.stamp,
        selectors: {
          '&:hover:not(:disabled)': {
            background: `color-mix(in srgb, ${vars.color.fg} 86%, ${vars.color.bg})`,
          },
          '&:active:not(:disabled)': {
            transform: 'translate(2px, 2px)',
            boxShadow: 'none',
          },
        },
      },
      // The default: filled. surface2 with an fg label and a border2 edge (5:1 against the page).
      secondary: {
        background: vars.color.surface2,
        color: vars.color.fg,
        borderColor: vars.color.border2,
        selectors: {
          // Stays filled while its menu is open
          '&[aria-haspopup="menu"][data-state="open"]': {
            background: vars.color.surface2,
            borderColor: vars.color.border,
          },
          '&:hover:not(:disabled)': {
            borderColor: vars.color.fg,
          },
          '&:active:not(:disabled)': {
            boxShadow: vars.shadow.press,
            transform: 'translate(1px, 1px)',
          },
        },
      },
      // Transparent with an edge: border2, or the accent under the chrome and surface dials. Never borderMute.
      outline: {
        background: 'transparent',
        color: vars.color.fg,
        borderColor: dialVar('outlineBorder', vars.color.accent),
        selectors: {
          // Stays filled while its menu is open
          '&[aria-haspopup="menu"][data-state="open"]': {
            background: vars.color.surface2,
            borderColor: vars.color.border,
          },
          '&:hover:not(:disabled)': {
            background: vars.color.bg2,
            boxShadow: `inset 0 0 0 1px ${dialVar('outlineBorder', vars.color.accent)}`,
          },
          '&:active:not(:disabled)': {
            boxShadow: vars.shadow.press,
            transform: 'translate(1px, 1px)',
          },
        },
      },
      accent: {
        background: vars.color.accent,
        color: vars.color.accentFg,
        borderColor: vars.color.accent,
        boxShadow: vars.shadow.stamp,
        selectors: {
          '&:hover:not(:disabled)': {
            background: `color-mix(in srgb, ${vars.color.accent} 86%, ${vars.color.bg})`,
          },
          '&:active:not(:disabled)': {
            transform: 'translate(2px, 2px)',
            boxShadow: 'none',
          },
        },
      },
      // Icon and toolbar buttons only (give them an aria-label): transparent at rest, a surface2 fill and a
      // border2 edge on hover and focus so the target is visible.
      ghost: {
        background: 'transparent',
        color: vars.color.fg,
        borderColor: 'transparent',
        selectors: {
          // Stays filled while its menu is open
          '&[aria-haspopup="menu"][data-state="open"]': {
            background: vars.color.surface2,
            borderColor: vars.color.border,
          },
          '&:hover:not(:disabled), &:focus-visible': {
            background: vars.color.surface2,
            borderColor: vars.color.border2,
          },
          '&:active:not(:disabled)': {
            boxShadow: vars.shadow.press,
          },
        },
      },
      // dangerFill: the same deep red in both themes, with a border edge so it stands off a dark page
      danger: {
        background: vars.color.dangerFill,
        color: vars.color.onDanger,
        borderColor: vars.color.border,
        boxShadow: vars.shadow.stamp,
        selectors: {
          '&:hover:not(:disabled)': {
            background: `color-mix(in srgb, ${vars.color.dangerFill} 86%, ${vars.color.bg})`,
          },
          '&:active:not(:disabled)': {
            transform: 'translate(2px, 2px)',
            boxShadow: 'none',
          },
        },
      },
    },
    // Heights sm 28 / md 36 / lg 44; every size is 44px on coarse pointers (global.css.ts sets the floor)
    size: {
      sm: {
        minHeight: '28px',
        padding: '0 10px',
        gap: vars.space.sp3,
      },
      md: {
        minHeight: '36px',
        padding: '0 14px',
      },
      lg: {
        minHeight: '44px',
        padding: '0 20px',
        fontSize: rem(14),
      },
    },
    iconOnly: {
      true: { padding: 0, flexShrink: 0 },
      false: {},
    },
  },
  // An icon-only button (a glyph, no label) is square at its height
  compoundVariants: [
    { variants: { iconOnly: true, size: 'sm' }, style: { width: '28px' } },
    { variants: { iconOnly: true, size: 'md' }, style: { width: '36px' } },
    { variants: { iconOnly: true, size: 'lg' }, style: { width: '44px' } },
  ],
  defaultVariants: {
    variant: 'secondary',
    size: 'md',
    iconOnly: false,
  },
})

export const kbdHint = style({
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  fontWeight: 400,
  letterSpacing: 0,
  textTransform: 'none',
  opacity: 0.8,
  marginLeft: vars.space.sp2,
  border: `1px solid currentColor`,
  padding: '1px 4px',
  borderRadius: vars.radius.hairline,
})
