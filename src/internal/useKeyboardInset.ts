import { useEffect, useState } from 'react'

/**
 * How much of the bottom of the window a phone's keyboard covers, in px. Something fixed to the bottom stays behind
 * the keyboard otherwise, since the page itself doesn't get shorter.
 */
export const useKeyboardInset = (active: boolean): number => {
  const [inset, setInset] = useState(0)
  useEffect(() => {
    const viewport = window.visualViewport
    if (!active || !viewport) return
    const measure = () => {
      // Zooming in shrinks it too, and isn't a keyboard
      const covered = viewport.scale > 1.01 ? 0 : window.innerHeight - viewport.height - viewport.offsetTop
      setInset(Math.max(0, Math.round(covered)))
    }
    measure()
    viewport.addEventListener('resize', measure)
    viewport.addEventListener('scroll', measure)
    return () => {
      viewport.removeEventListener('resize', measure)
      viewport.removeEventListener('scroll', measure)
      setInset(0)
    }
  }, [active])
  return inset
}
