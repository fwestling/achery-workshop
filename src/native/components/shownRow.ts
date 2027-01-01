import { createContext, useContext, useEffect, useRef } from 'react'
import type { View } from 'react-native'

/** How a `QuickAdd` tells the `Screen` around it, and the rows in it, what was just added. */
export interface ScreenRows {
  /** The row to light up. */
  shownId: string | undefined
  /** Lights a row, and scrolls to it if it's out of sight. */
  show: (id: string) => void
  /** From the row itself, once it's there. */
  found: (row: View) => void
  /** While typing in a `QuickAdd`, the pinned action makes room for the list. */
  setAdding: (adding: boolean) => void
}

export const ScreenRowsContext = createContext<ScreenRows>({
  shownId: undefined, show: () => {}, found: () => {}, setAdding: () => {},
})

export const useShownRow = (id: string | undefined) => {
  const { shownId, found } = useContext(ScreenRowsContext)
  const ref = useRef<View>(null)
  const shown = id !== undefined && id === shownId
  useEffect(() => {
    if (shown && ref.current) found(ref.current)
  }, [shown, found])
  return { ref, shown }
}
