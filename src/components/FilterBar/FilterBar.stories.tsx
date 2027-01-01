import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { FilterBar, type Filter } from './FilterBar'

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
