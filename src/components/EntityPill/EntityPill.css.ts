import { recipe } from '@vanilla-extract/recipes'
import { style } from '@vanilla-extract/css'
import { fits, rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'
import { palette } from '../../tokens/palette'

const toneBorders: Record<string, string> = {
  moss:    palette.moss,
  rust:    palette.rust,
  ochre:   palette.ochre,
  plum:    palette.plum,
  copper:  palette.copper,
  neutral: vars.color.border,
}

export const pill = recipe({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    borderRadius: vars.radius.none,
    background: vars.color.bg,
    border: `1px solid ${vars.color.border}`,
    padding: '0 8px 0 0',
    overflow: 'hidden',
    fontFamily: vars.font.body,
    color: vars.color.fg,
    textDecoration: 'none',
    cursor: 'default',
    transition: `background ${vars.duration.fast} ${vars.ease.out}`,
    outline: 'none',
    selectors: {
      // With `href` the pill is an <a>: beat the theme's prose-link rule (0,2,1; 0,3,1 on hover) with a
      // doubled class, or it underlines the label and recolours it
      '[data-achery-root] &&, [data-achery-root] &&:hover': {
        color: vars.color.fg,
        textDecoration: 'none',
      },
    },
  },
  variants: {
    tone: {
      moss:    { borderColor: toneBorders.moss },
      rust:    { borderColor: toneBorders.rust },
      ochre:   { borderColor: toneBorders.ochre },
      plum:    { borderColor: toneBorders.plum },
      copper:  { borderColor: toneBorders.copper },
      neutral: { borderColor: toneBorders.neutral },
    },
    size: {
      sm: { height: fits(22, 18) },
      md: { height: fits(28, 20) },
    },
    interactive: {
      true: {
        cursor: 'pointer',
        selectors: {
          '&:hover': { background: vars.color.bgSunken },
          '&:focus-visible': {
            outline: `2px solid ${vars.color.accent}`,
            outlineOffset: '1px',
          },
        },
      },
      false: {},
    },
  },
  defaultVariants: {
    tone: 'neutral',
    size: 'md',
    interactive: false,
  },
})

export const label = style({
  fontFamily: vars.font.body,
  color: 'inherit',
  lineHeight: 1,
})

export const labelSm = style([label, {
  fontSize: rem(12),
}])

export const labelMd = style([label, {
  fontSize: rem(13),
}])

// --- The mention: an inline reference to a page, person or record inside prose and lists. The label is
// fg (it's the most-read text on a document page); the accent is a non-text cue only: a 2px underline
// (3:1 or more against the page) over a 10% tint, 18% on hover. ---

export const mention = style({
  display: 'inline-flex',
  alignItems: 'baseline',
  gap: '0.25em',
  padding: '0 0.2em',
  font: 'inherit',
  fontWeight: 500,
  color: vars.color.fg,
  background: `color-mix(in srgb, ${vars.color.accent} 10%, transparent)`,
  border: 'none',
  borderBottom: `2px solid ${vars.color.accent}`,
  borderRadius: 0,
  textDecoration: 'none',
  cursor: 'pointer',
  outline: 'none',
  selectors: {
    // Beat the theme's prose-link rule (0,2,1; 0,3,1 on hover) with a doubled class
    '[data-achery-root] &&, [data-achery-root] &&:hover': {
      color: vars.color.fg,
      textDecoration: 'none',
    },
    '&:hover': { background: `color-mix(in srgb, ${vars.color.accent} 18%, transparent)` },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
})

export const mentionStatic = style({ cursor: 'default' })

// A mention whose target doesn't exist yet
export const mentionMissing = style({
  borderBottomStyle: 'dashed',
  color: vars.color.fg2,
  selectors: {
    '[data-achery-root] &&, [data-achery-root] &&:hover': { color: vars.color.fg2 },
  },
})

export const mentionGlyph = style({
  width: '0.9em',
  height: '0.9em',
  alignSelf: 'center',
  color: vars.color.fg2,
  flex: 'none',
})
