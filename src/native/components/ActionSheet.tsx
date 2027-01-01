import { createContext, useContext, useRef, useState, type ReactNode, type RefObject } from 'react'
import { View, type AccessibilityActionEvent } from 'react-native'
import type { GlyphName } from '../../types/components'
import { focusScreenReader } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { BottomSheet, SheetRow } from './BottomSheet'
import { SHEET_CLOSE_MS } from './sheetTiming'

/**
 * One thing that can be done to an item. Declare an item's actions once: its sheet, its swipe and its
 * screen-reader actions all read the same list.
 */
export interface ActionSheetItem {
  /** A verb: "Edit", "Skip today". End it with "…" when something will be asked first. */
  label: string
  /** One word for the 72px button in a `SwipeableRow`, when the label is longer: "Skip". */
  shortLabel?: string
  glyph: GlyphName
  /** For deleting. These rows go last, below a line. */
  tone?: 'danger'
  /** Why it can't be done now. The row shows the reason and can't be pressed. */
  disabled?: string
  /** It can be undone, so a long swipe on a `SwipeableRow` may do it at once. */
  undoable?: boolean
  onPress: () => void
}

export interface ActionSheetProps {
  /** The thing's own name. */
  title: string
  /** One line, when it helps tell it apart. */
  detail?: string
  /** Most used first, seven at most. Leave out what can't be done here. */
  items: ActionSheetItem[]
  onClose: () => void
}

/**
 * The actions for one thing, in a sheet from the bottom. `ListRow`, `ListCard` and `Screen` open one from `more`
 * by themselves; use it directly for anything else. Render it while it is open.
 *
 * Choosing something closes the sheet, then does it. Danger rows go last, below a line.
 *
 * @example
 * ```tsx
 * {open && <ActionSheet title="Order brass screws" detail="M4, countersunk" items={actions} onClose={() => setOpen(false)} />}
 * ```
 */
export const ActionSheet = ({ title, detail, items, onClose }: ActionSheetProps) => {
  const { tokens } = useTheme()
  const row = (item: ActionSheetItem, i: number) => (
    <SheetRow
      key={`${i}-${item.label}`}
      label={item.label}
      glyph={item.glyph}
      danger={item.tone === 'danger'}
      disabled={item.disabled !== undefined}
      {...(item.disabled && { detail: item.disabled })}
      onPress={() => {
        onClose()
        // Once the sheet has gone, so the action can open another. Not cancelled if the row goes meanwhile:
        // it was chosen.
        setTimeout(item.onPress, SHEET_CLOSE_MS)
      }}
    />
  )
  const danger = items.filter((item) => item.tone === 'danger')
  return (
    <BottomSheet open onClose={onClose} title={title} {...(detail && { detail })} titleStyle="heading">
      {items.filter((item) => item.tone !== 'danger').map(row)}
      {danger.length > 0 && (
        // Over the hairline of the row above, so there is one line between them and not two
        <View style={{ marginTop: -1, borderTopWidth: 1, borderTopColor: tokens.border }}>{danger.map(row)}</View>
      )}
    </BottomSheet>
  )
}

/**
 * `open()` shows the sheet and `sheet` is what to render. Mounted only while open: a long list has no sheet per row.
 * Afterwards screen readers go back to `returnTo`.
 */
export const useActionSheet = (
  title: string,
  items: ActionSheetItem[] | undefined,
  { detail, returnTo }: { detail?: string | undefined; returnTo?: RefObject<View | null> } = {},
): { open: () => void; sheet: ReactNode } => {
  const [visible, setVisible] = useState(false)
  return {
    open: () => setVisible(true),
    sheet: visible && items ? (
      <ActionSheet
        title={title}
        {...(detail && { detail })}
        items={items}
        onClose={() => {
          setVisible(false)
          setTimeout(() => focusScreenReader(returnTo?.current ?? null), SHEET_CLOSE_MS)
        }}
      />
    ) : null,
  }
}

/** The actions a `SwipeableRow` gives the row inside it. */
export const RowActionsContext = createContext<ActionSheetItem[] | undefined>(undefined)

/**
 * What an item's actions add to its row: the sheet, by `more` or by pressing and holding, and each of them as a
 * screen-reader action.
 */
export const useRowActions = (title: string, more: ActionSheetItem[] | undefined, detail?: string) => {
  const swiped = useContext(RowActionsContext)
  const items = more ?? swiped
  const rowRef = useRef<View>(null)
  const { open, sheet } = useActionSheet(title, items, { detail, returnTo: rowRef })
  const usable = items?.filter((item) => item.disabled === undefined) ?? []
  return {
    open,
    sheet,
    rowRef,
    hasActions: !!items?.length,
    pressProps: items?.length
      ? {
          onLongPress: open,
          accessibilityHint: 'Actions available',
          accessibilityActions: usable.map(({ label }) => ({ name: label, label })),
          onAccessibilityAction: (e: AccessibilityActionEvent) =>
            usable.find(({ label }) => label === e.nativeEvent.actionName)?.onPress(),
        }
      : {},
  }
}
