import { typeStyles } from '../tokens/typography'
import { rem } from './rem'
import { vars } from './vars.css'

// Shared type rules as vanilla-extract style objects. A plain module (not .css.ts) so component .css.ts files
// can spread them into their own styles.

/**
 * The `control` type style: every button, tab, segmented-control and menu label. 13px, 600, 0.01em, sentence
 * case (labels are written in sentence case; nothing here uppercases them), 14px on coarse pointers.
 */
export const controlLabel = {
  fontFamily: vars.font.body,
  fontSize: rem(typeStyles.control.fontSize),
  fontWeight: typeStyles.control.fontWeight,
  letterSpacing: typeStyles.control.letterSpacing,
  lineHeight: typeStyles.control.lineHeight,
  textTransform: 'none',
  '@media': {
    '(pointer: coarse)': { fontSize: rem(typeStyles.control.fontSizeCoarse) },
  },
} as const

/**
 * The `eyebrow` type style: the only uppercase text, for eyebrows, table headers and status pills.
 * 12px, 600, 0.06em.
 */
export const eyebrowLabel = {
  fontFamily: vars.font.body,
  fontSize: rem(typeStyles.eyebrow.fontSize),
  fontWeight: typeStyles.eyebrow.fontWeight,
  letterSpacing: typeStyles.eyebrow.letterSpacing,
  textTransform: typeStyles.eyebrow.textTransform,
} as const
