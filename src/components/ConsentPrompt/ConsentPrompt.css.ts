import { style } from '@vanilla-extract/css'
import { PHONE } from '../../theme/breakpoints'
import { vars } from '../../theme/vars.css'

export const dialog = style({ selectors: { '&&': { maxWidth: '440px' } } })
export const text = style({ display: 'grid', gap: vars.space.sp5 })
export const answer = style({ minWidth: '116px', '@media': { [PHONE]: { flex: 1 } } })
