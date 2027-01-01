import { useRef, useState } from 'react'
import { Button } from '../Button/Button'
import { Modal } from '../Modal/Modal'
import { Body } from '../Typography/Typography'
import * as styles from './ConsentPrompt.css'

/** Props for the {@link ConsentPrompt} component. */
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
  /** Their answer. Keep it with the account, so it isn't asked again on another device. */
  onChoose: (share: boolean) => void
}

/**
 * Asks once whether the app may send usage and crash data. Render it on the first page after someone first signs in,
 * until they have answered, and send nothing before they choose Share. Escape means "Don’t share".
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
export function ConsentPrompt({ appName, covers, neverSent, onChoose }: ConsentPromptProps) {
  const [open, setOpen] = useState(true)
  const answered = useRef(false)
  const choose = (share: boolean) => {
    if (answered.current) return
    answered.current = true
    setOpen(false)
    onChoose(share)
  }
  return (
    <Modal
      open={open}
      dismissible={false}
      onOpenChange={(next) => { if (!next) choose(false) }}
      title="Share usage and crash data?"
      size="md"
      className={styles.dialog}
      footer={
        // The same button twice: neither answer is made to stand out
        <>
          <Button type="button" variant="outline" className={styles.answer} onClick={() => choose(false)}>Don’t share</Button>
          <Button type="button" variant="outline" className={styles.answer} onClick={() => choose(true)}>Share</Button>
        </>
      }
    >
      <div className={styles.text}>
        <Body variant="small">{`It helps improve ${appName}, and covers ${covers}.`}</Body>
        <Body variant="small">{neverSent}</Body>
        <Body variant="small">You can change this in Settings.</Body>
      </div>
    </Modal>
  )
}
