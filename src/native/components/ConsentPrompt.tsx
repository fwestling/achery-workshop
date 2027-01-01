import { useRef, useState } from 'react'
import { View } from 'react-native'
import { Button } from './Button'
import { BUTTON_GAP, useStackedButtons } from './dialogButtons'
import { Modal } from './Modal'
import { SHEET_CLOSE_MS } from './sheetTiming'
import { Text } from './Text'

export interface ConsentPromptProps {
  /** "Linkage" */
  appName: string
  /**
   * What is collected, with one example from this app, to follow "and covers": "the pages you open, the main things
   * you do, such as making a list, and details of any crash".
   */
  covers: string
  /**
   * What is never sent, and who the reports are linked to, in full: "Your lists, names and prices are never sent.
   * Reports carry your account ID, not your name." Don't call it anonymous while they carry an account ID.
   */
  neverSent: string
  /** Their answer, once the dialog has closed, so a `Tour` can open from it. Keep it with the account. */
  onChoose: (share: boolean) => void
}

const DONT_SHARE = 'Don’t share'

/**
 * Asks once whether the app may send usage and crash data. Render it on the first screen after someone first signs in,
 * until they have answered, and send nothing before they choose Share. Back means "Don’t share".
 *
 * The switch in Settings has the same words as the title, without the question mark. The text has to match what the app
 * sends: check it whenever tracking changes, and ask again only then.
 *
 * @example
 * ```tsx
 * {consent === null && (
 *   <ConsentPrompt
 *     appName="Linkage"
 *     covers="the pages you open, the main things you do, such as making a list, and details of any crash"
 *     neverSent="Your lists, names and prices are never sent. Reports carry your account ID, not your name."
 *     onChoose={saveConsent}
 *   />
 * )}
 * ```
 */
export const ConsentPrompt = ({ appName, covers, neverSent, onChoose }: ConsentPromptProps) => {
  const [open, setOpen] = useState(true)
  const answered = useRef(false)
  const stacked = useStackedButtons(DONT_SHARE.length)
  const fill = stacked ? ({ alignSelf: 'stretch' } as const) : ({ flex: 1 } as const)

  const choose = (share: boolean) => {
    if (answered.current) return
    answered.current = true
    setOpen(false)
    // Not cancelled if this goes meanwhile: it was answered
    setTimeout(() => onChoose(share), SHEET_CLOSE_MS)
  }

  return (
    <Modal
      open={open}
      dismissible={false}
      onBack={() => choose(false)}
      title="Share usage and crash data?"
      footer={
        // The same button twice: neither answer is made to stand out
        <View style={{ flex: 1, flexDirection: stacked ? 'column' : 'row', gap: BUTTON_GAP }}>
          <Button variant="outline" onPress={() => choose(false)} style={fill}>{DONT_SHARE}</Button>
          <Button variant="outline" onPress={() => choose(true)} style={fill}>Share</Button>
        </View>
      }
    >
      <View style={{ gap: BUTTON_GAP }}>
        <Text>{`It helps improve ${appName}, and covers ${covers}.`}</Text>
        <Text>{neverSent}</Text>
        <Text>You can change this in Settings.</Text>
      </View>
    </Modal>
  )
}
