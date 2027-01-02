import { useEffect, useRef } from 'react'
import { textButton } from '../../internal/parts.css'
import { useDelayed } from '../../internal/useDelayed'
import { Field, Input } from '../Input/Input'
import * as styles from './FilterBar.css'

/** The two ends of a range, both included. Either can be left out. */
export interface FilterRange<T> {
  from?: T
  to?: T
}

interface TypedFilterBase {
  key: string
  /** What it filters by, which its button always says: "Amount". */
  label: string
}

/** A filter on the words in something. */
export interface TextFilter extends TypedFilterBase {
  type: 'text'
  value?: string | undefined
  /** Called 200ms after the last key, and with `undefined` once it's empty. */
  onChange: (value?: string) => void
}

/** A filter on a range of numbers. */
export interface NumberFilter extends TypedFilterBase {
  type: 'number'
  value?: FilterRange<number> | undefined
  /** Called 200ms after the last key, and with `undefined` once both ends are empty. */
  onChange: (value?: FilterRange<number>) => void
  /** How its button shows a number, such as "$50". */
  format?: (value: number) => string
}

/** A filter on a range of dates, as `YYYY-MM-DD`. */
export interface DateFilter extends TypedFilterBase {
  type: 'date'
  value?: FilterRange<string> | undefined
  /** Called 200ms after the last key, and with `undefined` once both ends are empty. */
  onChange: (value?: FilterRange<string>) => void
  /** How its button shows a date. @default the browser's way, such as "12 Dec 2026" */
  format?: (value: string) => string
}

export type TypedFilter = TextFilter | NumberFilter | DateFilter

export const isTyped = <T extends { type?: string | undefined }>(filter: T): filter is Extract<T, TypedFilter> => filter.type !== undefined

const showDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

const rangeText = <T,>({ from, to }: FilterRange<T>, show: (value: T) => string, only: { from: string; to: string }) => {
  if (from !== undefined && to !== undefined) return from === to ? show(from) : `${show(from)} to ${show(to)}`
  if (from !== undefined) return `${only.from} ${show(from)}`
  return to === undefined ? undefined : `${only.to} ${show(to)}`
}

/** What its button says, or `undefined` when it's off. */
export const summaryOfTyped = (filter: TypedFilter): string | undefined => {
  switch (filter.type) {
    case 'text': return filter.value ? `“${filter.value}”` : undefined
    case 'number': return rangeText(filter.value ?? {}, filter.format ?? String, { from: 'at least', to: 'at most' })
    case 'date': return rangeText(filter.value ?? {}, filter.format ?? showDate, { from: 'from', to: 'until' })
  }
}

/** What has been typed and not sent yet. Closing what holds the fields sends it, rather than losing it. */
export interface Pending {
  add: (flush: () => void) => () => void
  flush: () => void
}

export const usePending = (): Pending => {
  const waiting = useRef<Pending & { all: Set<() => void> }>(undefined)
  if (!waiting.current) {
    const all = new Set<() => void>()
    waiting.current = {
      all,
      add: (flush) => {
        all.add(flush)
        return () => { all.delete(flush) }
      },
      flush: () => { for (const flush of all) flush() },
    }
  }
  return waiting.current
}

const useFlushed = (pending: Pending, flush: () => void) => {
  const latest = useRef(flush)
  useEffect(() => { latest.current = flush })
  useEffect(() => pending.add(() => latest.current()), [pending])
}

interface TypedFieldsProps<F> {
  filter: F
  pending: Pending
  /** Enter was pressed. */
  onDone: () => void
}

/** The fields of a typed filter: one for words, two for a range. */
export const TypedFields = ({ filter, ...rest }: TypedFieldsProps<TypedFilter>) => {
  switch (filter.type) {
    case 'text': return <TextField filter={filter} {...rest} />
    case 'number': return <RangeFields {...rest} type="number" ends={['At least', 'At most']} value={filter.value} onChange={filter.onChange} parse={parseNumber} />
    case 'date': return <RangeFields {...rest} type="date" ends={['From', 'To']} value={filter.value} onChange={filter.onChange} parse={parseDate} />
  }
}

const parseNumber = (text: string) => (text === '' || Number.isNaN(Number(text)) ? undefined : Number(text))
// The year is typed a digit at a time, and each one makes a date: 0002, 0020, 0202
const parseDate = (text: string) => (text < '1000' ? undefined : text)

const onEnter = (done: () => void) => (event: { key: string; preventDefault: () => void }) => {
  if (event.key !== 'Enter') return
  event.preventDefault()
  done()
}

const TextField = ({ filter, pending, onDone }: TypedFieldsProps<TextFilter>) => {
  const { text, setText, flush } = useDelayed(filter.value ?? '', (next) => filter.onChange(next || undefined))
  useFlushed(pending, flush)
  return (
    <Field label="Contains">
      <Input type="text" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onEnter(onDone)} />
    </Field>
  )
}

const SEPARATOR = '|'

const RangeFields = <T extends string | number>({ type, ends, value, onChange, parse, pending, onDone }: Omit<TypedFieldsProps<never>, 'filter'> & {
  type: 'number' | 'date'
  ends: [from: string, to: string]
  value: FilterRange<T> | undefined
  onChange: (value?: FilterRange<T>) => void
  parse: (text: string) => T | undefined
}) => {
  // Both ends wait together, so that changing one and then the other straight away loses neither
  const join = (from: T | undefined, to: T | undefined) => `${from ?? ''}${SEPARATOR}${to ?? ''}`
  const read = (both: string) => {
    const [from = '', to = ''] = both.split(SEPARATOR)
    return { from: parse(from), to: parse(to) }
  }
  const { text, setText, flush } = useDelayed(
    join(value?.from, value?.to),
    (next) => {
      const { from, to } = read(next)
      onChange(from === undefined && to === undefined ? undefined : { ...(from !== undefined && { from }), ...(to !== undefined && { to }) })
    },
    (next) => {
      const { from, to } = read(next)
      return join(from, to)
    },
  )
  useFlushed(pending, flush)
  const firstRef = useRef<HTMLDivElement>(null)
  const [fromText = '', toText = ''] = text.split(SEPARATOR)
  const { from, to } = read(text)
  const backwards = from !== undefined && to !== undefined && from > to

  return (
    <div ref={firstRef}>
      <div className={styles.ends}>
        <Field label={ends[0]}>
          <Input type={type} step={type === 'number' ? 'any' : undefined} value={fromText} onChange={(e) => setText(`${e.target.value}${SEPARATOR}${toText}`)} onKeyDown={onEnter(onDone)} />
        </Field>
        <Field label={ends[1]} {...(backwards && { error: type === 'date' ? 'Before “From”' : 'Less than “At least”' })}>
          <Input type={type} step={type === 'number' ? 'any' : undefined} value={toText} onChange={(e) => setText(`${fromText}${SEPARATOR}${e.target.value}`)} onKeyDown={onEnter(onDone)} />
        </Field>
      </div>
      {(from !== undefined || to !== undefined) && (
        <button
          type="button"
          className={`${textButton} ${styles.clearOne}`}
          onClick={() => {
            setText(SEPARATOR)
            onChange(undefined)
            // This button is about to go
            firstRef.current?.querySelector('input')?.focus()
          }}
        >
          Clear
        </button>
      )}
    </div>
  )
}
