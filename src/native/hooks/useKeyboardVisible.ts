import { useEffect, useState } from 'react'
import { Keyboard, Platform } from 'react-native'

/** True while the on-screen keyboard is up, or on iOS as soon as it starts to move. */
export const useKeyboardVisible = (): boolean => {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const ios = Platform.OS === 'ios'
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setVisible(true))
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setVisible(false))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])
  return visible
}
