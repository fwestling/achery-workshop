import { useWindowDimensions } from 'react-native'
import { spacing } from 'achery-ui/tokens'

export const BUTTON_GAP = 10

/** Whether a dialog's two buttons have to go one above the other: the longer label is too long for half the width. */
export const useStackedButtons = (longestLabel: number) => {
  const { width, fontScale } = useWindowDimensions()
  // The dialog's width less its padding, halved, less a button's own. 8px is a generous letter at 14px
  const room = (Math.min(400, width - spacing.sp7 * 2) - spacing.sp7 * 2 - BUTTON_GAP) / 2 - spacing.sp5 * 2
  return longestLabel * 8 * fontScale > room
}
