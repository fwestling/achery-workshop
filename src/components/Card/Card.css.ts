import { recipe } from '@vanilla-extract/recipes'
import { style } from '@vanilla-extract/css'
import { rem } from '../../theme/rem'
import { vars } from '../../theme/vars.css'

export const card = recipe({
  base: {
    position: 'relative',
    background: vars.color.surface,
    border: `1px solid ${vars.color.border}`,
    borderRadius: vars.radius.none,
    overflow: 'hidden',
  },
  variants: {
    variant: {
      flat: {},
      stamp: {
        boxShadow: vars.shadow.stamp,
      },
      stampLg: {
        boxShadow: vars.shadow.stampLg,
      },
      // For a bounded, infrequent moment (a confirmation, a receipt, one featured card): an accent band with
      // accentFg text over a metal hairline, a surface body. Replaces the retired MaterialCard.
      occasion: {
        boxShadow: vars.shadow.stampLg,
        padding: 0,
      },
    },
    padding: {
      none: { padding: 0 },
      sm: { padding: vars.space.sp5 },
      md: { padding: vars.space.sp6 },
      lg: { padding: vars.space.sp8 },
    },
  },
  defaultVariants: {
    variant: 'flat',
    padding: 'md',
  },
})

// The occasion card's parts. The root takes no padding; the body takes the card's padding size.
export const occasionBand = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp5,
  padding: `${vars.space.sp5} ${vars.space.sp6}`,
  background: vars.color.accent,
  color: vars.color.accentFg,
  // The metal is decoration only: a hairline, never the band's text or fill
  borderBottom: `1px solid ${vars.color.metal}`,
})

export const occasionTitle = style({
  margin: 0,
  fontFamily: vars.font.display,
  fontWeight: 700,
  fontSize: rem(16),
  letterSpacing: '-0.02em',
  color: 'inherit',
})

export const occasionBody = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space.sp5,
})

export const occasionBodyPadding = {
  none: style({ padding: 0 }),
  sm: style({ padding: vars.space.sp5 }),
  md: style({ padding: vars.space.sp6 }),
  lg: style({ padding: vars.space.sp8 }),
}

export const occasionFoot = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space.sp5,
  padding: `${vars.space.sp5} ${vars.space.sp6}`,
  borderTop: `1px solid ${vars.color.metal}`,
})

export const cardHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderBottom: `1px solid ${vars.color.border}`,
  paddingBottom: vars.space.sp3,
  marginBottom: vars.space.sp4,
})
