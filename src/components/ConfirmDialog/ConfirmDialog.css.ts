import { globalStyle, style } from '@vanilla-extract/css'
import { PHONE } from '../../theme/breakpoints'
import { vars } from '../../theme/vars.css'
import { buttonMarker } from '../Button/buttonMarker.css'

/** What goes, what stays: a short paragraph each. */
export const message = style({ display: 'grid', gap: '10px' })
globalStyle(`${message} > p`, { margin: 0 })

/** The failure line, then the buttons. */
export const footer = style({ flex: 1, minWidth: 0, display: 'grid', gap: vars.space.sp5 })

export const buttons = style({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: vars.space.sp4,
  '@media': { [PHONE]: { gap: '10px' } },
})

// On a phone, half the width each. One whose label needs more than half wraps, and both are then full width.
globalStyle(`${buttons} > .${buttonMarker}`, {
  '@media': { [PHONE]: { flex: '1 1 calc(50% - 5px)', minWidth: 'max-content' } },
})

/** Three ways out don't fit side by side. */
export const stacked = style({ display: 'grid', gap: '10px' })

export const dangerText = style({ selectors: { '&&': { color: vars.color.danger } } })
