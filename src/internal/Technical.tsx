import { useState } from 'react'
import { Button } from '../components/Button/Button'
import { technical } from './Technical.css'

/** An error as the machine put it, for support. It only ever shows in a dialog, never in a message. */
export const TechnicalText = ({ children }: { children: string }) => <pre className={technical}>{children}</pre>

export const CopyButton = ({ text, label = 'Copy' }: { text: string; label?: string }) => {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})
  }
  return (
    <Button type="button" variant="outline" glyph={copied ? 'tick' : 'copy'} onClick={copy}>{copied ? 'Copied' : label}</Button>
  )
}
