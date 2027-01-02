import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { BusyButton } from '../../internal/BusyButton'
import type { LinkComponent } from '../../internal/link'
import { hidden } from '../../internal/parts.css'
import { usePageFrame } from '../AppShell/pageFrame'
import { Button } from '../Button/Button'
import { FormError } from '../FormError/FormError'
import { Field, Input } from '../Input/Input'
import { ListRow } from '../ListRow/ListRow'
import { PageHeader } from '../PageHeader/PageHeader'
import { Section } from '../Section/Section'
import { WarnNote } from '../WarnNote/WarnNote'
import * as styles from './DeleteAccount.css'

/** Props for the {@link DeleteAccount} component. */
export interface DeleteAccountProps {
  /** Real counts from their account: "Your 6 lists and 34 items". */
  goes: ReactNode[]
  /**
   * Always includes their Achery sign-in, and how to remove that too: "Your Achery sign-in, which other Achery apps
   * use. To remove it too, email privacy@achery.dev."
   */
  stays: ReactNode[]
  /** Someone else depends on the account and has to take over first. There is then no way to delete it from here. */
  blocked?: { reason: string; action: { label: string; onPress: () => void } } | undefined
  /** If the app can export: "Download a copy". */
  onExport?: () => Promise<void>
  /** In place of `onExport`, where there is a page for it: its address. */
  exportHref?: string
  /** What the copy is: "Lists and items, as a CSV file". */
  exportDetail?: string
  /**
   * Deletes it, then signs out. Go to sign-in with a toast: "Your account was deleted." The button stays busy until
   * this page has gone.
   */
  onDelete: () => Promise<void>
  /**
   * What to say when `onDelete` fails, or a function of its error.
   * @default "Couldn’t delete your account. Nothing was deleted."
   */
  failedMessage?: string | ((error: unknown) => string)
  /** Where it was opened from. */
  back?: { label: string; href: string }
  /** A router's link. Inside `AppShell` it's the shell's. */
  renderLink?: LinkComponent
}

const WORD = 'DELETE'
const TYPE_IT = `Type ${WORD} to confirm`
const OFFLINE = 'You’re offline. Deleting your account needs a connection.'

/**
 * The one page every app uses for deleting an account: what goes, what stays, a copy first, then typing DELETE. Opened
 * from the last row of Settings, at an address of its own. It is the whole page, with its `PageHeader`, and makes an
 * `AppShell` around it `text` wide.
 *
 * Typing the word replaces a second dialog. The button is never greyed out: it says what is missing.
 *
 * @example
 * ```tsx
 * <DeleteAccount
 *   back={{ label: 'Settings', href: '/settings' }}
 *   goes={['Your 6 lists and 34 items', 'Claims you made on other people’s lists']}
 *   stays={['Lists other people shared with you', 'Your Achery sign-in, which other Achery apps use. …']}
 *   onExport={downloadCsv}
 *   exportDetail="Lists and items, as a CSV file"
 *   onDelete={async () => { await deleteAccount(); await signOut() }}
 * />
 * ```
 */
export function DeleteAccount({
  goes, stays, blocked, onExport, exportHref, exportDetail, onDelete, failedMessage, back, renderLink,
}: DeleteAccountProps) {
  usePageFrame({ width: 'text' })
  const [typed, setTyped] = useState('')
  const [asked, setAsked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const running = useRef(false)
  const fieldRef = useRef<HTMLDivElement>(null)
  const confirmed = typed.trim().toUpperCase() === WORD

  const remove = async (event: FormEvent) => {
    event.preventDefault()
    if (running.current) return
    if (!confirmed) {
      setAsked(true)
      fieldRef.current?.querySelector('input')?.focus()
      return
    }
    if (!navigator.onLine) return setError(OFFLINE)
    running.current = true
    setError(undefined)
    setBusy(true)
    try {
      await onDelete()
    } catch (e) {
      const failed = failedMessage ?? 'Couldn’t delete your account. Nothing was deleted.'
      setError(typeof failed === 'string' ? failed : failed(e))
      setBusy(false)
      running.current = false
    }
  }

  const missing = asked && !confirmed
  return (
    <>
      <PageHeader title="Delete account" {...(back && { back })} {...(renderLink && { renderLink })} />
      {blocked && <p className={styles.reason}>{blocked.reason}</p>}
      <Section title="What goes"><Squares items={goes} filled /></Section>
      <Section title="What stays"><Squares items={stays} /></Section>
      {(onExport || exportHref !== undefined) && (
        <Section title="Before you go">
          {exportHref !== undefined
            ? <ListRow title="Download a copy" href={exportHref} detail={exportDetail} {...(renderLink && { renderLink })} />
            : onExport && <CopyRow onExport={onExport} detail={exportDetail} />}
        </Section>
      )}
      {blocked ? (
        <div className={styles.actions}>
          <Button type="button" variant="primary" onClick={blocked.action.onPress}>{blocked.action.label}</Button>
        </div>
      ) : (
        <form className={styles.form} noValidate onSubmit={(event) => void remove(event)}>
          <WarnNote>This can’t be undone.</WarnNote>
          <div ref={fieldRef} className={styles.field}>
            <Field label={TYPE_IT} {...(missing && { error: `${TYPE_IT}.` })}>
              <Input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                // Not `disabled`, which would drop the focus of whoever pressed Enter in it
                readOnly={busy}
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
              />
            </Field>
          </div>
          <span role="alert" className={hidden}>{missing ? `${TYPE_IT}.` : ''}</span>
          <div className={styles.actions}>
            {error && <FormError message={error} />}
            <BusyButton type="submit" variant="danger" glyph="trash" busy={busy}>{error ? 'Try again' : 'Delete account'}</BusyButton>
          </div>
        </form>
      )}
    </>
  )
}

const Squares = ({ items, filled = false }: { items: ReactNode[]; filled?: boolean }) => (
  // Safari drops the list from one without bullets, unless it says so
  <ul role="list" className={styles.items}>
    {items.map((item, i) => (
      <li key={i} className={styles.item}>
        <span className={[styles.square, filled ? styles.filled : undefined].filter(Boolean).join(' ')} aria-hidden="true" />
        <span className={styles.itemText}>{item}</span>
      </li>
    ))}
  </ul>
)

const CopyRow = ({ onExport, detail }: { onExport: () => Promise<void>; detail: string | undefined }) => {
  const [state, setState] = useState<'ready' | 'working' | 'failed'>('ready')
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  const says = state === 'working' ? 'Getting your copy ready…' : state === 'failed' ? 'Couldn’t make a copy. Try again in a moment.' : detail

  const download = async () => {
    if (state === 'working') return
    setState('working')
    let next: 'ready' | 'failed' = 'ready'
    try {
      await onExport()
    } catch {
      next = 'failed'
    }
    if (mounted.current) setState(next)
  }
  return <ListRow title="Download a copy" detail={<span role="status">{says}</span>} onPress={() => void download()} />
}
