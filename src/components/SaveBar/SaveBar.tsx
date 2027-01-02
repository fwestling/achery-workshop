import { useCallback, useEffect, useRef, useState } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { hidden } from '../../internal/parts.css'
import { PHONE } from '../../theme/breakpoints'
import { Button } from '../Button/Button'
import { FormError, type FormErrorProps } from '../FormError/FormError'
import { Modal } from '../Modal/Modal'
import { Body } from '../Typography/Typography'
import * as styles from './SaveBar.css'

/** Props for the {@link SaveBar} component. */
export interface SaveBarProps {
  /** @default 'Save changes' */
  label?: string
  /** Saves it all. The bar is busy until the promise settles; take the bar away, and show a "Saved" toast, when it's done. */
  onSave: () => Promise<void>
  /** Puts back what was last saved. */
  onDiscard: () => void
  /**
   * How many fields changed. Above one, Discard asks first. With 0 it doesn't say that there are changes, for a page that
   * makes something new and shows the bar from the start.
   * @default 2
   */
  changes?: number
  /** Saving, when it was started somewhere other than this bar. */
  busy?: boolean
  /**
   * Why it wasn't saved. With an `action`, such as "Show first", there are fields to fix; without one Save becomes
   * "Try again".
   */
  error?: FormErrorProps
  className?: string
}

const FAILED: FormErrorProps = { message: 'Couldn’t save. What you typed is still here.' }

/**
 * The bar at the bottom of an edit page while it has unsaved changes: one for the whole page. Render it with the first
 * change, and stop when everything is saved or discarded. `AppShell` puts it in place with `pinned`.
 *
 * Ctrl S and ⌘S save too. It appears without moving focus, and is read out once.
 *
 * @example
 * ```tsx
 * <AppShell pinned={dirty ? { onSave: save, onDiscard: reset, changes: changed.length, error } : undefined}>…</AppShell>
 * ```
 */
export function SaveBar({ label = 'Save changes', onSave, onDiscard, changes = 2, busy = false, error: given, className }: SaveBarProps) {
  const phone = useMediaQuery(PHONE)
  const [running, setRunning] = useState(false)
  const [failed, setFailed] = useState(false)
  const [asking, setAsking] = useState(false)
  const [announced, setAnnounced] = useState('')
  const saving = busy || running
  const error = given ?? (failed ? FAILED : undefined)

  // A live region has to be there before its text is, or it isn't read out
  const dirty = changes > 0
  useEffect(() => setAnnounced(dirty ? 'Unsaved changes' : ''), [dirty])

  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const save = useCallback(async () => {
    setFailed(false)
    setRunning(true)
    try {
      await onSave()
    } catch {
      // An app says why with `error`. Without one, this still doesn't look saved.
      if (mounted.current) setFailed(true)
    } finally {
      if (mounted.current) setRunning(false)
    }
  }, [onSave])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 's' || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return
      e.preventDefault()
      // A dialog on top has its own things to save
      if (saving || (e.target instanceof Element && e.target.closest('[role="dialog"], [role="alertdialog"]'))) return
      void save()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [save, saving])

  return (
    <div role="region" aria-label={dirty ? 'Unsaved changes' : label} className={[styles.bar, className].filter(Boolean).join(' ')}>
      <span role="status" className={hidden}>{announced}</span>
      {error && !saving ? (
        <FormError {...error} className={styles.message} />
      ) : (
        <span className={styles.message}>{saving || !dirty ? '' : phone ? 'Unsaved' : 'Unsaved changes'}</span>
      )}
      <div className={styles.actions}>
        {!saving && (
          <Button type="button" variant="outline" className={styles.button} onClick={() => (changes > 1 ? setAsking(true) : onDiscard())}>
            Discard
          </Button>
        )}
        <Button
          type="button"
          variant="primary"
          className={styles.button}
          // Not `disabled`, which would drop the focus of whoever pressed it
          aria-busy={saving || undefined}
          onClick={() => { if (!saving) void save() }}
        >
          {saving ? 'Saving…' : error && !error.action ? 'Try again' : label}
        </Button>
      </div>
      <Modal
        open={asking}
        onOpenChange={setAsking}
        role="alertdialog"
        showClose={false}
        title="Discard your changes?"
        footer={
          <>
            <Button type="button" variant="outline" autoFocus onClick={() => setAsking(false)}>Keep editing</Button>
            <Button type="button" variant="danger" onClick={() => { setAsking(false); onDiscard() }}>Discard</Button>
          </>
        }
      >
        <Body>Everything goes back to how it was last saved.</Body>
      </Modal>
    </div>
  )
}
