import { globalStyle, style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const text = style({ display: 'grid', gap: vars.space.sp5 })
globalStyle(`${text} > p`, { margin: 0 })

/** The same width for both, so neither stands out. */
export const answer = style({ minWidth: rem(116) })
