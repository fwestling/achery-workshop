import { useEffect, useRef, useState } from 'react'

const WAIT_MS = 200

/**
 * A field's text, sent on 200ms after the last key. `flush` sends it now. A `value` that changes from outside replaces
 * the text. `normal` is what the sent text comes back as ("10.0" as "10"), so that isn't taken for a change from outside.
 */
export const useDelayed = (value: string, onSend: (text: string) => void, normal: (text: string) => string = (text) => text) => {
  const [text, setText] = useState(value)
  const latest = useRef(onSend)
  useEffect(() => { latest.current = onSend })
  const sent = useRef(value)
  useEffect(() => {
    if (value === sent.current) return
    sent.current = value
    setText(value)
  }, [value])

  const send = (next: string) => {
    const sending = normal(next)
    if (sending === sent.current) return
    sent.current = sending
    latest.current(next)
  }
  useEffect(() => {
    if (normal(text) === sent.current) return
    const timer = setTimeout(() => send(text), WAIT_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new text starts the wait again
  }, [text])

  return { text, setText, send, flush: () => send(text) }
}
