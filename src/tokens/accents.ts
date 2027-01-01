import { palette } from './palette'
import type { AccentColor, Metal } from '../types/theme'

export type { AccentColor, Metal }

/**
 * Each accent's fills and the text that sits on them. `fg` is the accent's `on-<accent>` token in light mode
 * (text on `main`); `fgDark` is the same token in dark mode (text on `light`). Every pair is 4.5:1 or more.
 * Terracotta, ochre and copper take ink-deep in both themes; the rest take paper in light and ink-deep in dark.
 */
export const accentColors: Record<AccentColor, {
  readonly main: string
  readonly light: string
  readonly deep: string
  readonly fg: string
  readonly fgDark: string
}> = {
  terracotta: {
    main: palette.terracotta,
    light: palette.terracottaLight,
    deep: palette.terracottaDeep,
    fg: palette.inkDeep,
    fgDark: palette.inkDeep,
  },
  moss: {
    main: palette.moss,
    light: palette.mossLight,
    deep: palette.mossDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  plum: {
    main: palette.plum,
    light: palette.plumLight,
    deep: palette.plumDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  ochre: {
    main: palette.ochre,
    light: palette.ochreLight,
    deep: palette.ochreDeep,
    fg: palette.inkDeep,
    fgDark: palette.inkDeep,
  },
  rust: {
    main: palette.rust,
    light: palette.rustLight,
    deep: palette.rustDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  // Deprecated as an accent: copper is now a metal. Kept so apps and stored preferences that pick it still work.
  copper: {
    main: palette.copper,
    light: palette.copperLight,
    deep: palette.copperDeep,
    fg: palette.inkDeep,
    fgDark: palette.inkDeep,
  },
  slate: {
    main: palette.slate,
    light: palette.slateLight,
    deep: palette.slateDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  woad: {
    main: palette.woad,
    light: palette.woadLight,
    deep: palette.woadDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  verdigris: {
    main: palette.verdigris,
    light: palette.verdigrisLight,
    deep: palette.verdigrisDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  mauve: {
    main: palette.mauve,
    light: palette.mauveLight,
    deep: palette.mauveDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  amber: {
    main: palette.amber,
    light: palette.amberLight,
    deep: palette.amberDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  fern: {
    main: palette.fern,
    light: palette.fernLight,
    deep: palette.fernDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  blush: {
    main: palette.blush,
    light: palette.blushLight,
    deep: palette.blushDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
  // Legacy alias of moss (palette.olive* are moss's values)
  olive: {
    main: palette.olive,
    light: palette.oliveLight,
    deep: palette.oliveDeep,
    fg: palette.paper,
    fgDark: palette.inkDeep,
  },
} as const

/** Every accent that renders, including ones no longer offered. Use it to check a stored choice. */
export const accentColorNames = Object.keys(accentColors) as AccentColor[]

/**
 * The accents to offer in a picker, in order. Leaves out rust (it reads as danger), copper (a metal) and olive
 * (moss's old name): those three still render for anyone who already chose them.
 */
export const pickableAccents = [
  'terracotta', 'amber', 'ochre', 'moss', 'fern', 'verdigris', 'slate', 'woad', 'plum', 'mauve', 'blush',
] as const satisfies readonly AccentColor[]

/**
 * The metal each accent pairs with, for decoration (hairlines, rules, ornament). Warm accents take silver,
 * cool and deep ones gold, verdigris and fern copper. The theme providers use this unless an app sets `metal`.
 */
export const accentMetal: Record<AccentColor, Metal> = {
  terracotta: 'silver',
  ochre: 'silver',
  amber: 'silver',
  blush: 'silver',
  copper: 'silver',
  slate: 'gold',
  woad: 'gold',
  plum: 'gold',
  mauve: 'gold',
  moss: 'gold',
  olive: 'gold',
  rust: 'gold',
  verdigris: 'copper',
  fern: 'copper',
}

/**
 * Each metal's colour per theme: the `-deep` step on paper, the base step on dark grounds. Decoration only:
 * never text, fills, control borders or focus rings.
 */
export const metalColors: Record<Metal, { readonly light: string; readonly dark: string }> = {
  gold: { light: palette.goldDeep, dark: palette.gold },
  silver: { light: palette.silverDeep, dark: palette.silver },
  copper: { light: palette.copperDeep, dark: palette.copper },
}

export const metalNames = Object.keys(metalColors) as Metal[]
