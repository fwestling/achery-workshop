import { useEffect, useRef, useState } from 'react'
import { ScrollView, StatusBar, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { spacing } from 'achery-ui/tokens'
import type { GlyphName } from '../../types/components'
import { useTheme } from '../theme/ThemeContext'
import { Button } from './Button'
import { FormError } from './FormError'
import { Glyph } from './Glyph'
import { LinkButton } from './LinkButton'
import { useScreenSettings } from './ScreenProvider'

export interface SignInScreenProps {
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
   * Opens the Achery sign-in page in the system browser. Resolves `'cancelled'` when they closed it, which isn't an
   * error, and throws if it failed.
   */
  onSignIn: () => Promise<'done' | 'cancelled'>
  /** They pressed Cancel while waiting: close the browser page if it's still open. */
  onCancel?: () => void
  /**
   * What to say when `onSignIn` fails, or a function of its error: "Couldn’t sign in. The server isn’t answering."
   * @default "Couldn’t sign in. Try again in a moment."
   */
  failedMessage?: string | ((error: unknown) => string)
}

const OFFLINE = 'Couldn’t sign in. You’re offline, and signing in needs a connection.'
const MARK = 72
/** From the top of the glyph to the middle of the glyph and the name together: 72, a gap of 14, and a 31px line. */
const MARK_TO_MIDDLE = (MARK + 14 + 31) / 2
const TEXT_WIDTH = 290

/**
 * The one screen every app uses for signing in. An app gives it a glyph, a name and a pitch; everything else is fixed.
 * It is the whole screen, with no header, tab bar, help or banner.
 *
 * The glyph and name are in the middle of the screen and stay there whatever else appears, so a launch image of a 72px
 * glyph, a 14px gap and the name at 26px, centred, turns into this without a jump.
 *
 * With `online` on the `ScreenProvider`, it says so when there is no connection and doesn't open the browser.
 *
 * @example
 * ```tsx
 * <SignInScreen glyph="gift" name="Linkage" pitch="Wishlists for the people you buy for." onSignIn={signIn} />
 * ```
 */
export const SignInScreen = ({ glyph, name, pitch, reason, withoutAccount, onSignIn, onCancel, failedMessage }: SignInScreenProps) => {
  const { tokens, dark, accent, font } = useTheme()
  const insets = useSafeAreaInsets()
  const window = useWindowDimensions()
  const { online } = useScreenSettings()
  const [height, setHeight] = useState(window.height)
  const [waiting, setWaiting] = useState(false)
  const [error, setError] = useState<string>()

  // Cancelling, or leaving, forgets the attempt: its answer no longer changes anything here
  const attempt = useRef(0)
  useEffect(() => () => { attempt.current += 1 }, [])

  const signIn = async () => {
    setError(undefined)
    if (online === false) {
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
    <View
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={{ flex: 1, backgroundColor: tokens.bg, paddingLeft: insets.left, paddingRight: insets.right }}
    >
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <ScrollView
        style={{ flex: 1 }}
        bounces={false}
        contentContainerStyle={{ alignItems: 'center', paddingHorizontal: spacing.sp9, paddingBottom: spacing.sp6 }}
      >
        {/* Measured from the top of the screen, so what is at the bottom can't move it */}
        <View style={{ minHeight: height / 2 - MARK_TO_MIDDLE, justifyContent: 'flex-end', paddingTop: insets.top + spacing.sp6, paddingBottom: 22 }}>
          <Text
            accessibilityLabel="Achery Workshop"
            style={{ fontSize: 12, letterSpacing: 0.72, textTransform: 'uppercase', color: tokens.fg2, ...font('body', 'semibold') }}
          >
            Achery Workshop
          </Text>
        </View>
        <Glyph name={glyph} size={MARK} color={tokens.accent} />
        <Text
          accessibilityRole="header"
          style={{ marginTop: 14, marginBottom: spacing.sp4, fontSize: 26, lineHeight: 31, textAlign: 'center', color: tokens.fg, ...font('display', 'bold') }}
        >
          {name}
        </Text>
        <Text style={{ maxWidth: TEXT_WIDTH, fontSize: 16, lineHeight: 23, textAlign: 'center', color: tokens.fg2, ...font('body') }}>{pitch}</Text>
        {reason && (
          <View style={{ maxWidth: TEXT_WIDTH, marginTop: spacing.sp7, paddingTop: 18, borderTopWidth: 1, borderTopColor: tokens.borderMute }}>
            <Text style={{ fontSize: 16, lineHeight: 23, textAlign: 'center', color: tokens.fg, ...font('body') }}>{reason}</Text>
          </View>
        )}
      </ScrollView>
      <View style={{ gap: spacing.sp5, paddingTop: spacing.sp5, paddingHorizontal: spacing.sp6, paddingBottom: 14 + insets.bottom }}>
        {error && <FormError message={error} />}
        {waiting && <LinkButton label="Cancel" onPress={cancel} style={{ alignSelf: 'center', alignItems: 'center', marginBottom: -spacing.sp4 }} />}
        <Button
          // Solid rust would read as Delete
          variant={accent === 'rust' ? 'primary' : 'accent'}
          busy={waiting}
          onPress={() => void signIn()}
          style={{ alignSelf: 'stretch' }}
        >
          {waiting ? 'Waiting for sign-in…' : error ? 'Try again' : 'Sign in'}
        </Button>
        {withoutAccount && (
          <>
            <Button variant="outline" disabled={waiting} onPress={withoutAccount.onPress} style={{ alignSelf: 'stretch' }}>
              Use without an account
            </Button>
            <Text style={{ fontSize: 14, lineHeight: 20, textAlign: 'center', color: tokens.fg2, ...font('body') }}>{withoutAccount.note}</Text>
          </>
        )}
      </View>
    </View>
  )
}
