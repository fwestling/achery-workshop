import { style } from '@vanilla-extract/css'
import { eyebrowLabel } from '../../theme/typeStyles'
import { CRAMPED } from '../../theme/breakpoints'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const section = style({ marginTop: '26px', fontFamily: vars.font.body, color: vars.color.fg })

export const head = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp5,
  minHeight: '20px',
  marginBottom: vars.space.sp2,
  '@media': { [CRAMPED]: { flexWrap: 'wrap' } },
})

export const title = style({ ...eyebrowLabel, margin: 0, lineHeight: 1.2, color: vars.color.fg2 })

export const line = style({ flex: 1, minWidth: vars.space.sp5, borderTop: `1px solid ${vars.color.borderMute}` })

export const count = style({ fontFamily: vars.font.mono, fontSize: rem(12), color: vars.color.fg3 })

export const caption = style({ margin: `0 0 ${vars.space.sp2}`, fontSize: rem(14), color: vars.color.fg2 })
