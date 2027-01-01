import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { HelpButtonProps } from './HelpButton'

export interface ScreenHelp extends Pick<HelpButtonProps, 'onAllTopics' | 'onTakeTour' | 'onContactSupport' | 'labels'> {
  /** Opens a help topic, given the `helpTopic` of the screen the person is on. */
  onTopic?: (topic: string) => void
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
  /** Copies text, for the Copy button under an error's details. Without it there is no button. */
  onCopy?: (text: string) => void
}

export interface ScreenProviderProps extends ScreenSettings {
  children: ReactNode
}

const ScreenContext = createContext<ScreenSettings>({})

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
 *   help={{ onTopic: (t) => openHelpPage(helpUrl(t)), onAllTopics: () => openHelpPage(helpUrl(null)), onTakeTour: startTour }}
 * >
 *   <Stack screenOptions={{ headerShown: false }} />
 * </ScreenProvider>
 * ```
 */
export const ScreenProvider = ({ children, onBack, help, tabBar, online, onCopy }: ScreenProviderProps) => {
  const outer = useScreenSettings()
  const value = useMemo<ScreenSettings>(
    () => ({
      ...outer,
      ...(onBack && { onBack }),
      ...(help && { help }),
      ...(tabBar !== undefined && { tabBar }),
      ...(online !== undefined && { online }),
      ...(onCopy && { onCopy }),
    }),
    [outer, onBack, help, tabBar, online, onCopy],
  )
  return <ScreenContext.Provider value={value}>{children}</ScreenContext.Provider>
}
