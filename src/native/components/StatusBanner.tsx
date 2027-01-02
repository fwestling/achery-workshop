import { useEffect, useState } from 'react'
import { Linking, Pressable, Text, View, useWindowDimensions } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { announce, announceAfter } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { BottomSheet } from './BottomSheet'
import { Button } from './Button'
import { Glyph } from './Glyph'
import { LinkButton } from './LinkButton'
import { ListRow } from './ListRow'
import { Marker } from './Marker'
import { CopyButton, TechnicalText } from './TechnicalText'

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
  /** A page that says more, for an administrator's notice. It opens in the browser. */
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
}

// Each banner is read out once, not again on every screen that shows it
const onScreen = new Map<string, number>()
const STILL_SHOWN_MS = 1000

const useAnnounceOnce = (message: string, interrupt: boolean) => {
  // "3 changes" becoming "4 changes" is the same banner
  const key = message.replace(/\d+/g, '#')
  useEffect(() => {
    const showing = onScreen.get(key) ?? 0
    onScreen.set(key, showing + 1)
    if (!showing) (interrupt ? announce : announceAfter)(message)
    return () => {
      // A moment later, so moving to another screen that shows it too doesn't count as new
      setTimeout(() => {
        const left = (onScreen.get(key) ?? 1) - 1
        if (left > 0) onScreen.set(key, left)
        else onScreen.delete(key)
      }, STILL_SHOWN_MS)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the count in the message isn't a reason to say it again
  }, [key, interrupt])
}

/**
 * One line under the header about a condition that is still going on. It goes in a `Screen`'s `banner`, one at a
 * time. For the result of something just done use a toast, and for a decision that can't wait, `useConfirm`.
 *
 * When several apply, show the first of: update required, signed out, offline (`OfflineBanner`), sync failed, sync
 * paused, a feature that is off, a notice from the administrator.
 *
 * @example
 * ```tsx
 * <Screen variant="tab" title="Tasks" banner={syncFailed && (
 *   <StatusBanner level="caution" message="Couldn’t sync. 3 changes are saved on this phone."
 *     action={{ label: 'Retry', onPress: sync, busy: syncing }} />
 * )}>…</Screen>
 * ```
 */
export const StatusBanner = ({ level, message, action, link, onDismiss, details }: StatusBannerProps) => {
  const { tokens, font } = useTheme()
  const { height } = useWindowDimensions()
  const [open, setOpen] = useState(false)
  useAnnounceOnce(message, level === 'stop')

  const stop = level === 'stop'
  const color = stop ? tokens.bg : tokens.fg
  const text = (
    // Two lines is a limit on the wording. One that needs more gets it, since the end often says their data is safe.
    <Text style={{ flex: 1, fontSize: 14, lineHeight: 20, color, ...font('body') }}>{message}</Text>
  )
  const line = { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 10 } as const
  const marker = stop ? <Marker color={tokens.bg} edge={tokens.bg} /> : <Marker color={level === 'note' ? tokens.info : tokens.warn} />
  const close = () => setOpen(false)

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        minHeight: 44,
        paddingHorizontal: spacing.sp6,
        backgroundColor: stop ? tokens.fg : tokens.bg2,
        borderBottomWidth: 1,
        borderBottomColor: tokens.border,
      }}
    >
      {details ? (
        <Pressable
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={message}
          accessibilityHint="Shows details"
          style={({ pressed }) => [line, pressed && { opacity: 0.7 }]}
        >
          {marker}
          {text}
        </Pressable>
      ) : (
        <View style={line}>
          {marker}
          {text}
        </View>
      )}
      {action && (
        // Level with the first line of the message
        <LinkButton strong {...(stop && { color })} label={action.label} busy={action.busy ?? false} onPress={action.onPress} style={{ marginTop: -2, alignItems: 'flex-end' }} />
      )}
      {link && (
        <LinkButton
          role="link"
          strong
          {...(stop && { color })}
          label={link.label ?? 'More'}
          onPress={() => void Linking.openURL(link.href).catch(() => {})}
          style={{ marginTop: -2, alignItems: 'flex-end' }}
        />
      )}
      {!stop && onDismiss && !action && (
        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          style={{ width: 44, height: 44, marginTop: -2, marginRight: -spacing.sp5, alignItems: 'center', justifyContent: 'center' }}
        >
          <Glyph name="close" size={16} color={tokens.fg} />
        </Pressable>
      )}
      {open && details && (
        <BottomSheet open onClose={close} title={details.title} titleStyle="heading" maxContentHeight={height * 0.7}>
          <View style={{ paddingHorizontal: spacing.sp6, paddingBottom: spacing.sp5 }}>
            <Text style={{ fontSize: 16, lineHeight: 23, color: tokens.fg2, ...font('body') }}>{details.body}</Text>
            {details.facts && (
              <View style={{ marginTop: spacing.sp4 }}>
                {details.facts.map((fact, i) => (
                  <ListRow key={fact.label} title={fact.label} value={fact.value} last={i === details.facts!.length - 1} />
                ))}
              </View>
            )}
            {details.technical && <View style={{ marginTop: spacing.sp5 }}><TechnicalText>{details.technical}</TechnicalText></View>}
            <View style={{ flexDirection: 'row', gap: spacing.sp5, marginTop: spacing.sp5 }}>
              {details.technical && <CopyButton text={details.technical} label="Copy details" style={{ flex: 1 }} />}
              {action && (
                <Button variant="primary" busy={action.busy ?? false} onPress={() => { close(); action.onPress() }} style={{ flex: 1 }}>{action.label}</Button>
              )}
            </View>
          </View>
        </BottomSheet>
      )}
    </View>
  )
}
