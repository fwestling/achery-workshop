import { globalStyle } from '@vanilla-extract/css'
import { vars } from './vars.css'
import { accentColors, metalColors } from '../tokens/accents'

// Each accent's light-mode fill (main) and dark-mode fill (light), with the text that sits on each — from the
// token module shared with achery-ui/native, so web and native never drift.
for (const [name, entry] of Object.entries(accentColors)) {
  globalStyle(
    `[data-achery-root][data-theme="light"][data-accent="${name}"]`,
    {
      vars: {
        [vars.color.accent]: entry.main,
        [vars.color.accentFg]: entry.fg,
      },
    },
  )
  globalStyle(
    `[data-achery-root][data-theme="dark"][data-accent="${name}"]`,
    {
      vars: {
        [vars.color.accent]: entry.light,
        [vars.color.accentFg]: entry.fgDark,
      },
    },
  )
}

// The project's metal (data-metal on the root): decoration only. Its -deep step on paper, the base step on dark.
for (const [name, entry] of Object.entries(metalColors)) {
  globalStyle(`[data-achery-root][data-theme="light"][data-metal="${name}"]`, {
    vars: { [vars.color.metal]: entry.light },
  })
  globalStyle(`[data-achery-root][data-theme="dark"][data-metal="${name}"]`, {
    vars: { [vars.color.metal]: entry.dark },
  })
}
