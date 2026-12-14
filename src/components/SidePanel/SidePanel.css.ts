import { style } from '@vanilla-extract/css'
import { vars } from '../../theme/vars.css'

/** Below this viewport width a side panel opens as a full-width sheet over the content. */
export const SHEET_BREAKPOINT = 720

export const panel = style({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  minHeight: 0,
  background: vars.color.surface,
  color: vars.color.fg,
  fontFamily: vars.font.body,
  borderLeft: `1px solid ${vars.color.border}`,
  '@media': {
    [`(max-width: ${SHEET_BREAKPOINT - 1}px)`]: {
      position: 'fixed',
      inset: 0,
      zIndex: 40,
      width: '100% !important',
      borderLeft: 'none',
    },
  },
})

// The panel's edge is on its inner side: `side="left"` panels draw it on the right
export const panelLeft = style({
  borderLeft: 'none',
  borderRight: `1px solid ${vars.color.border}`,
})

export const head = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  minHeight: '44px',
  padding: `0 ${vars.space.sp3} 0 ${vars.space.sp6}`,
  borderBottom: `1px solid ${vars.color.border}`,
  flexShrink: 0,
})

export const title = style({
  flex: '1 1 auto',
  margin: 0,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: '16px',
  lineHeight: 1.2,
  letterSpacing: '-0.02em',
  color: vars.color.fg,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const body = style({
  flex: '1 1 auto',
  minHeight: 0,
  overflow: 'auto',
  padding: vars.space.sp6,
  fontSize: '13px',
})

export const bodyFlush = style({
  padding: 0,
})

export const foot = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp4,
  padding: `${vars.space.sp4} ${vars.space.sp6}`,
  borderTop: `1px solid ${vars.color.borderMute}`,
  flexShrink: 0,
})
