import { useEffect, useState } from 'react'
import { spinner } from '../Button/Button.css'
import { Glyph } from '../../glyphs/Glyph'
import { BusyButton } from '../../internal/BusyButton'
import { hidden, textButton } from '../../internal/parts.css'
import { RowList } from '../../internal/rowList'
import { CopyButton, TechnicalText } from '../../internal/Technical'
import { ListRow } from '../ListRow/ListRow'
import { Modal } from '../Modal/Modal'
import * as styles from './StatusBanner.css'

/** Props for the {@link StatusBanner} component. */
export interface StatusBannerProps {
  /**
   * - `stop` — the app can't carry on normally until the person acts
   * - `caution` — something isn't working, and their data is safe
   * - `note` — worth knowing, and nothing is wrong
   */
  level: 'stop' | 'caution' | 'note'
  /** What is going on and what happened to their data, in two lines at most. Never an address, a code or a raw error. */
  message: string
  /** Retry, Sign in or Update. */
  action?: { label: string; onPress: () => void; busy?: boolean }
  /** A page that says more, for an administrator's notice. It opens in a new tab. */
  link?: { href: string; /** @default 'More' */ label?: string } | undefined
  /**
   * Hides this notice for good. For an administrator's notice, without an `action`. Anything else goes when it's fixed,
   * and a `stop` never closes.
   */
  onDismiss?: (() => void) | undefined
  /** What pressing the text opens. */
  details?: {
    title: string
    body: string
    /** When it last worked, what is waiting. */
    facts?: { label: string; value: string }[]
    /** The raw error, for support. */
    technical?: string
  }
  className?: string
}

// Each banner is read out once, not again on every page that shows it
const onScreen = new Map<string, number>()
const STILL_SHOWN_MS = 1000
const READ_OUT_MS = 5000

/** The text for a live region: the message the first time it shows, then nothing, so it isn't found twice on the page. */
const useAnnounceOnce = (message: string): string => {
  const [announced, setAnnounced] = useState('')
  // "3 changes" becoming "4 changes" is the same banner
  const key = message.replace(/\d+/g, '#')
  useEffect(() => {
    const showing = onScreen.get(key) ?? 0
    onScreen.set(key, showing + 1)
    if (!showing) setAnnounced(message)
    return () => {
      // A moment later, so going to another page that shows it too doesn't count as new
      setTimeout(() => {
        const left = (onScreen.get(key) ?? 1) - 1
        if (left > 0) onScreen.set(key, left)
        else onScreen.delete(key)
      }, STILL_SHOWN_MS)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the count in the message isn't a reason to say it again
  }, [key])
  useEffect(() => {
    if (!announced) return
    const timer = setTimeout(() => setAnnounced(''), READ_OUT_MS)
    return () => clearTimeout(timer)
  }, [announced])
  return announced
}

/**
 * One line under the top bar about a condition that is still going on. It goes in `AppShell`'s `banner`, one at a time.
 * For the result of something just done use a toast, and for a decision that can't wait, `useConfirm`.
 *
 * When several apply, show the first of: update required, signed out, offline, sync failed, sync paused, a feature
 * that is off, a notice from the administrator. Wait 5 seconds before saying someone is offline.
 *
 * @example
 * ```tsx
 * <AppShell banner={syncFailed && (
 *   <StatusBanner level="caution" message="Couldn’t sync. 3 changes are saved in this browser."
 *     action={{ label: 'Retry', onPress: sync, busy: syncing }} />
 * )}>…</AppShell>
 * ```
 */
export function StatusBanner({ level, message, action, link, onDismiss, details, className }: StatusBannerProps) {
  const [open, setOpen] = useState(false)
  const announced = useAnnounceOnce(message)
  const stop = level === 'stop'

  const line = (
    <>
      <span className={[styles.marker, level === 'note' ? styles.note : undefined].filter(Boolean).join(' ')} aria-hidden="true" />
      <span className={styles.message}>{message}</span>
    </>
  )

  return (
    <div role="region" aria-label="Status" className={[styles.root, stop ? styles.stop : undefined, className].filter(Boolean).join(' ')}>
      {/* `stop` interrupts; the others wait their turn */}
      <span role={stop ? 'alert' : 'status'} className={hidden}>{announced}</span>
      {details ? (
        <button type="button" aria-haspopup="dialog" className={`${styles.line} ${styles.press}`} onClick={() => setOpen(true)}>{line}</button>
      ) : (
        <div className={styles.line}>{line}</div>
      )}
      {action && (
        <button
          type="button"
          className={`${textButton} ${styles.action}`}
          aria-busy={action.busy || undefined}
          onClick={() => { if (!action.busy) action.onPress() }}
        >
          {action.busy && <span className={spinner}><Glyph name="spinner" size={14} aria-hidden="true" /></span>}
          {action.label}
        </button>
      )}
      {link && (
        <a
          href={link.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${link.label ?? 'More'} (opens in a new tab)`}
          className={`${textButton} ${styles.action} ${styles.link}`}
        >
          {link.label ?? 'More'}
        </a>
      )}
      {!stop && onDismiss && !action && (
        <button type="button" className={styles.dismiss} aria-label="Dismiss" onClick={onDismiss}>
          <Glyph name="close" size={18} aria-hidden="true" />
        </button>
      )}
      {details && (
        <Modal
          open={open}
          onOpenChange={setOpen}
          title={details.title}
          footer={(details.technical || action) && (
            <>
              {details.technical && <CopyButton text={details.technical} label="Copy details" />}
              {action && (
                <BusyButton type="button" variant="primary" busy={action.busy ?? false} onClick={() => { setOpen(false); action.onPress() }}>
                  {action.label}
                </BusyButton>
              )}
            </>
          )}
        >
          <div className={styles.details}>
            <p>{details.body}</p>
            {details.facts && <RowList>{details.facts.map((fact) => <ListRow key={fact.label} title={fact.label} value={fact.value} />)}</RowList>}
            {details.technical && <TechnicalText>{details.technical}</TechnicalText>}
          </div>
        </Modal>
      )}
    </div>
  )
}
