import { palette } from './palette'

import { accentColors } from './accents'

// Text on each accent family's fill (`on-<accent>`): light mode reads the base fill, dark the `-light` step.
const onAccents = (mode: 'fg' | 'fgDark') => ({
  onTerracotta: accentColors.terracotta[mode],
  onRust: accentColors.rust[mode],
  onOchre: accentColors.ochre[mode],
  onAmber: accentColors.amber[mode],
  onBlush: accentColors.blush[mode],
  onMoss: accentColors.moss[mode],
  onFern: accentColors.fern[mode],
  onVerdigris: accentColors.verdigris[mode],
  onSlate: accentColors.slate[mode],
  onWoad: accentColors.woad[mode],
  onPlum: accentColors.plum[mode],
  onMauve: accentColors.mauve[mode],
})

/** The metals' raw steps, for decoration only. `metal` (the theme's chosen metal) is usually what you want. */
const metalSteps = {
  gold: palette.gold,
  goldDeep: palette.goldDeep,
  goldLight: palette.goldLight,
  silverLight: palette.silverLight,
  silverDeep: palette.silverDeep,
}

export const lightTokens = {
  bg: palette.paper,
  bg2: palette.paperWarm,
  bgSunken: palette.paperToasted,
  surface: '#fdfaf3',
  surface2: palette.paperWarm,

  fg: palette.ink,
  fg2: '#4a463c',
  fg3: '#5c584d',
  // Decoration and 24px+ text only: below 4.5:1 on the paper grounds
  fgMute: '#8a8576',

  border: palette.ink,
  border2: '#6e6a5e',
  borderMute: '#b8ad94',
  rule: palette.inkDeep,

  accent: palette.terracotta,
  // Always the accent's on-<accent> token; a project that sets accent sets this with it
  accentFg: accentColors.terracotta.fg,
  accent2: palette.moss,
  accent3: palette.plum,

  success: palette.success,
  warn: palette.ochre,
  danger: palette.rust,
  // A danger button's fill: the same deep red in both themes, so it can't be mistaken for a coral accent.
  // Always with a `border` edge. `danger` is for error text and marks.
  dangerFill: palette.rust,
  onDanger: palette.paper,
  info: palette.plumMid,

  selectionBg: palette.ochre,
  selectionFg: palette.ink,

  ...onAccents('fg'),
  // Decoration only (hairlines, rules, ornament): the default silver; data-metal / accentMetal switch it
  metal: palette.silverDeep,

  ...metalSteps,
} as const

export const darkTokens = {
  bg: palette.inkDeep,
  bg2: '#1f1d18',
  bgSunken: '#0c0b08',
  surface: '#26241e',
  surface2: '#2d2a23',

  fg: palette.cream,
  fg2: '#b8ad94',
  fg3: '#9a9483',
  // Decoration and 24px+ text only
  fgMute: '#6e6a5e',

  border: palette.cream,
  border2: '#8a8576',
  borderMute: '#4a463c',
  rule: palette.cream,

  accent: palette.terracottaLight,
  accentFg: accentColors.terracotta.fgDark,
  accent2: palette.mossLight,
  accent3: palette.plumLight,

  success: palette.success,
  warn: palette.ochre,
  // Error text in dark: 6.1:1 on bg, 4.7:1 on surface2. Errors always carry a word or icon too.
  danger: palette.rustLight,
  dangerFill: palette.rust,
  onDanger: palette.cream,
  info: palette.plumMid,

  selectionBg: palette.mossLight,
  selectionFg: palette.inkDeep,

  ...onAccents('fgDark'),
  metal: palette.silver,

  ...metalSteps,
  // In dark mode, gilt is bumped to gold-light so it stays legible on dark paper
  goldDeep: palette.goldLight,
  silverDeep: palette.silverLight,
} as const

export type SemanticTokens = typeof lightTokens | typeof darkTokens
