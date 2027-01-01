import { useCallback, useEffect, useRef, useState } from 'react'
import { Text, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { announce } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { BottomSheet } from './BottomSheet'
import { Button } from './Button'
import { LinkButton } from './LinkButton'
import { useScreenSettings } from './ScreenProvider'
import { StateMessage } from './StateMessage'

interface Retryable {
  /** Loads it again. The button shows it's busy until the promise settles. */
  onRetry: () => Promise<unknown>
  /** The technical text, for support. It opens in a sheet, never in the message. */
  detail?: string
}

export interface FailedStateProps extends Retryable {
  /** The whole screen couldn't load, and there is nothing older to show. */
  kind: 'failed'
  /** "Couldn’t load your lists" */
  title: string
  /** Why, if known, and what happened to their data: "You’re offline. Nothing was changed." */
  hint: string
}

export interface GoneStateProps {
  /** It was deleted, or is no longer shared. There is no Retry. */
  kind: 'gone'
  title: string
  hint: string
  back: { label: string; onPress: () => void }
}

export interface SectionErrorProps extends Retryable {
  /** One `Section` couldn't load, and the rest of the screen did. */
  kind: 'section'
  /** "Couldn’t load the comments." */
  title: string
}

export type ErrorStateProps = FailedStateProps | GoneStateProps | SectionErrorProps

const TRIED_AGAIN = 'Tried again just now.'
// A load that worked replaces this with the content a moment after its promise settles
const SETTLE_MS = 150

/** Runs `onRetry`, once at a time, and again by itself when the connection comes back. */
const useRetry = (onRetry: () => Promise<unknown>) => {
  const { online } = useScreenSettings()
  const [busy, setBusy] = useState(false)
  const [failedAgain, setFailedAgain] = useState(false)
  const running = useRef(false)
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = useRef(onRetry)
  useEffect(() => { latest.current = onRetry }, [onRetry])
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
        announce(TRIED_AGAIN)
      }, SETTLE_MS)
    }
    // Still here afterwards means it failed, whether or not the promise said so
    latest.current().then(done, done)
  }, [])

  const wasOnline = useRef(online)
  useEffect(() => {
    if (wasOnline.current === false && online) retry()
    wasOnline.current = online
  }, [online, retry])

  return { busy, failedAgain, retry }
}

/**
 * What a screen or section shows when its content couldn't be loaded: what failed, what happened to the person's
 * data, and what to press. Only when there is nothing older to show: a saved copy is better, under a banner.
 *
 * With a `ScreenProvider` that knows `online`, it retries by itself when the connection comes back.
 *
 * @example
 * ```tsx
 * <ErrorState kind="failed" title="Couldn’t load your lists" hint="The server isn’t answering. Nothing was changed." onRetry={refetch} />
 * <ErrorState kind="gone" title="This list isn’t here any more" hint="It was deleted, or it’s no longer shared with you."
 *   back={{ label: 'Back to lists', onPress: goToLists }} />
 * <Section title="Comments"><ErrorState kind="section" title="Couldn’t load the comments." onRetry={refetch} /></Section>
 * ```
 */
export const ErrorState = (props: ErrorStateProps) => {
  const hint = props.kind === 'section' ? undefined : props.hint
  useEffect(() => {
    announce(hint ? `${props.title}.` : props.title, hint)
  }, [props.title, hint])

  if (props.kind === 'gone') return <Gone {...props} />
  return props.kind === 'failed' ? <Failed {...props} /> : <SectionError {...props} />
}

const Gone = ({ title, hint, back }: GoneStateProps) => {
  const { tokens } = useTheme()
  return (
    <StateMessage glyph="compass" color={tokens.fg2} title={title} hint={hint}>
      <Button variant="outline" onPress={back.onPress}>{back.label}</Button>
    </StateMessage>
  )
}

const Failed = ({ title, hint, onRetry, detail }: FailedStateProps) => {
  const { tokens, font } = useTheme()
  const { busy, failedAgain, retry } = useRetry(onRetry)
  return (
    <StateMessage glyph="plug" color={tokens.fg2} title={title} hint={hint}>
      <Button variant="accent" onPress={retry} busy={busy}>Retry</Button>
      {failedAgain && (
        <Text style={{ marginTop: spacing.sp5, fontSize: 14, color: tokens.fg2, ...font('body') }}>{TRIED_AGAIN}</Text>
      )}
      {detail && <Details detail={detail} />}
    </StateMessage>
  )
}

const SectionError = ({ title, onRetry, detail }: SectionErrorProps) => {
  const { tokens, font } = useTheme()
  const { busy, failedAgain, retry } = useRetry(onRetry)
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sp5, minHeight: 56 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, color: tokens.fg, ...font('body') }}>{title}</Text>
          {failedAgain && <Text style={{ fontSize: 14, color: tokens.fg2, ...font('body') }}>{TRIED_AGAIN}</Text>}
        </View>
        <LinkButton strong label="Retry" busy={busy} onPress={retry} style={{ alignSelf: 'center', alignItems: 'flex-end' }} />
      </View>
      {detail && <Details detail={detail} />}
    </View>
  )
}

const Details = ({ detail }: { detail: string }) => {
  const { tokens, font } = useTheme()
  const { onCopy } = useScreenSettings()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  return (
    <>
      <LinkButton label="Details" onPress={() => { setCopied(false); setOpen(true) }} />
      {open && (
        <BottomSheet open onClose={() => setOpen(false)} title="Details" showClose>
          <View style={{ padding: spacing.sp6, gap: spacing.sp5 }}>
            <Text
              selectable
              style={{
                paddingVertical: 10,
                paddingHorizontal: spacing.sp5,
                fontSize: 12,
                lineHeight: 18,
                color: tokens.fg,
                backgroundColor: tokens.bg2,
                borderWidth: 1,
                borderColor: tokens.borderMute,
                ...font('mono'),
              }}
            >
              {detail}
            </Text>
            {onCopy && (
              <Button variant="outline" onPress={() => { onCopy(detail); setCopied(true); announce('Copied') }}>
                {copied ? 'Copied' : 'Copy'}
              </Button>
            )}
          </View>
        </BottomSheet>
      )}
    </>
  )
}
