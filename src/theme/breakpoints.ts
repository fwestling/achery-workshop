// Where the web patterns change layout, from the design system's "Web patterns". A plain module (not .css.ts), so
// styles and components read the same numbers.

/** Below this a window is a phone's: one column, 16px padding and text, menus as sheets. */
export const PHONE_WIDTH = 600
/** From this up, navigation shows beside the content and side panels sit beside it. */
export const WIDE_WIDTH = 900

// .98 rather than a whole pixel less: a zoomed window can be 599.5px wide
export const PHONE = `(max-width: ${PHONE_WIDTH - 0.02}px)`
export const BELOW_WIDE = `(max-width: ${WIDE_WIDTH - 0.02}px)`
export const WIDE = `(min-width: ${WIDE_WIDTH}px)`
export const COARSE = '(pointer: coarse)'
