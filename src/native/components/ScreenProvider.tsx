import { createContext, useContext, useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react'
import type { HelpButtonProps } from './HelpButton'

export interface ScreenHelp extends Pick<HelpButtonProps, 'onAllTopics' | 'onTakeTour' | 'onContactSupport' | 'labels'> {
  /** Opens a help topic, given the `helpTopic` of the screen the person is on. */
  onTopic?: (topic: string) => void
}

/**
 * What the app can do without a connection:
 * - `edits` — look and make changes, which are saved on the phone and sync later
 * - `reads` — look at what was loaded before
 * - `none` — nothing
 */
export type OfflineSupport = 'edits' | 'reads' | 'none'

/** The part of `@react-native-community/datetimepicker`'s props that the steppers use. */
export interface DateTimePickerProps {
  value: Date
  mode: 'date' | 'time'
  display: 'default' | 'inline' | 'spinner'
  onChange: (event: { type: string }, date?: Date) => void
  minimumDate?: Date
  maximumDate?: Date
  is24Hour?: boolean
  themeVariant?: 'light' | 'dark'
}

/** The phone's calendar settings. `expo-localization`'s `getCalendars()[0]` is one. */
export interface PhoneCalendar {
  uses24hourClock: boolean | null
  /** 1 is Sunday and 7 is Saturday. */
  firstWeekday: number | null
}

export interface ScreenSettings {
  /** What Back does on a pushed `Screen` that has no `onBack` of its own: usually `() => router.back()`. */
  onBack?: () => void
  /** What the `?` on each `Screen` opens. A screen shows it when it has a `helpTopic`. */
  help?: ScreenHelp
  /**
   * The screens inside have a tab bar below them, which already clears the phone's bottom edge. Set it on a
   * `ScreenProvider` in the tabs layout.
   */
  tabBar?: boolean
  /** Whether the phone has a connection. When it comes back, an `ErrorState` on screen tries again by itself. */
  online?: boolean
  /**
   * What the app does today without a connection. Needs `online`. Tab roots then show the offline banner by
   * themselves, and `useOffline` says why a change can't be started.
   */
  offline?: OfflineSupport
  /** The app's name, for "Hopper needs a connection." */
  appName?: string
  /** `@react-native-community/datetimepicker`'s component. Without it, a stepper's value can't be pressed. */
  dateTimePicker?: ComponentType<DateTimePickerProps>
  /** For `TimeStepper` and `WeekHours`. Without it times follow the phone's language, and weeks start on Monday. */
  calendar?: PhoneCalendar
  /** Copies text, for the Copy button under an error's details. Without it there is no button. */
  onCopy?: (text: string) => void
}

export interface ScreenProviderProps extends ScreenSettings {
  children: ReactNode
}

/** A lift or a tunnel shouldn't flash the offline banner. */
const OFFLINE_BANNER_MS = 5000

interface ScreenContextValue extends ScreenSettings {
  /** Without a connection for long enough to say so. Kept here so it doesn't start again on each screen. */
  offlineAWhile?: boolean
}

const ScreenContext = createContext<ScreenContextValue>({})

const useOfflineAWhile = (online: boolean | undefined) => {
  const [waited, setWaited] = useState(false)
  useEffect(() => {
    if (online !== false) return setWaited(false)
    const timer = setTimeout(() => setWaited(true), OFFLINE_BANNER_MS)
    return () => clearTimeout(timer)
  }, [online])
  return online === false && waited
}

/** What the app told its screens: see {@link ScreenProvider}. */
export const useScreenSettings = () => useContext(ScreenContext)

/**
 * What every `Screen` in the app shares, so no screen repeats it. Put one at the root, inside
 * `NativeThemeProvider`, and a second with `tabBar` in the tabs layout: one inside another adds to it.
 *
 * @example
 * ```tsx
 * <ScreenProvider
 *   onBack={() => router.back()}
 *   online={isConnected}
 *   offline="edits"
 *   help={{ onTopic: (t) => openHelpPage(helpUrl(t)), onAllTopics: () => openHelpPage(helpUrl(null)), onTakeTour: startTour }}
 * >
 *   <Stack screenOptions={{ headerShown: false }} />
 * </ScreenProvider>
 * ```
 */
export const ScreenProvider = ({
  children, onBack, help, tabBar, online, offline, appName, dateTimePicker, calendar, onCopy,
}: ScreenProviderProps) => {
  const outer = useScreenSettings()
  const offlineAWhile = useOfflineAWhile(online)
  const value = useMemo<ScreenContextValue>(
    () => ({
      ...outer,
      ...(onBack && { onBack }),
      ...(help && { help }),
      ...(tabBar !== undefined && { tabBar }),
      ...(online !== undefined && { online, offlineAWhile }),
      ...(offline && { offline }),
      ...(appName && { appName }),
      ...(dateTimePicker && { dateTimePicker }),
      ...(calendar && { calendar }),
      ...(onCopy && { onCopy }),
    }),
    [outer, onBack, help, tabBar, online, offlineAWhile, offline, appName, dateTimePicker, calendar, onCopy],
  )
  return <ScreenContext.Provider value={value}>{children}</ScreenContext.Provider>
}
