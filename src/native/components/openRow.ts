/** The one `SwipeableRow` with its buttons showing. */
let openRow: { close: () => void } | null = null
let touchedButtons = false

export const setOpenRow = (row: { close: () => void }) => {
  if (openRow !== row) openRow?.close()
  openRow = row
}

export const clearOpenRow = (row: { close: () => void }) => {
  if (openRow === row) openRow = null
}

/** From the open row's buttons, as a touch on them starts. */
export const touchOpenRow = () => { touchedButtons = true }

/** As any touch starts on a screen: closes the open row, unless the touch is on its buttons. */
export const closeOpenRow = () => {
  if (!openRow) return
  const row = openRow
  touchedButtons = false
  // The screen hears of a touch before the buttons inside it do
  setTimeout(() => { if (!touchedButtons) row.close() }, 0)
}
