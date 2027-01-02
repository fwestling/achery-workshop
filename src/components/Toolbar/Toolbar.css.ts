import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'
import { controlLabel } from '../../theme/typeStyles'

export const toolbar = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp5,
  minHeight: '48px',
  padding: `0 ${vars.space.sp6}`,
  background: vars.color.bg,
  borderBottom: `1px solid ${vars.color.border}`,
  fontFamily: vars.font.body,
  minWidth: 0,
})

// A phone: the breadcrumb on a row of its own, the controls on the next, so nothing runs off the edge
export const toolbarCompact = style({
  flexWrap: 'wrap',
  rowGap: vars.space.sp3,
  padding: `${vars.space.sp3} ${vars.space.sp5}`,
})

// The breadcrumb keeps its last item whole and truncates the earlier ones first; it never sits under the
// controls (they don't shrink).
export const crumbNav = style({
  flex: '1 1 auto',
  minWidth: rem(120),
  overflow: 'hidden',
  selectors: {
    [`${toolbarCompact} &`]: { flexBasis: '100%' },
  },
})

export const crumbs = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp3,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  fontSize: rem(13),
  color: vars.color.fg2,
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

export const crumb = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp3,
  // Earlier steps give way first (100× the shrink of the last), down to "A…"; the current page keeps
  // its room and only truncates once they're all at their minimum
  flex: '0 100 auto',
  minWidth: '2.5em',
  overflow: 'hidden',
  selectors: {
    '&:last-child': { flex: '0 1 auto', minWidth: '4ch' },
  },
})

// The narrow form's "…" menu of earlier steps: never shrinks
export const crumbFold = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp3,
  flex: 'none',
})

export const crumbText = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  minWidth: 0,
})

export const crumbLink = style([crumbText, {
  // A 24px target (44px on coarse pointers), however short the text
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '24px',
  color: vars.color.fg2,
  background: 'none',
  border: 'none',
  padding: 0,
  font: 'inherit',
  cursor: 'pointer',
  textDecoration: 'none',
  selectors: {
    // Beat the theme's prose-link rule (0,2,1) with a doubled class
    '[data-achery-root] &&': { color: vars.color.fg2, textDecoration: 'none' },
    '[data-achery-root] &&:hover, &:hover': { color: vars.color.fg, textDecoration: 'underline' },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
  '@media': {
    '(pointer: coarse)': { minHeight: '44px' },
  },
}])

export const crumbCurrent = style([crumbText, {
  color: vars.color.fg,
  fontWeight: 600,
}])

export const crumbSep = style({
  flex: 'none',
  color: vars.color.fg3,
})

export const group = style({
  flex: '0 0 auto',
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
})

export const sep = style({
  width: '1px',
  alignSelf: 'stretch',
  margin: '10px 0',
  background: vars.color.borderMute,
  flex: 'none',
})

// The panel switcher: a segmented control of toggle buttons
export const switcher = style({
  display: 'inline-flex',
  border: `1px solid ${vars.color.border}`,
})

export const panelButton = style({
  ...controlLabel,
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp3,
  minHeight: '32px',
  padding: `0 ${vars.space.sp5}`,
  border: 'none',
  borderRight: `1px solid ${vars.color.border}`,
  background: vars.color.surface,
  color: vars.color.fg,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  outline: 'none',
  selectors: {
    '&:last-child': { borderRight: 'none' },
    '&:hover': { background: vars.color.bg2 },
    '&[aria-pressed="true"]': { background: vars.color.fg, color: vars.color.bg },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '-2px' },
  },
  '@media': {
    '(pointer: coarse)': { minHeight: '44px' },
  },
})

// The trailing chevron on a button that opens a menu
export const menuChevron = style({
  display: 'inline-block',
  flex: 'none',
  width: '7px',
  height: '7px',
  marginLeft: '2px',
  borderRight: '1.5px solid currentColor',
  borderBottom: '1.5px solid currentColor',
  transform: 'translateY(-2px) rotate(45deg)',
})
