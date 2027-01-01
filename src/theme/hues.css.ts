import { globalStyle } from '@vanilla-extract/css'
import { accentColors } from '../tokens/accents'

// Every accent as it looks in the nearest theme (its light step in dark mode), whichever one the app is using. For
// things that carry a hue of their own: a badge's dot, a status, the accent picker.
for (const theme of ['light', 'dark'] as const) {
  globalStyle(`[data-achery-root][data-theme="${theme}"]`, {
    vars: Object.fromEntries(
      Object.entries(accentColors).flatMap(([name, c]) => [
        [`--achery-hue-${name}`, theme === 'dark' ? c.light : c.main],
        [`--achery-hue-${name}-fg`, theme === 'dark' ? c.fgDark : c.fg],
      ]),
    ),
  })
}
