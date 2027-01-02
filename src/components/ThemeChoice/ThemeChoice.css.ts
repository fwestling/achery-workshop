import { globalStyle, style } from '@vanilla-extract/css'
import { PHONE } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'

export const control = style({ selectors: { '&&': { '@media': { [PHONE]: { display: 'flex', width: '100%' } } } } })

globalStyle(`${control} > button`, {
  minHeight: '34px',
  padding: '0 14px',
  '@media': { [PHONE]: { flex: 1, minHeight: '42px', fontSize: rem(14) } },
})
