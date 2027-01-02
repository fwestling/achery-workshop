// Sizes that follow the text size a person has set in their browser. The design system's sizes are in px at the
// browser's default, 16px, so they are written that way and turned into rem. A plain module (not .css.ts), so styles and
// components share it.
//
// In rem: font sizes, and the widths of things that hold text. Not in rem: borders, spacing, glyphs, touch targets, and
// initials inside a fixed square.

const DEFAULT = 16

/** A size in px at the browser's default text size: `rem(14)` is `0.875rem`. */
export const rem = (px: number | `${number}px`) => `${(typeof px === 'number' ? px : parseFloat(px)) / DEFAULT}rem`

/**
 * The height of a control that holds one line: `px`, until text of a larger size needs more. `text` is what the line
 * needs at the default size.
 */
export const fits = (px: number, text: number) => `max(${px}px, ${rem(text)})`

/** A window's width in a media query. In em it follows the text size, so large text gets the narrower layout, as zooming does. */
export const em = (px: number) => `${px / DEFAULT}em`

/** How much larger than the default the text is, for sizes worked out in script. */
export const textScale = () => (typeof window === 'undefined' ? 1 : parseFloat(getComputedStyle(document.documentElement).fontSize) / DEFAULT || 1)
