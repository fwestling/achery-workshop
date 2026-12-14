import { useEffect } from 'react'

const warned = new Set<string>()

const isDev = () =>
  typeof process === 'undefined' || process.env?.['NODE_ENV'] !== 'production'

/** Warns once per message, outside production builds. */
export function warnDeprecated(message: string) {
  if (!isDev() || warned.has(message)) return
  warned.add(message)
  // eslint-disable-next-line no-console
  console.warn(`[achery-ui] ${message}`)
}

/** Warns once, after mount, when `when` is true. */
export function useDeprecation(when: boolean, message: string) {
  useEffect(() => {
    if (when) warnDeprecated(message)
  }, [when, message])
}
