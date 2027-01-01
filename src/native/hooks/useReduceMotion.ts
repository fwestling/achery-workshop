import { useSyncExternalStore } from 'react'
import { AccessibilityInfo } from 'react-native'

// One answer and one subscription for the whole app, started by the first component that asks. So a component that
// mounts later knows from its first render, and a list of toggles doesn't query the phone once each.
let reduceMotion = false
let started = false
const listeners = new Set<() => void>()

const update = (on: boolean) => {
  if (on === reduceMotion) return
  reduceMotion = on
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  if (!started) {
    started = true
    AccessibilityInfo.isReduceMotionEnabled()
      .then(update)
      .catch(() => {})
    AccessibilityInfo.addEventListener('reduceMotionChanged', update)
  }
  return () => {
    listeners.delete(listener)
  }
}

/** Follows the system's Reduce Motion setting. */
export const useReduceMotion = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => reduceMotion,
    () => false,
  )
