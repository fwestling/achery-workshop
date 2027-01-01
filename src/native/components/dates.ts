export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
] as const

/** "Mon 23 Jun 2025" */
export const shortDate = (date: Date) =>
  `${DAYS[date.getDay()]!.slice(0, 3)} ${date.getDate()} ${MONTHS[date.getMonth()]!.slice(0, 3)} ${date.getFullYear()}`

/** "Monday 23 June 2025" */
export const fullDate = (date: Date) =>
  `${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`

/** The same time of day, on another day. */
export const addDays = (date: Date, days: number) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** Negative, zero or positive: which day comes first, whatever the time on each. */
export const compareDays = (a: Date, b: Date) =>
  new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime() - new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()

export const DAY_MINUTES = 24 * 60

/** Minutes after midnight, from 'HH:mm'. */
export const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** 'HH:mm', from minutes after midnight. */
export const toTime = (minutes: number) => {
  const inDay = ((minutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES
  return [Math.floor(inDay / 60), inDay % 60].map((part) => String(part).padStart(2, '0')).join(':')
}

/** "8:45 am", or "08:45" on a 24 hour clock. */
export const showTime = (time: string, is24Hour: boolean) => {
  const minutes = toMinutes(time)
  if (is24Hour) return toTime(minutes)
  const hours = Math.floor(minutes / 60)
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`
}

/** The next time on a step, forward or back. One that is between steps goes to the nearest in that direction. */
export const stepTime = (time: string, step: number, direction: 1 | -1) => {
  const steps = toMinutes(time) / step
  return toTime((direction > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * step)
}
