import { useEffect, useRef, useState, type ReactNode } from 'react'
import { TouchableOpacity, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { BottomSheet, SheetRow } from './BottomSheet'
import { Glyph } from './Glyph'
import { SHEET_CLOSE_MS } from './sheetTiming'

/** How long the help sheet takes to slide away, which its row actions wait for. */
export const HELP_SHEET_CLOSE_MS = SHEET_CLOSE_MS

export interface HelpButtonProps {
  /** Opens the help topic for the screen the button is on. Omit to leave the row out. */
  onHelpWithScreen?: () => void
  /** Opens the help centre's index. Omit to leave the row out. */
  onAllTopics?: () => void
  /** Opens the product tour. Omit to leave the row out. */
  onTakeTour?: () => void
  /** Starts a support email. Omit to leave the row out. */
  onContactSupport?: () => void
  /** Row labels, for apps that word them differently. */
  labels?: Partial<Record<'title' | 'helpWithScreen' | 'allTopics' | 'takeTour' | 'contactSupport', string>>
  /** Extra `SheetRow`s, after the standard ones. Their `onPress` runs while the sheet is still closing. */
  children?: ReactNode
  /** Glyph colour. Default `tokens.fg`. */
  color?: string
  style?: ViewStyle
  testID?: string
}

const DEFAULT_LABELS = {
  title: 'Help',
  helpWithScreen: 'Help with this screen',
  allTopics: 'All help topics',
  takeTour: 'Take the tour',
  contactSupport: 'Contact support',
}

/** The sheet on its own: `HelpButton` opens it, and so does the Help row in a `Screen`'s `more` sheet. */
export const HelpSheet = ({
  open, onClose, onHelpWithScreen, onAllTopics, onTakeTour, onContactSupport, labels, children,
}: Omit<HelpButtonProps, 'color' | 'style' | 'testID'> & { open: boolean; onClose: () => void }) => {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const l = { ...DEFAULT_LABELS, ...labels }

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const then = (action: () => void) => () => {
    onClose()
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(action, HELP_SHEET_CLOSE_MS)
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={l.title} showClose>
      {onHelpWithScreen && <SheetRow label={l.helpWithScreen} onPress={then(onHelpWithScreen)} />}
      {onAllTopics && <SheetRow label={l.allTopics} onPress={then(onAllTopics)} />}
      {onTakeTour && <SheetRow label={l.takeTour} onPress={then(onTakeTour)} />}
      {onContactSupport && <SheetRow label={l.contactSupport} onPress={then(onContactSupport)} />}
      {children}
    </BottomSheet>
  )
}

/**
 * HelpButton — the `?` for a screen's header, and the help sheet it opens.
 *
 * Achery rules (docs/help-docs-and-tours.md):
 * - One on every main screen, opening help for *that* screen first
 * - 44pt target, read as "Help"
 * - Each row's action runs once the sheet has closed, so it can open a modal
 *   (the tour) or a browser sheet
 *
 * @example
 * ```tsx
 * <HelpButton
 *   onHelpWithScreen={() => openHelpPage(helpUrl('collections'))}
 *   onAllTopics={() => openHelpPage(helpUrl(null))}
 *   onTakeTour={() => startTour()}
 *   onContactSupport={() => Linking.openURL(supportMailto)}
 * />
 * ```
 */
export const HelpButton = ({ color, style, testID, ...sheet }: HelpButtonProps) => {
  const { tokens } = useTheme()
  const [open, setOpen] = useState(false)

  return (
    <>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={sheet.labels?.title ?? DEFAULT_LABELS.title}
        testID={testID}
        style={[{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }, style]}
      >
        <Glyph name="help" size={20} color={color ?? tokens.fg} />
      </TouchableOpacity>
      <HelpSheet {...sheet} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
