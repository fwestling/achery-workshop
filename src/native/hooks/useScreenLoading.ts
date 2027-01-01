import { useEffect, useRef, useState } from 'react'

/** A load faster than this shows nothing in between. */
export const SKELETON_DELAY_MS = 300
/** Once the skeleton shows, it stays at least this long. */
const SKELETON_MIN_MS = 300
/** When the skeleton says the connection looks slow. */
export const SLOW_MS = 10_000
/** When it gives up, and the screen shows an `ErrorState`. */
const TIMEOUT_MS = 30_000

export interface ScreenLoading {
  /** Show the `ScreenSkeleton`. */
  loading: boolean
  /** It has been 30 seconds: show an `ErrorState` instead. */
  timedOut: boolean
}

/**
 * When to show a `ScreenSkeleton`, and when to give up. Pass it whether the *first* load is still running, with
 * nothing older to show. A skeleton that has just appeared stays for 300ms, so it doesn't flicker past.
 *
 * @example
 * ```tsx
 * const { loading, timedOut } = useScreenLoading(lists.isPending)
 * if (timedOut || lists.isError) return <ErrorState kind="failed" … />
 * if (loading) return <ScreenSkeleton preset="cards" />
 * ```
 */
export const useScreenLoading = (isLoading: boolean): ScreenLoading => {
  const [held, setHeld] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const startedAt = useRef(0)

  useEffect(() => {
    if (!isLoading) return
    startedAt.current = Date.now()
    setHeld(true)
    const timer = setTimeout(() => setTimedOut(true), TIMEOUT_MS)
    return () => {
      clearTimeout(timer)
      setTimedOut(false)
    }
  }, [isLoading])

  useEffect(() => {
    if (isLoading || !held) return
    const shownFor = Date.now() - startedAt.current - SKELETON_DELAY_MS
    if (shownFor < 0 || shownFor >= SKELETON_MIN_MS) {
      setHeld(false)
      return
    }
    const timer = setTimeout(() => setHeld(false), SKELETON_MIN_MS - shownFor)
    return () => clearTimeout(timer)
  }, [isLoading, held])

  return { loading: (isLoading || held) && !timedOut, timedOut: isLoading && timedOut }
}
