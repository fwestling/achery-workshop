import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { ListRow } from '../ListRow/ListRow'
import { Section } from '../Section/Section'
import { ToastProvider } from '../Toast/Toast'
import { ReorderList, type ReorderGroup } from './ReorderList'

const meta = {
  title: 'Components/ReorderList',
  component: ReorderList,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A list whose rows can be put in a different order, shown in place of the list’s own sections when someone presses “Change order”. Drag a handle, or press it for Move up, Move down, Move to top and Move to bottom. Each move is saved as it lands, and one that can’t be saved goes back.',
      },
    },
  },
  decorators: [(Story) => <ToastProvider><Story /></ToastProvider>],
} satisfies Meta<typeof ReorderList>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const MORNING = [
  { id: 'ferns', title: 'Water the ferns' },
  { id: 'stretch', title: 'Stretch', detail: '20 lunges' },
  { id: 'framer', title: 'Reply to the framer', detail: 'By 11:00 am' },
]
const AFTERNOON = [
  { id: 'screws', title: 'Order brass screws', detail: 'M4, countersunk' },
  { id: 'chisels', title: 'Sharpen the chisels', detail: 'About 40 min' },
  { id: 'bench', title: 'Oil the bench' },
]
const GROUPS: ReorderGroup[] = [{ title: 'Morning', items: MORNING }, { title: 'Afternoon', items: AFTERNOON }]
const nothing = () => {}

/** The list as it usually is, and with its rows being moved. */
export const FromAList: Story = {
  render: function Render() {
    const [items, setItems] = useState(AFTERNOON)
    const [ordering, setOrdering] = useState(false)
    if (!ordering) {
      return (
        <Section title="Tasks" action={{ label: 'Change order', onPress: () => setOrdering(true) }}>
          {items.map((item) => <ListRow key={item.id} {...item} />)}
        </Section>
      )
    }
    return (
      <ReorderList
        title="Tasks"
        groups={[{ items }]}
        onMove={(_id, _to, ids) => setItems(ids.map((id) => items.find((item) => item.id === id)!))}
        onDone={() => setOrdering(false)}
      />
    )
  },
}

/** Moving a row into another group changes its group. */
export const Groups: Story = {
  render: () => <ReorderList title="Reorder tasks" groups={GROUPS} onMove={nothing} onDone={nothing} />,
}

/** `acrossGroups={false}` is for a group that isn't something a person chooses. */
export const WithinItsGroup: Story = {
  render: () => <ReorderList title="Reorder tasks" groups={GROUPS} acrossGroups={false} onMove={nothing} onDone={nothing} />,
}

/** Saving fails here, so each move goes back and a toast says so. */
export const SavingFails: Story = {
  render: () => (
    <ReorderList
      title="Tasks"
      groups={[{ items: AFTERNOON }]}
      onMove={() => new Promise((_resolve, reject) => setTimeout(() => reject(new Error('offline')), 700))}
      onDone={nothing}
    />
  ),
}
