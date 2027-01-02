import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const reason = style({ margin: `${vars.space.sp6} 0 0`, fontFamily: vars.font.body, fontSize: rem(16), lineHeight: 1.45, color: vars.color.fg })

export const items = style({ listStyle: 'none', margin: 0, padding: 0, fontSize: rem(16), lineHeight: 1.45 })
export const item = style({ display: 'flex', gap: '11px', padding: `${vars.space.sp3} 0` })
export const itemText = style({ flex: 1, minWidth: 0, overflowWrap: 'break-word' })

/** Filled for what goes, hollow for what stays. The headings say which is which. */
export const square = style({ flexShrink: 0, width: '7px', height: '7px', marginTop: '8px', border: `1px solid ${vars.color.fg2}` })
export const filled = style({ background: vars.color.fg2 })

export const form = style({ marginTop: vars.space.sp7 })
export const field = style({ maxWidth: rem(320), marginTop: vars.space.sp5 })
export const actions = style({ display: 'grid', justifyItems: 'start', gap: vars.space.sp5, marginTop: vars.space.sp7 })
