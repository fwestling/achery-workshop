import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { FilterBar, type AnyFilter, type Filter, type FilterRange } from './FilterBar'

const meta = {
  title: 'Components/FilterBar',
  component: FilterBar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'One row above a list for finding things in it: search, then filters, then how the list is shown. Each filter says its own name and value, everything applies at once, and a line underneath says how many are showing. Below 600px the filters are behind one button.',
      },
    },
  },
  args: { count: { showing: 5, total: 5, noun: ['location', 'locations'] } },
} satisfies Meta<typeof FilterBar>

export default meta
type Story = StoryObj<typeof meta>

const places = [
  { name: 'Harrowgate', kind: 'town', inside: 'eastmarch', status: 'stub' },
  { name: 'Kell crossing', kind: 'bridge', inside: 'kell', status: 'ready' },
  { name: 'Low Fen', kind: 'marsh', inside: 'kell', status: 'draft' },
  { name: 'The Salt Stair', kind: 'ruin', inside: 'eastmarch', status: 'ready' },
  { name: 'Thornhaven', kind: 'city', inside: '', status: 'ready' },
]
const named = (...labels: [value: string, label: string][]) => labels.map(([value, label]) => ({ value, label }))

const Example = ({ start = {} }: { start?: { q?: string; inside?: string } }) => {
  const [q, setQ] = useState(start.q ?? '')
  const [kind, setKind] = useState<string>()
  const [inside, setInside] = useState<string | undefined>(start.inside)
  const [status, setStatus] = useState<string[]>([])
  const [view, setView] = useState('rows')
  const shown = places.filter((p) =>
    p.name.toLowerCase().includes(q.toLowerCase())
    && (!kind || p.kind === kind) && (!inside || p.inside === inside) && (status.length === 0 || status.includes(p.status)))
  const filters: Filter[] = [
    {
      key: 'kind', label: 'Kind', value: kind, onChange: (v) => setKind(v as string | undefined),
      options: named(['bridge', 'Bridge'], ['city', 'City'], ['marsh', 'Marsh'], ['ruin', 'Ruin'], ['town', 'Town']),
    },
    { key: 'inside', label: 'Inside', value: inside, onChange: (v) => setInside(v as string | undefined), options: named(['eastmarch', 'Eastmarch'], ['kell', 'River Kell']) },
    { key: 'status', label: 'Status', multiple: true, value: status, onChange: (v) => setStatus((v as string[] | undefined) ?? []), options: named(['stub', 'Stub'], ['draft', 'Draft'], ['ready', 'Ready']) },
  ]
  return (
    <>
      <FilterBar
        search={{ value: q, onChange: setQ, placeholder: 'Search locations' }}
        filters={filters}
        view={{ value: view, onChange: setView, options: [{ value: 'rows', label: 'Rows', glyph: 'list' }, { value: 'cards', label: 'Cards', glyph: 'grid' }] }}
        count={{ showing: shown.length, total: places.length, noun: ['location', 'locations'] }}
      />
      <p style={{ margin: 0, fontSize: 14 }}>{shown.map((p) => p.name).join(', ') || 'Nothing matches.'}</p>
    </>
  )
}

/** Nothing set: every filter says "any". */
export const Default: Story = { render: () => <Example /> }

/** A filter that is on has a stronger edge and an accent line, and "Clear filters" is beside the count. */
export const Searching: Story = { render: () => <Example start={{ q: 'kell', inside: 'kell' }} /> }

const payments = [
  { to: 'Corner Bakery', amount: 12.5, on: '2026-11-28', by: 'card' },
  { to: 'Harbour Books', amount: 64, on: '2026-12-03', by: 'card' },
  { to: 'City Water', amount: 118.2, on: '2026-12-12', by: 'transfer' },
  { to: 'Bakery supplies', amount: 240, on: '2026-12-20', by: 'transfer' },
]
const within = <T extends number | string>(value: T, range?: FilterRange<T>) =>
  (range?.from === undefined || value >= range.from) && (range?.to === undefined || value <= range.to)

const TypedExample = ({ behindMore = false }: { behindMore?: boolean }) => {
  const [to, setTo] = useState<string>()
  const [amount, setAmount] = useState<FilterRange<number> | undefined>({ from: 50 })
  const [on, setOn] = useState<FilterRange<string>>()
  const [by, setBy] = useState<string>()
  const shown = payments.filter((p) =>
    (!to || p.to.toLowerCase().includes(to.toLowerCase())) && within(p.amount, amount) && within(p.on, on) && (!by || p.by === by))
  const filters: AnyFilter[] = [
    { type: 'text', key: 'to', label: 'Paid to', value: to, onChange: setTo },
    { type: 'number', key: 'amount', label: 'Amount', value: amount, onChange: setAmount, format: (n) => `$${n}` },
    { type: 'date', key: 'on', label: 'Date', value: on, onChange: setOn },
    { key: 'by', label: 'Method', value: by, onChange: (v) => setBy(v as string | undefined), options: named(['card', 'Card'], ['transfer', 'Transfer']) },
  ]
  const nothing = () => {}
  const others: AnyFilter[] = ['Account', 'Category', 'Vendor'].map((label) => ({ key: label, label, onChange: nothing, options: named(['a', 'First'], ['b', 'Second']) }))
  return (
    <>
      <FilterBar
        filters={behindMore ? [...others, filters[0]!, ...filters.slice(1)] : filters}
        count={{ showing: shown.length, total: payments.length, noun: ['payment', 'payments'] }}
      />
      <p style={{ margin: 0, fontSize: 14 }}>{shown.map((p) => p.to).join(', ') || 'Nothing matches.'}</p>
    </>
  )
}

/** Words, a range of numbers and a range of dates are typed. Either end of a range can be left empty. */
export const Typed: Story = { render: () => <TypedExample /> }

/** With a typed filter past the fourth, "More filters" lays them all out. */
export const MoreFilters: Story = { render: () => <TypedExample behindMore /> }

const orders = {
  newest: { label: 'Newest', compare: (a, b) => b.on.localeCompare(a.on) },
  amount: { label: 'Largest amount', compare: (a, b) => b.amount - a.amount },
  to: { label: 'Paid to, A to Z', compare: (a, b) => a.to.localeCompare(b.to) },
} satisfies Record<string, { label: string; compare: (a: typeof payments[number], b: typeof payments[number]) => number }>

const SortExample = () => {
  const [sort, setSort] = useState('newest')
  const [by, setBy] = useState<string>()
  const shown = payments.filter((p) => !by || p.by === by).sort(orders[sort as keyof typeof orders].compare)
  return (
    <>
      <FilterBar
        filters={[{ key: 'by', label: 'Method', value: by, onChange: (v) => setBy(v as string | undefined), options: named(['card', 'Card'], ['transfer', 'Transfer']) }]}
        sort={{ value: sort, onChange: setSort, options: Object.entries(orders).map(([value, { label }]) => ({ value, label })) }}
        count={{ showing: shown.length, total: payments.length, noun: ['payment', 'payments'] }}
      />
      <p style={{ margin: 0, fontSize: 14 }}>{shown.map((p) => p.to).join(', ')}</p>
    </>
  )
}

/** For rows and cards, `sort` is last. A `Table` sorts by its column headers, so there it’s only for phones, with `phoneOnly`. */
export const Sorted: Story = { render: () => <SortExample /> }

/** With rows selected, what can be done with them takes the filters' place, at the same height. */
export const RowsSelected: Story = {
  render: () => {
    const [count, setCount] = useState(2)
    const nothing = () => {}
    return (
      <FilterBar
        search={{ value: '', onChange: nothing, placeholder: 'Search locations' }}
        count={{ showing: 5, total: 5, noun: ['location', 'locations'] }}
        selection={{
          count, onClear: () => setCount(0),
          actions: [{ label: 'Move…', onPress: nothing }, { label: 'Set status…', onPress: nothing }, { label: 'Delete…', tone: 'danger', onPress: nothing }],
        }}
      />
    )
  },
}
