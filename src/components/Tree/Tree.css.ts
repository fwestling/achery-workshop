import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

/** The row's depth (0 for the top level), set inline on the row; indents it 16px per level */
export const DEPTH_PROPERTY = '--achery-tree-depth'
const depth = `var(${DEPTH_PROPERTY}, 0)`

export const tree = style({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  fontFamily: vars.font.body,
  fontSize: rem(13),
  color: vars.color.fg,
})

export const group = style({
  listStyle: 'none',
  margin: 0,
  padding: 0,
})

// The <li role="treeitem">: takes focus; the visible row is its first child
export const item = style({
  outline: 'none',
})

export const row = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp2,
  minHeight: '32px',
  padding: `0 ${vars.space.sp3} 0 calc(${vars.space.sp3} + ${depth} * 16px)`,
  color: vars.color.fg,
  cursor: 'pointer',
  position: 'relative',
  userSelect: 'none',
  selectors: {
    '&:hover': { background: vars.color.bg2 },
    [`${item}:focus-visible > &`]: {
      background: vars.color.bg2,
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '-2px',
    },
    [`${item}[aria-selected="true"] > &`]: {
      background: vars.color.surface2,
      fontWeight: 600,
      boxShadow: `inset 3px 0 0 0 ${vars.color.accent}`,
    },
  },
  '@media': {
    '(pointer: coarse)': { minHeight: '44px' },
  },
})

const iconBox = {
  width: '24px',
  height: '24px',
  flex: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  '@media': {
    '(pointer: coarse)': { width: '44px', height: '44px' },
  },
} as const

export const chevron = style({
  ...iconBox,
  padding: 0,
  border: 'none',
  background: 'none',
  color: vars.color.fg2,
  cursor: 'pointer',
  selectors: {
    [`${item}[aria-selected="true"] > ${row} &`]: { color: vars.color.fg },
    '&:hover': { color: vars.color.fg },
  },
})

export const chevronSpacer = style(iconBox)

export const glyph = style({
  width: '16px',
  height: '16px',
  flex: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: vars.color.fg2,
  selectors: {
    [`${item}[aria-selected="true"] > ${row} &`]: { color: vars.color.fg },
  },
})

export const label = style({
  flex: '1 1 auto',
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

// Actions show on hover, on focus within the row, and on the selected row; always on coarse pointers.
// Opacity, not display, so revealing them never reflows the label.
export const actions = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  flex: 'none',
  opacity: 0,
  selectors: {
    [`${row}:hover &, ${item}:focus-within > ${row} &, ${item}[aria-selected="true"] > ${row} &`]: { opacity: 1 },
  },
  '@media': {
    '(pointer: coarse)': { opacity: 1 },
  },
})

export const actionButton = style({
  ...iconBox,
  padding: 0,
  border: '1px solid transparent',
  background: 'transparent',
  color: vars.color.fg2,
  cursor: 'pointer',
  outline: 'none',
  selectors: {
    '&:hover, &:focus-visible, &[data-state="open"]': {
      background: vars.color.surface,
      borderColor: vars.color.border2,
      color: vars.color.fg,
    },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '1px' },
    [`${item}[aria-selected="true"] > ${row} &`]: { color: vars.color.fg },
  },
})
