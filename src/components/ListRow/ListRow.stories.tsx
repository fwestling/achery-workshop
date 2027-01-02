import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { Button } from '../Button/Button'
import { Checkbox } from '../Checkbox/Checkbox'
import { Toggle } from '../Toggle/Toggle'
import { ListRow } from './ListRow'
import { RowList } from './RowList'

const nothing = () => {}

const meta = {
  title: 'Components/ListRow',
  component: ListRow,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'One row of a list or of settings: a title, a line under it, and one thing on the right. For one or two facts each; with three or more to compare, use `Table`.',
      },
    },
  },
  args: { title: 'Christmas' },
} satisfies Meta<typeof ListRow>

export default meta
type Story = StoryObj<typeof meta>

/** A row that opens a page is a real link. `more` takes the chevron's place. */
export const Links: Story = {
  render: () => (
    <div>
      <ListRow title="Christmas" detail="24 December · 8 items" href="#christmas" />
      <ListRow title="Mia’s birthday" detail="12 February · 3 items" href="#mia" more={[{ label: 'Rename', glyph: 'pencil', onPress: nothing }, { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing }]} />
      <ListRow title="New house" detail="No date · 14 items" href="#house" selected />
    </div>
  ),
}

/** A setting has its control on the right, and doesn't light up: only the control can be pressed. */
export const Settings: Story = {
  render: () => {
    const [on, setOn] = useState(true)
    return (
      <div>
        <ListRow title="Share usage and crash data" detail="Your lists are never sent." control={<Toggle pressed={on} onPressedChange={setOn} aria-label="Share usage and crash data" />} />
        <ListRow title="Time zone" value="Melbourne" />
        <ListRow title="Delete account…" tone="danger" onPress={nothing} />
      </div>
    )
  },
}

/** Before the title: a checkbox, or a glyph when it tells rows apart. */
export const Leading: Story = {
  render: () => {
    const [done, setDone] = useState(false)
    return (
      <div>
        <ListRow title="Water the ferns" detail="Every 3 days" leading={<Checkbox checked={done} onChange={(next) => setDone(next === true)} aria-label="Water the ferns" />} />
        <ListRow title="Studio calendar" detail="Shared with 2 people" leading={<Glyph name="calendar" size={20} aria-hidden="true" />} href="#calendar" />
      </div>
    )
  },
}

/** On a phone a `stacked` control goes under the words, and `more` stays beside them. */
export const Stacked: Story = {
  render: () => (
    <div>
      <ListRow stacked title="A cast-iron pan" detail="24 cm · Group gift, 2 in" control={<Button variant="outline">Join group</Button>} more={[{ label: 'Leave group…', glyph: 'undo', onPress: nothing }]} />
      <ListRow stacked title="Wool socks" detail="Size 42" control={<Button variant="outline">Claim</Button>} />
    </div>
  ),
}

const Gift = ({ title, price }: { title: string; price: string }) => (
  <div><ListRow title={title} value={price} href={`#${title}`} /></div>
)

/** Rows from a component of the app's own go in a `RowList`, which draws their lines and is announced as a list. */
export const OwnRows: Story = {
  render: () => (
    <RowList>
      <Gift title="Wool socks" price="$25" />
      <Gift title="A cast-iron pan" price="$80" />
      <Gift title="Field guide to ferns" price="$35" />
    </RowList>
  ),
}
