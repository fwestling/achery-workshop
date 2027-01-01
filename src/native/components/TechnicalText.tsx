import { useState } from 'react'
import { Text, type ViewStyle } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { announce } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { Button } from './Button'
import { useScreenSettings } from './ScreenProvider'

/** An error as the machine put it, for support. It only ever shows in a details sheet. */
export const TechnicalText = ({ children }: { children: string }) => {
  const { tokens, font } = useTheme()
  return (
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
      {children}
    </Text>
  )
}

/** Nothing when the `ScreenProvider` has no `onCopy`. */
export const CopyButton = ({ text, label, style }: { text: string; label: string; style?: ViewStyle }) => {
  const { onCopy } = useScreenSettings()
  const [copied, setCopied] = useState(false)
  if (!onCopy) return null
  return (
    <Button variant="outline" {...(style && { style })} onPress={() => { onCopy(text); setCopied(true); announce('Copied') }}>
      {copied ? 'Copied' : label}
    </Button>
  )
}
