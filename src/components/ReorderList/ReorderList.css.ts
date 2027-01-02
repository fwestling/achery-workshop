import { style } from '@vanilla-extract/css'
import { vars } from '../../theme/vars.css'

/** A group's header, or a row. While something is being dragged, the others slide to make room. */
export const line = style({
  selectors: {
    '[data-dragging] &': { transition: `transform ${vars.duration.fast} ${vars.ease.out}` },
    // The one under the pointer stays with it
    '&&[data-lifted]': {
      position: 'relative',
      zIndex: 1,
      margin: `0 calc(-1 * ${vars.space.sp4})`,
      padding: `0 ${vars.space.sp4}`,
      background: vars.color.surface,
      outline: `1px solid ${vars.color.border}`,
      boxShadow: vars.shadow.stamp,
      transition: 'none',
    },
  },
  '@media': { '(prefers-reduced-motion: reduce)': { selectors: { '&&': { transition: 'none' } } } },
})

export const handle = style({
  // Its glyph lines up with the words above and below
  marginLeft: `calc(-1 * ${vars.space.sp4})`,
  touchAction: 'none',
  selectors: {
    '&:not(:disabled)': { cursor: 'grab' },
    '[data-dragging] &': { cursor: 'grabbing' },
  },
})
