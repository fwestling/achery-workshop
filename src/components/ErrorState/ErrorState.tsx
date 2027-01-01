import { useCallback, useEffect, useRef, useState } from 'react'
import { textButton } from '../../internal/parts.css'
import { StateMessage } from '../../internal/StateMessage'
import { Button } from '../Button/Button'
import { Modal } from '../Modal/Modal'
import * as styles from './ErrorState.css'

interface Retryable {
  /** Loads it again. The button shows it's busy until the promise settles. */
  onRetry: () => Promise<unknown>
  /** The technical text, for support. It opens in a dialog, never in the message. */
  detail?: string
}

/** Props for the {@link ErrorState} component. */
export type ErrorStateProps = { className?: string } & (
  | (Retryable & {
      /** The whole page or list couldn't load, and there is nothing older to show. */
      kind: 'failed'
      /** "Couldn’t load your recipes" */
      title: string
      /** Why, if known, and what happened to their data: "The server isn’t answering. Nothing was changed." */
      hint: string
    })
  | {
      /** It was deleted, or is no longer shared. There is no Retry. */
      kind: 'gone'
      title: string
      hint: string
      back: { label: string; onPress: () => void }
    }
  | (Retryable & {
      /** One `Section` couldn't load, and the rest of the page did. */
      kind: 'section'
      /** "Couldn’t load the comments." */
      title: string
    })
)

const TRIED_AGAIN = 'Tried again just now.'
// A load that worked replaces this with the content a moment after its promise settles
const SETTLE_MS = 150

/** Runs `onRetry`, once at a time, and again by itself when the connection comes back. */
const useRetry = (onRetry: () => Promise<unknown>) => {
  const [busy, setBusy] = useState(false)
  const [failedAgain, setFailedAgain] = useState(false)
  const running = useRef(false)
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = useRef(onRetry)
  useEffect(() => { latest.current = onRetry })
  useEffect(() => () => { if (settle.current) clearTimeout(settle.current) }, [])

  const retry = useCallback(() => {
    if (running.current) return
    running.current = true
    setBusy(true)
    const done = () => {
      settle.current = setTimeout(() => {
        running.current = false
        setBusy(false)
        setFailedAgain(true)
      }, SETTLE_MS)
    }
    // Still here afterwards means it failed, whether or not the promise said so
    latest.current().then(done, done)
  }, [])

  useEffect(() => {
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [retry])

  return { busy, failedAgain, retry }
}

/**
 * What a page, list or section shows when its content couldn't be loaded: what failed, what happened to the person's
 * data, and what to press. Only when there is nothing older to show: a saved copy is better.
 *
 * It retries by itself when the connection comes back. In a `Table` it goes in `error`, under the header.
 *
 * @example
 * ```tsx
 * <ErrorState kind="failed" title="Couldn’t load your recipes" hint="The server isn’t answering. Nothing was changed." onRetry={refetch} />
 * <ErrorState kind="gone" title="This recipe isn’t here any more" hint="It was deleted, or it’s no longer shared with you."
 *   back={{ label: 'Back to recipes', onPress: goToRecipes }} />
 * ```
 */
export function ErrorState(props: ErrorStateProps) {
  if (props.kind === 'gone') {
    const { title, hint, back, className } = props
    return (
      <StateMessage role="alert" glyph="compass" tone="quiet" title={title} hint={hint} className={className}>
        <Button type="button" variant="outline" onClick={back.onPress}>{back.label}</Button>
      </StateMessage>
    )
  }
  return props.kind === 'failed' ? <Failed {...props} /> : <SectionError {...props} />
}

const TriedAgain = ({ shown }: { shown: boolean }) => (
  <span role="status" className={styles.tried}>{shown ? TRIED_AGAIN : ''}</span>
)

const Failed = ({ title, hint, onRetry, detail, className }: Extract<ErrorStateProps, { kind: 'failed' }>) => {
  const { busy, failedAgain, retry } = useRetry(onRetry)
  return (
    <StateMessage role="alert" glyph="plug" tone="quiet" title={title} hint={hint} className={className}>
      <Button type="button" variant="accent" aria-busy={busy || undefined} onClick={retry}>
        {busy ? 'Trying…' : 'Retry'}
      </Button>
      <TriedAgain shown={failedAgain && !busy} />
      {detail && <Details detail={detail} />}
    </StateMessage>
  )
}

const SectionError = ({ title, onRetry, detail, className }: Extract<ErrorStateProps, { kind: 'section' }>) => {
  const { busy, failedAgain, retry } = useRetry(onRetry)
  return (
    <div role="alert" className={[styles.section, className].filter(Boolean).join(' ')}>
      <div className={styles.sectionText}>
        {title}
        <TriedAgain shown={failedAgain && !busy} />
      </div>
      {detail && <Details detail={detail} />}
      <button type="button" className={textButton} aria-busy={busy || undefined} onClick={retry}>{busy ? 'Trying…' : 'Retry'}</button>
    </div>
  )
}

const Details = ({ detail }: { detail: string }) => {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(detail).then(() => setCopied(true), () => {})
  }
  return (
    <>
      <button type="button" className={`${textButton} ${styles.details}`} onClick={() => setOpen(true)}>Details</button>
      <Modal
        open={open}
        onOpenChange={(next) => { setOpen(next); setCopied(false) }}
        title="Details"
        size="md"
        scrollable
        footer={<Button type="button" variant="outline" glyph={copied ? 'tick' : 'copy'} onClick={copy}>{copied ? 'Copied' : 'Copy'}</Button>}
      >
        <pre className={styles.technical}>{detail}</pre>
      </Modal>
    </>
  )
}
