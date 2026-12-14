// A small control's hit area, grown past its visual box without changing how it looks: an invisible ::after
// that reaches 24 × 24px with a fine pointer and 44 × 44px with a coarse one. Spread it into the control's
// style. A plain module (not .css.ts) so component .css.ts files can use it.

const inset = (visual: number, target: number) => `${Math.min(0, (visual - target) / 2)}px`

/**
 * @param width  the control's visual width in px
 * @param height the control's visual height in px
 */
export const hitArea = (width: number, height: number) =>
  ({
    position: 'relative',
    selectors: {
      '&::after': {
        content: '""',
        position: 'absolute',
        top: inset(height, 24),
        bottom: inset(height, 24),
        left: inset(width, 24),
        right: inset(width, 24),
      },
      // The global coarse-pointer layer gives every control a 44px minimum size; a small control keeps its
      // visual box and grows its ::after instead.
      '[data-achery-root] &': {
        '@media': {
          '(pointer: coarse)': { minHeight: 0, minWidth: 0 },
        },
      },
      '[data-achery-root] &::after': {
        '@media': {
          '(pointer: coarse)': {
            top: inset(height, 44),
            bottom: inset(height, 44),
            left: inset(width, 44),
            right: inset(width, 44),
          },
        },
      },
    },
  }) as const
