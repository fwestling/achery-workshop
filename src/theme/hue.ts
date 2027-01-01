import type { AccentColor } from '../types/theme'

/** An accent's fill in the current theme, whatever the app's own accent is. */
export const hueVar = (name: AccentColor) => `var(--achery-hue-${name})`
/** The text or mark that goes on it. */
export const hueTextVar = (name: AccentColor) => `var(--achery-hue-${name}-fg)`
/** "verdigris" → "Verdigris" */
export const accentLabel = (name: AccentColor) => name.charAt(0).toUpperCase() + name.slice(1)
