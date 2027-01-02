import { globalStyle } from '@vanilla-extract/css'
import { rem } from './rem'
import { vars } from './vars.css'
import { buttonMarker } from '../components/Button/buttonMarker.css'

/**
 * Stable CSS custom property aliases under the `--achery-*` namespace.
 * These point at the hashed vanilla-extract vars so consumers can safely
 * reference them in inline styles, e.g. `var(--achery-color-fg)`.
 */
globalStyle('[data-achery-root], :root[data-achery-root]', {
  vars: {
    // Colour
    '--achery-color-bg': vars.color.bg,
    '--achery-color-bg2': vars.color.bg2,
    '--achery-color-bgSunken': vars.color.bgSunken,
    '--achery-color-surface': vars.color.surface,
    '--achery-color-surface2': vars.color.surface2,
    '--achery-color-fg': vars.color.fg,
    '--achery-color-fg2': vars.color.fg2,
    '--achery-color-fg3': vars.color.fg3,
    '--achery-color-fgMute': vars.color.fgMute,
    '--achery-color-border': vars.color.border,
    '--achery-color-border2': vars.color.border2,
    '--achery-color-borderMute': vars.color.borderMute,
    '--achery-color-rule': vars.color.rule,
    '--achery-color-accent': vars.color.accent,
    '--achery-color-accentFg': vars.color.accentFg,
    '--achery-color-accent2': vars.color.accent2,
    '--achery-color-accent3': vars.color.accent3,
    // Accent-tinted surfaces. Unlike accent2/accent3 (which are a fixed
    // secondary/tertiary palette), these are derived from the *selected* accent
    // via color-mix, so they track `data-accent` automatically. Use for subtle
    // accent backgrounds: active rows, selected chips, highlighted menu items.
    '--achery-color-accentSoft': `color-mix(in srgb, ${vars.color.accent} 18%, transparent)`,
    '--achery-color-accentSoftStrong': `color-mix(in srgb, ${vars.color.accent} 28%, transparent)`,
    // Text on each accent family's fill, and the decoration-only metal
    '--achery-color-onTerracotta': vars.color.onTerracotta,
    '--achery-color-onRust': vars.color.onRust,
    '--achery-color-onOchre': vars.color.onOchre,
    '--achery-color-onAmber': vars.color.onAmber,
    '--achery-color-onBlush': vars.color.onBlush,
    '--achery-color-onMoss': vars.color.onMoss,
    '--achery-color-onFern': vars.color.onFern,
    '--achery-color-onVerdigris': vars.color.onVerdigris,
    '--achery-color-onSlate': vars.color.onSlate,
    '--achery-color-onWoad': vars.color.onWoad,
    '--achery-color-onPlum': vars.color.onPlum,
    '--achery-color-onMauve': vars.color.onMauve,
    '--achery-color-metal': vars.color.metal,
    '--achery-color-success': vars.color.success,
    '--achery-color-warn': vars.color.warn,
    '--achery-color-danger': vars.color.danger,
    '--achery-color-dangerFill': vars.color.dangerFill,
    '--achery-color-onDanger': vars.color.onDanger,
    '--achery-color-info': vars.color.info,
    '--achery-color-selectionBg': vars.color.selectionBg,
    '--achery-color-selectionFg': vars.color.selectionFg,
    // Font
    '--achery-font-display': vars.font.display,
    '--achery-font-body': vars.font.body,
    '--achery-font-mono': vars.font.mono,
    // Space
    '--achery-space-sp1': vars.space.sp1,
    '--achery-space-sp2': vars.space.sp2,
    '--achery-space-sp3': vars.space.sp3,
    '--achery-space-sp4': vars.space.sp4,
    '--achery-space-sp5': vars.space.sp5,
    '--achery-space-sp6': vars.space.sp6,
    '--achery-space-sp7': vars.space.sp7,
    '--achery-space-sp8': vars.space.sp8,
    '--achery-space-sp9': vars.space.sp9,
  },
})

// The browser's own parts (scrollbars, date pickers, selects) follow the theme. AcheryProvider puts these
// attributes on <html> too, which is where the page's scrollbar reads it.
globalStyle('[data-achery-root][data-theme="light"]', { colorScheme: 'light' })
globalStyle('[data-achery-root][data-theme="dark"]', { colorScheme: 'dark' })

// Reduced motion: everything timed with the duration tokens (transitions, dialogs, toasts, tooltips) happens at
// once. Not zero, so the animationend events Radix waits for before unmounting still fire. The loading spinner keeps
// turning, since it says something is happening; Skeleton and ProgressBar handle their own timings.
globalStyle('[data-achery-root][data-theme]', {
  '@media': {
    '(prefers-reduced-motion: reduce)': {
      vars: {
        [vars.duration.fast]: '0.01ms',
        [vars.duration.base]: '0.01ms',
        [vars.duration.slow]: '0.01ms',
      },
    },
  },
})

globalStyle('[data-achery-root]', {
  boxSizing: 'border-box',
  fontFamily: vars.font.body,
  lineHeight: 1.45,
  color: vars.color.fg,
  background: vars.color.bg,
  WebkitFontSmoothing: 'antialiased',
  textRendering: 'optimizeLegibility',
})

// The base text size. `AcheryProvider` marks <html> too, for what opens over the page, and the size there is what every
// rem is worked out from: it has to stay the person's own. So <body> has the base in its place, and gives way to any size
// an app sets on it.
const base = '[data-achery-root]:where(:not(html)), :where(html[data-achery-root] > body)'
globalStyle(base, { fontSize: rem(14) })

globalStyle('[data-achery-root] *, [data-achery-root] *::before, [data-achery-root] *::after', {
  boxSizing: 'inherit',
})

// Reset UA button/input/select/textarea colour so they inherit the theme fg
// rather than the OS "ButtonText" system colour.
// Reset UA colour on bare/unstyled form elements. Exclude elements that already
// carry a class (e.g. Button, Input recipes) so their own color declarations win.
globalStyle('[data-achery-root] button:not([class]), [data-achery-root] input:not([class]), [data-achery-root] select:not([class]), [data-achery-root] textarea:not([class])', {
  color: 'inherit',
  fontFamily: 'inherit',
})

globalStyle('[data-achery-root] ::selection', {
  background: vars.color.selectionBg,
  color: vars.color.selectionFg,
})

// Prose links. Links styled as buttons (Button href, buttonClassName) are excluded: these selectors
// outrank the Button's single-class styles and would repaint its text and add an underline.
globalStyle(`[data-achery-root] a:not(.${buttonMarker})`, {
  color: vars.color.fg,
  textDecoration: 'underline',
  textDecorationThickness: '1px',
  textUnderlineOffset: '3px',
  textDecorationColor: vars.color.accent,
})

globalStyle(`[data-achery-root] a:not(.${buttonMarker}):hover`, {
  color: vars.color.accent,
  textDecorationColor: vars.color.fg,
})

globalStyle('[data-achery-root] hr', {
  border: 0,
  borderTop: `1px solid ${vars.color.rule}`,
  margin: `${vars.space.sp8} 0`,
})

// ---------------------------------------------------------------------------
// Coarse-pointer (touch) layer — always on for touch/mobile surfaces.
//
// Spec: base type 14 → 16px; every interactive element gets a 44px minimum
// hit area via padding/min-size only. Visual marks stay compact; the *target*
// grows. Hairlines, square corners, and stamp shadows are unchanged.
// ---------------------------------------------------------------------------

globalStyle(base, {
  '@media': {
    '(pointer: coarse)': {
      fontSize: rem(16),
    },
  },
})

// Buttons, links, inputs, selects, and any element with a role that implies
// interactivity all get the 44px floor on coarse pointers.
globalStyle(
  [
    '[data-achery-root] button',
    '[data-achery-root] a',
    '[data-achery-root] input',
    '[data-achery-root] select',
    '[data-achery-root] textarea',
    '[data-achery-root] [role="button"]',
    '[data-achery-root] [role="checkbox"]',
    '[data-achery-root] [role="radio"]',
    '[data-achery-root] [role="tab"]',
    '[data-achery-root] [role="menuitem"]',
    '[data-achery-root] [role="option"]',
    '[data-achery-root] [role="switch"]',
  ].join(', '),
  {
    '@media': {
      '(pointer: coarse)': {
        minHeight: '44px',
        minWidth: '44px',
      },
    },
  },
)
