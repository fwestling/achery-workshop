import { Button, type ButtonProps } from '../components/Button/Button'
import { spinner } from '../components/Button/Button.css'
import { Glyph } from '../glyphs/Glyph'

/**
 * A button that can be waiting for what it started. Unlike `loading` it isn't disabled meanwhile, which would drop the
 * focus of whoever pressed it; pressing it again does nothing.
 */
export const BusyButton = ({ busy, glyph, onClick, children, ...props }: ButtonProps & { busy: boolean }) => (
  <Button
    {...props}
    {...(glyph && !busy && { glyph })}
    aria-busy={busy || undefined}
    onClick={(event) => {
      if (busy) event.preventDefault()
      else onClick?.(event)
    }}
  >
    {busy && <span className={spinner}><Glyph name="spinner" size={16} aria-hidden="true" /></span>}
    {children}
  </Button>
)
