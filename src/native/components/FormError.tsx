import { useEffect } from 'react'
import { Text, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { announce } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { LinkButton } from './LinkButton'
import { Marker } from './Marker'

export interface FormErrorProps {
  /** "2 things need fixing.", or why the save failed and that what they typed is still here. */
  message: string
  /** "Show first", which focuses the first field to fix. `Screen` scrolls it into view. */
  action?: { label: string; onPress: () => void }
}

/**
 * One line directly above Save that says why the form wasn't saved. A `Screen` shows it with `pinned.error`, and
 * `useConfirm` when its `onConfirm` fails. What is wrong with one field goes under it, as the `Field`'s `error`.
 *
 * It interrupts screen readers.
 */
export const FormError = ({ message, action }: FormErrorProps) => {
  const { tokens, font } = useTheme()
  useEffect(() => { announce(message) }, [message])
  return (
    <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
      <Marker color={tokens.danger} />
      <Text style={{ flex: 1, fontSize: 14, lineHeight: 20, color: tokens.fg, ...font('body') }}>{message}</Text>
      {action && (
        <LinkButton strong label={action.label} onPress={action.onPress} style={{ marginVertical: -spacing.sp5, alignItems: 'flex-end' }} />
      )}
    </View>
  )
}
