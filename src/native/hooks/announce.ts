import { AccessibilityInfo } from 'react-native'

/** Reads a message out to VoiceOver or TalkBack. Parts without text are left out. */
export const announce = (...parts: (string | undefined)[]) =>
  AccessibilityInfo.announceForAccessibility(parts.filter(Boolean).join(' '))
