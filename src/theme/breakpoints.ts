import { em } from './rem'

// Where the web patterns change layout, from the design system's "Web patterns". A plain module (not .css.ts), so
// styles and components read the same numbers.

/** Below this a window is a phone's: one column, 16px padding and text, menus as sheets. */
export const PHONE_WIDTH = 600
/** From this up, navigation shows beside the content and side panels sit beside it. */
export const WIDE_WIDTH = 900

// In em, so they follow the text size a person has set: text twice as large gets the layout of a window half as wide,
// which is what zooming does. At the default size they are the widths above.
// .98 rather than a whole pixel less: a zoomed window can be 599.5px wide
export const PHONE = `(max-width: ${em(PHONE_WIDTH - 0.02)})`
export const BELOW_WIDE = `(max-width: ${em(WIDE_WIDTH - 0.02)})`
export const WIDE = `(min-width: ${em(WIDE_WIDTH)})`
/** Where `AppBar` and `Sidebar` outside `AppShell` change, the other side of `useIsDesktop`. */
export const BELOW_DESKTOP = `(max-width: ${em(767.98)})`
/**
 * A phone with very large text. 288px at the default size, which no phone is, so nothing here shows unless the text is
 * larger: single lines may wrap, and rows may stack.
 */
export const CRAMPED = `(max-width: ${em(288)})`
export const COARSE = '(pointer: coarse)'
