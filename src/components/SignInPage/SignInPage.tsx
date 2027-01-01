import { useEffect, useRef, useState } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { textButton } from '../../internal/parts.css'
import { useTheme } from '../../theme/ThemeProvider'
import type { GlyphName } from '../../types/components'
import { Button } from '../Button/Button'
import { FormError } from '../FormError/FormError'
import * as styles from './SignInPage.css'

/** Props for the {@link SignInPage} component: the same as the native `SignInScreen`'s. */
export interface SignInPageProps {
  glyph: GlyphName
  /** The app's name. */
  name: string
  /** One sentence of about eight words saying what the app is for. */
  pitch: string
  /**
   * Why they are being asked: "Mia shared “Mia’s birthday” with you. Sign in to see it." or "You’ve been signed out.
   * Sign in to carry on." Leave it out the first time, and after signing out.
   */
  reason?: string
  /** For an app that works without signing in. `note` says where their things are kept. */
  withoutAccount?: { note: string; onPress: () => void }
  /**
   * Goes to the Achery sign-in page, or opens it in a window of its own. Resolves `'cancelled'` when they closed that,
   * which isn't an error, and throws if it failed.
   */
  onSignIn: () => Promise<'done' | 'cancelled'>
  /** They pressed Cancel while waiting: close the window if it's still open. */
  onCancel?: () => void
  /**
   * What to say when `onSignIn` fails, or a function of its error: "Couldn’t sign in. The server isn’t answering."
   * @default "Couldn’t sign in. Try again in a moment."
   */
  failedMessage?: string | ((error: unknown) => string)
}

const OFFLINE = 'Couldn’t sign in. You’re offline, and signing in needs a connection.'

/**
 * The one page every app uses for signing in. An app gives it a glyph, a name and a pitch; everything else is fixed. It
 * is the whole window, without an `AppShell` around it.
 *
 * @example
 * ```tsx
 * <SignInPage glyph="gift" name="Linkage" pitch="Wishlists for the people you buy for." onSignIn={signIn} />
 * ```
 */
export function SignInPage({ glyph, name, pitch, reason, withoutAccount, onSignIn, onCancel, failedMessage }: SignInPageProps) {
  const { accent } = useTheme()
  const [waiting, setWaiting] = useState(false)
  const [error, setError] = useState<string>()

  // Cancelling, or leaving, forgets the attempt: its answer no longer changes anything here
  const attempt = useRef(0)
  useEffect(() => () => { attempt.current += 1 }, [])

  const signIn = async () => {
    setError(undefined)
    if (navigator.onLine === false) {
      // Cleared first, so pressing again with still no connection is read out again
      setTimeout(() => setError(OFFLINE))
      return
    }
    const mine = ++attempt.current
    const isCurrent = () => attempt.current === mine
    setWaiting(true)
    try {
      // When it's done the app opens, and this stays as it is until then
      if ((await onSignIn()) === 'cancelled' && isCurrent()) setWaiting(false)
    } catch (e) {
      if (!isCurrent()) return
      const failed = failedMessage ?? 'Couldn’t sign in. Try again in a moment.'
      setError(typeof failed === 'string' ? failed : failed(e))
      setWaiting(false)
    }
  }

  const cancel = () => {
    attempt.current += 1
    setWaiting(false)
    onCancel?.()
  }

  return (
    <main className={styles.page}>
      <p className={styles.maker}>Achery Workshop</p>
      <Glyph name={glyph} size={72} className={styles.glyph} aria-hidden="true" />
      <h1 className={styles.name}>{name}</h1>
      <p className={styles.pitch}>{pitch}</p>
      {reason && <p className={styles.reason}>{reason}</p>}
      <div className={styles.actions}>
        {error && <FormError message={error} />}
        <Button
          type="button"
          // Solid rust would read as Delete
          variant={accent === 'rust' ? 'primary' : 'accent'}
          size="lg"
          aria-busy={waiting || undefined}
          onClick={() => { if (!waiting) void signIn() }}
        >
          {waiting ? 'Waiting for sign-in…' : error ? 'Try again' : 'Sign in'}
        </Button>
        {waiting && <button type="button" className={`${textButton} ${styles.cancel}`} onClick={cancel}>Cancel</button>}
        {withoutAccount && (
          <>
            <Button type="button" variant="outline" size="lg" disabled={waiting} onClick={withoutAccount.onPress}>Use without an account</Button>
            <p className={styles.note}>{withoutAccount.note}</p>
          </>
        )}
      </div>
    </main>
  )
}
