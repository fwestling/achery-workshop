import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const tableWrapper = style({
  width: '100%',
  border: `1px solid ${vars.color.border}`,
})

export const tableScroll = style({
  overflowX: 'auto',
  borderBottom: `1px solid ${vars.color.borderMute}`,
})

export const table = style({
  width: '100%',
  borderCollapse: 'collapse',
  fontVariantNumeric: 'tabular-nums',
})

// 32px rows at 13px, rather than 40px at 14px
export const tableDense = style({})

export const thead = style({
  background: vars.color.bg2,
  borderBottom: `1px solid ${vars.color.border}`,
  position: 'sticky',
  top: 0,
  zIndex: 1,
})

export const th = style({
  fontFamily: vars.font.body,
  fontSize: rem(12),
  fontWeight: 600,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: vars.color.fg2,
  padding: `9px ${vars.space.sp6}`,
  textAlign: 'left',
  whiteSpace: 'nowrap',
  userSelect: 'none',
})

export const sortButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.space.sp2,
  padding: 0,
  border: 'none',
  background: 'none',
  font: 'inherit',
  letterSpacing: 'inherit',
  textTransform: 'inherit',
  color: 'inherit',
  cursor: 'pointer',
  outline: 'none',
  selectors: {
    '&:hover, &[data-active]': { color: vars.color.fg },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
    // The header keeps its height on a touch screen; the target fills its padding
    '[data-achery-root] &': { '@media': { '(pointer: coarse)': { margin: '-9px 0' } } },
  },
})

/** A column of numbers: on the right, so their digits line up. */
export const end = style({ selectors: { '&&': { textAlign: 'right' } } })

export const thSelect = style({ width: '38px', padding: `0 0 0 ${vars.space.sp6}`, verticalAlign: 'middle', lineHeight: 0 })
export const tdSelect = style({ width: '38px', padding: `0 0 0 ${vars.space.sp6}`, verticalAlign: 'middle', lineHeight: 0 })
export const thActions = style({ width: '44px', padding: 0 })
export const tdActions = style({ width: '44px', padding: `0 ${vars.space.sp4} 0 0`, textAlign: 'right' })

export const tr = style({
  borderBottom: `1px solid ${vars.color.borderMute}`,
  transition: `background ${vars.duration.fast} ${vars.ease.out}`,
  selectors: {
    '&:hover': {
      background: vars.color.bg2,
    },
    '&:last-child': {
      borderBottom: 'none',
    },
    '&[data-selected="true"]': {
      background: vars.color.surface2,
      boxShadow: `inset 3px 0 0 ${vars.color.accent}`,
    },
  },
})

export const link = style({
  fontWeight: 600,
  outline: 'none',
  selectors: {
    '[data-achery-root] &&': { color: 'inherit', textDecoration: 'none' },
    [`[data-achery-root] ${tr}:hover &&`]: { textDecoration: 'underline', textDecorationThickness: '1px', textDecorationColor: vars.color.accent, textUnderlineOffset: '3px' },
    '&:focus-visible': { outline: `2px solid ${vars.color.accent}`, outlineOffset: '2px' },
  },
})

export const td = style({
  fontFamily: vars.font.body,
  fontSize: rem(14),
  color: vars.color.fg,
  padding: `9px ${vars.space.sp6}`,
  verticalAlign: 'middle',
  selectors: {
    [`${tableDense} &`]: {
      fontSize: rem(13),
      paddingTop: '6px',
      paddingBottom: '6px',
    },
  },
})

export const tdMono = style([td, {
  fontFamily: vars.font.mono,
  fontSize: rem(12),
  color: vars.color.fg2,
  selectors: {
    [`${tableDense} &`]: {
      fontSize: rem(12),
    },
  },
}])

export const toolbar = style({
  padding: `${vars.space.sp4} ${vars.space.sp6}`,
  borderBottom: `1px solid ${vars.color.border}`,
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
})

export const emptyState = style({
  textAlign: 'center',
  padding: `${vars.space.sp10} ${vars.space.sp8}`,
  fontFamily: vars.font.body,
  fontSize: rem(13),
  color: vars.color.fg3,
})

/** An `EmptyState` or `ErrorState`, which is laid out from the left. */
export const message = style({ padding: `0 ${vars.space.sp6} ${vars.space.sp7}` })
export const messageCell = style({ padding: 0 })

// ─── As rows, on a phone ──────────────────────────────────────────────────────

export const rowsWrapper = style({ width: '100%' })
export const skeletonRow = style({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  minHeight: '56px',
  borderBottom: `1px solid ${vars.color.borderMute}`,
  selectors: { '&:last-child': { borderBottom: 'none' } },
})

export const pagination = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space.sp5,
  padding: `${vars.space.sp4} ${vars.space.sp6}`,
  borderTop: `1px solid ${vars.color.borderMute}`,
  fontFamily: vars.font.body,
  fontSize: rem(13),
  color: vars.color.fg3,
})

export const paginationControls = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp2,
  flex: 1,
  justifyContent: 'center',
})

export const pageButton = style({
  fontFamily: vars.font.body,
  fontSize: rem(13),
  color: vars.color.fg2,
  background: 'none',
  border: 'none',
  borderRadius: '3px',
  padding: `2px 6px`,
  cursor: 'pointer',
  minWidth: '28px',
  textAlign: 'center',
  lineHeight: 1,
  selectors: {
    '&:hover:not(:disabled)': {
      background: vars.color.surface,
      color: vars.color.fg,
    },
    '&:disabled': {
      opacity: 0.3,
      cursor: 'default',
    },
  },
})

export const pageNavButton = style([pageButton, {
  fontSize: rem(16),
  minWidth: '28px',
  color: vars.color.fg3,
}])

// The current page: surface2 and an accent bar under ink at weight 600
export const pageButtonActive = style([pageButton, {
  background: vars.color.surface2,
  color: vars.color.fg,
  fontWeight: 600,
  boxShadow: `inset 0 -3px 0 ${vars.color.accent}`,
}])

export const paginationEllipsis = style({
  fontFamily: vars.font.body,
  fontSize: rem(12),
  color: vars.color.fg3,
  padding: `2px 2px`,
  userSelect: 'none',
})

export const pageSizeSelect = style({
  fontFamily: vars.font.body,
  fontSize: rem(12),
  color: vars.color.fg2,
  background: vars.color.bg,
  border: `1px solid ${vars.color.border}`,
  borderRadius: '3px',
  padding: `2px ${vars.space.sp3}`,
  cursor: 'pointer',
  selectors: {
    '&:hover': {
      borderColor: vars.color.fg3,
    },
  },
})
