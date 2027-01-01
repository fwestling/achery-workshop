import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import type { GlyphName } from '../../types/components'
import { useTheme } from '../theme/ThemeContext'
import { BottomSheet, SheetRow } from './BottomSheet'
import { SHEET_CLOSE_MS } from './sheetTiming'

/** One action in the sheet behind a `more` button. */
export interface ActionSheetItem {
  /** A verb: "Edit", "Skip today". End it with "…" when something will be asked first. */
  label: string
  glyph: GlyphName
  /** For deleting. These rows go last, below a line. */
  tone?: 'danger'
  /** Why it can't be done now. The row shows the reason and can't be pressed. */
  disabled?: string
  onPress: () => void
}

/**
 * The `more` sheet for one thing: `open()` shows it, and `sheet` is what to render. It is mounted only while
 * open, so a long list doesn't carry a sheet per row.
 */
export const useActionSheet = (title: string, items: ActionSheetItem[] | undefined): { open: () => void; sheet: ReactNode } => {
  const { tokens } = useTheme()
  const [visible, setVisible] = useState(false)
  const close = () => setVisible(false)
  const row = (item: ActionSheetItem, i: number) => (
    <SheetRow
      key={`${i}-${item.label}`}
      label={item.label}
      glyph={item.glyph}
      danger={item.tone === 'danger'}
      disabled={item.disabled !== undefined}
      {...(item.disabled && { detail: item.disabled })}
      onPress={() => {
        close()
        // Once the sheet has gone, so the action can open another. Not cancelled if the row goes meanwhile:
        // it was chosen.
        setTimeout(item.onPress, SHEET_CLOSE_MS)
      }}
    />
  )
  const danger = items?.filter((item) => item.tone === 'danger') ?? []
  return {
    open: () => setVisible(true),
    sheet: visible && items ? (
      <BottomSheet open onClose={close} title={title} showClose>
        {items.filter((item) => item.tone !== 'danger').map(row)}
        {danger.length > 0 && (
          <View style={{ borderTopWidth: 1, borderTopColor: tokens.border }}>{danger.map(row)}</View>
        )}
      </BottomSheet>
    ) : null,
  }
}
