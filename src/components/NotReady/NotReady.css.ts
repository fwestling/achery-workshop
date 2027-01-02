import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const page = style({ display: 'grid', gap: vars.space.sp7 })

export const underTitle = style({ marginTop: vars.space.sp8 })

// Over the skeleton's own height, whichever stylesheet comes first
export const heading = style({ selectors: { '&&': { height: rem(34) } } })

export const line = style({ selectors: { '&&': { height: rem(18) } } })

export const section = style({ padding: `${vars.space.sp4} 0` })
