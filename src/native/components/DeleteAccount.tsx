import { useRef, useState } from 'react'
import { Keyboard, Text, View, type TextInput } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { announce } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { Field, Input } from './Input'
import { ListRow } from './ListRow'
import { useOffline } from './Offline'
import { Screen } from './Screen'
import { Section } from './Section'
import { WarnNote } from './WarnNote'

export interface DeleteAccountProps {
  /** Real counts from their account: "Your 6 lists and 34 items". */
  goes: string[]
  /**
   * Always includes their Achery sign-in, and how to remove that too: "Your Achery sign-in, which other Achery apps
   * use. To remove it too, email privacy@achery.dev."
   */
  stays: string[]
  /** Someone else depends on the account and has to take over first. There is then no way to delete it from here. */
  blocked?: { reason: string; action: { label: string; onPress: () => void } }
  /** If the app can export: "Download a copy". */
  onExport?: () => Promise<void>
  /** What the copy is: "Lists and items, as a CSV file". */
  exportDetail?: string
  /**
   * Deletes it, then signs out. Go to sign-in with a toast: "Your account was deleted." The button stays busy until
   * this screen has gone.
   */
  onDelete: () => Promise<void>
  /**
   * What to say when `onDelete` fails, or a function of its error.
   * @default "Couldn’t delete your account. Nothing was deleted."
   */
  failedMessage?: string | ((error: unknown) => string)
  /** Defaults to the `ScreenProvider`'s. */
  onBack?: () => void
}

const WORD = 'DELETE'
const TYPE_IT = `Type ${WORD} to confirm`

/**
 * The one screen every app uses for deleting an account: what goes, what stays, a copy first, then typing DELETE.
 * Opened from the last row of Settings. It is the whole screen, so don't put it in a `Screen`.
 *
 * Typing the word replaces a second dialog. The button is never greyed out: it says what is missing. Without a
 * connection it says that in a toast, so it needs a `ToastProvider`.
 *
 * @example
 * ```tsx
 * <DeleteAccount
 *   goes={['Your 6 lists and 34 items', 'Claims you made on other people’s lists']}
 *   stays={['Lists other people shared with you', 'Your Achery sign-in, which other Achery apps use. …']}
 *   onExport={shareCsv}
 *   exportDetail="Lists and items, as a CSV file"
 *   onDelete={async () => { await deleteAccount(); await signOut() }}
 * />
 * ```
 */
export const DeleteAccount = ({ goes, stays, blocked, onExport, exportDetail, onDelete, failedMessage, onBack }: DeleteAccountProps) => {
  const { tokens, font } = useTheme()
  // Never kept for later, whatever the rest of the app can do offline
  const { startChange } = useOffline('reads')
  const [typed, setTyped] = useState('')
  const [asked, setAsked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const running = useRef(false)
  const fieldRef = useRef<TextInput>(null)
  const confirmed = typed.trim().toUpperCase() === WORD

  const remove = async () => {
    if (running.current) return
    if (!confirmed) {
      setAsked(true)
      fieldRef.current?.focus()
      announce(`${TYPE_IT}.`)
      return
    }
    running.current = true
    Keyboard.dismiss()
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

  return (
    <Screen
      variant="pushed"
      title="Delete account"
      {...(onBack && { onBack })}
      pinned={blocked ? blocked.action : {
        label: error ? 'Try again' : 'Delete account',
        tone: 'danger',
        busy,
        onPress: () => startChange('Deleting your account', () => void remove()),
        error: error ? { message: error } : undefined,
      }}
    >
      {blocked && (
        <Text style={{ marginTop: spacing.sp6, fontSize: 16, lineHeight: 23, color: tokens.fg, ...font('body') }}>{blocked.reason}</Text>
      )}
      <Section title="What goes" first={!blocked}><Squares items={goes} filled /></Section>
      <Section title="What stays"><Squares items={stays} /></Section>
      {onExport && <Section title="Before you go"><CopyRow onExport={onExport} detail={exportDetail} /></Section>}
      {!blocked && (
        <View style={{ marginTop: onExport ? 0 : spacing.sp6, gap: spacing.sp2 }}>
          <WarnNote>This can’t be undone.</WarnNote>
          <Field label={TYPE_IT} {...(asked && !confirmed && { error: `${TYPE_IT}.` })}>
            <Input
              ref={fieldRef}
              value={typed}
              onChangeText={setTyped}
              editable={!busy}
              autoCapitalize="characters"
              autoCorrect={false}
              spellCheck={false}
              autoComplete="off"
              style={{ minHeight: 44 }}
            />
          </Field>
        </View>
      )}
    </Screen>
  )
}

/** Filled for what goes, hollow for what stays. The headings say which is which. */
const Squares = ({ items, filled = false }: { items: string[]; filled?: boolean }) => {
  const { tokens, font } = useTheme()
  return (
    <View>
      {items.map((item) => (
        <View key={item} style={{ flexDirection: 'row', gap: 11, paddingVertical: spacing.sp3 }}>
          <View style={{ width: 7, height: 7, marginTop: 9, borderWidth: 1, borderColor: tokens.fg2, ...(filled && { backgroundColor: tokens.fg2 }) }} />
          <Text style={{ flex: 1, fontSize: 16, lineHeight: 23, color: tokens.fg, ...font('body') }}>{item}</Text>
        </View>
      ))}
    </View>
  )
}

const CopyRow = ({ onExport, detail }: { onExport: () => Promise<void>; detail: string | undefined }) => {
  const [state, setState] = useState<'ready' | 'working' | 'failed'>('ready')
  const failed = 'Couldn’t make a copy. Try again in a moment.'
  const says = state === 'working' ? 'Getting your copy ready…' : state === 'failed' ? failed : detail

  const download = async () => {
    if (state === 'working') return
    setState('working')
    try {
      await onExport()
      setState('ready')
    } catch {
      setState('failed')
      announce(failed)
    }
  }
  return <ListRow title="Download a copy" {...(says && { detail: says })} wrap last onPress={() => void download()} />
}
