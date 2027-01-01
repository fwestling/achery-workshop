import { style } from '@vanilla-extract/css'
import { vars } from '../../theme/vars.css'

export const tour = style({ selectors: { 'button + &': { marginTop: vars.space.sp6 } } })
