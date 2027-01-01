import { useCallback } from 'react'
import { useScreenSettings, type OfflineSupport } from './ScreenProvider'
import { StatusBanner } from './StatusBanner'
import { useToast } from './Toast'

const ORDER: OfflineSupport[] = ['none', 'reads', 'edits']

/** A feature may do less than the app as a whole, never more. */
const least = (app: OfflineSupport, feature: OfflineSupport = app) =>
  ORDER.indexOf(feature) < ORDER.indexOf(app) ? feature : app

export interface OfflineState {
  /** There is no connection now. */
  offline: boolean
  /** It has been gone for 5 seconds, so a banner may say so. */
  bannerDue: boolean
  /** What can be done without one. */
  support: OfflineSupport
  /** A change can be made now: there is a connection, or changes are kept on the phone. */
  canChange: boolean
  /**
   * Starts a change, or when that needs a connection there isn't, says so in a toast and starts nothing. `what`
   * begins the sentence: "Making a list" says "You’re offline. Making a list needs a connection."
   */
  startChange: (what: string, start: () => void) => void
}

/**
 * Whether the phone is offline and what the person can still do, from the `ScreenProvider`'s `online` and `offline`.
 * Pass what a feature supports when it's less than the app: `useOffline('reads')`.
 *
 * Buttons stay as they are when there's no connection. A greyed-out one doesn't say why; the toast does.
 *
 * @example
 * ```tsx
 * const { startChange } = useOffline()
 * <Screen variant="tab" title="Lists" action={{ label: 'New list', onPress: () => startChange('Making a list', newList) }}>
 * ```
 */
export const useOffline = (feature?: OfflineSupport): OfflineState => {
  const settings = useScreenSettings()
  const { toast } = useToast()
  const offline = settings.online === false
  const support = least(settings.offline ?? 'none', feature)
  const canChange = !offline || support === 'edits'
  const startChange = useCallback(
    (what: string, start: () => void) => {
      if (canChange) start()
      else toast({ title: `You’re offline. ${what} needs a connection.` })
    },
    [canChange, toast],
  )
  return { offline, bannerDue: settings.offlineAWhile ?? false, support, canChange, startChange }
}

export interface OfflineBannerProps {
  /** When this screen's feature does less than the app as a whole. */
  support?: OfflineSupport
}

/**
 * The offline `StatusBanner`, worded for what the app can do. It shows nothing until the connection has been gone for
 * 5 seconds. Tab roots show it by themselves; give it to a pushed `Screen` where being offline changes what the
 * person can do there.
 */
export const OfflineBanner = ({ support: feature }: OfflineBannerProps) => {
  const { appName = 'This app' } = useScreenSettings()
  const { bannerDue, support } = useOffline(feature)
  if (!bannerDue) return null
  const says: Record<OfflineSupport, string> = {
    edits: 'Changes are saved on this phone and will sync when you’re back.',
    reads: 'You can look, but changes need a connection.',
    none: `${appName} needs a connection.`,
  }
  return <StatusBanner level="caution" message={`You’re offline. ${says[support]}`} />
}
