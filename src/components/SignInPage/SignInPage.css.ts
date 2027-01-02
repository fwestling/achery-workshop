import { style } from '@vanilla-extract/css'
import { eyebrowLabel } from '../../theme/typeStyles'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const page = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 'var(--achery-shell-height, 100vh)',
  padding: `${vars.space.sp9} ${vars.space.sp8}`,
  background: vars.color.bg,
  color: vars.color.fg,
  fontFamily: vars.font.body,
  textAlign: 'center',
})

export const maker = style({ ...eyebrowLabel, margin: '0 0 22px', color: vars.color.fg2 })

export const glyph = style({ color: vars.color.accent })

export const name = style({
  margin: `14px 0 ${vars.space.sp4}`,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(26),
  lineHeight: 1.2,
})

// Broken evenly, so a short pitch doesn't leave one word on its second line
export const pitch = style({ maxWidth: rem(290), margin: 0, fontSize: rem(16), lineHeight: 1.45, color: vars.color.fg2, textWrap: 'balance' })

export const reason = style({
  maxWidth: rem(290),
  margin: `${vars.space.sp7} 0 0`,
  paddingTop: '18px',
  borderTop: `1px solid ${vars.color.borderMute}`,
  fontSize: rem(16),
  lineHeight: 1.45,
})

export const actions = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: vars.space.sp5,
  width: rem(240),
  maxWidth: '100%',
  marginTop: vars.space.sp8,
  textAlign: 'left',
})

export const cancel = style({ justifySelf: 'center' })

export const note = style({ margin: 0, fontSize: rem(14), color: vars.color.fg2, textAlign: 'center' })
