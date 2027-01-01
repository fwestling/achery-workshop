import { AccessibilityInfo, Platform, type View } from 'react-native'

/** Reads a message out to VoiceOver or TalkBack, over whatever it is saying. Parts without text are left out. */
export const announce = (...parts: (string | undefined)[]) =>
  AccessibilityInfo.announceForAccessibility(parts.filter(Boolean).join(' '))

/** The same, but after what it is already saying (iOS; Android has no queue). */
export const announceAfter = (...parts: (string | undefined)[]) => {
  const message = parts.filter(Boolean).join(' ')
  if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true })
  else AccessibilityInfo.announceForAccessibility(message)
}

/** Moves VoiceOver's or TalkBack's focus. Without one of them running it does nothing. */
export const focusScreenReader = (view: View | null) => {
  // react-native-web has neither the event nor the need: its dialogs move focus themselves
  if (view && Platform.OS !== 'web') AccessibilityInfo.sendAccessibilityEvent(view, 'focus')
}

/** react-native-web always answers yes, which would change what the docs site shows. */
export const isScreenReaderOn = (): Promise<boolean> =>
  Platform.OS === 'web' ? Promise.resolve(false) : AccessibilityInfo.isScreenReaderEnabled().catch(() => false)
