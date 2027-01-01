import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import type { ActionSheetItem } from './ActionSheet'
import { ListCard } from './ListCard'
import { ListRow } from './ListRow'
import { Section } from './Section'
import { SwipeableRow } from './SwipeableRow'

const meta = {
  title: 'Native/SwipeableRow',
  component: SwipeableRow,
  parameters: {
    docs: {
      description: {
        component:
          'Wraps a `ListRow` or `ListCard` so that swiping left shows one or two of its actions. It’s only a shortcut: the same list is in the row’s sheet, from `more` or by pressing and holding, and each is a screen-reader action on the row. A long swipe does the right-hand action, if it’s `undoable`.',
      },
    },
  },
} satisfies Meta<typeof SwipeableRow>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const nothing = () => {}
const START = [
  { id: 'chisels', title: 'Sharpen the chisels', detail: 'About 40 min' },
  { id: 'screws', title: 'Order brass screws', detail: 'M4, countersunk' },
  { id: 'bench', title: 'Oil the bench', detail: 'Two coats' },
]

const Demo = () => {
  const [tasks, setTasks] = useState(START)
  const [done, setDone] = useState<string[]>([])
  return (
    <View style={{ paddingHorizontal: 16, maxWidth: 390, overflow: 'hidden' }}>
      <Section first title="Afternoon" count={tasks.length}>
        {tasks.map(({ id, title, detail }) => {
          const actions: ActionSheetItem[] = [
            { label: 'Skip today', shortLabel: 'Skip', glyph: 'arrow-right', onPress: nothing },
            { label: 'Edit', glyph: 'edit', onPress: nothing },
            { label: 'Delete', glyph: 'trash', tone: 'danger', undoable: true, onPress: () => setTasks((now) => now.filter((task) => task.id !== id)) },
          ]
          return (
            <SwipeableRow key={id} actions={actions} swipe={['Skip today', 'Delete']}>
              <ListRow
                title={title}
                detail={detail}
                leading={{ checkbox: done.includes(id), onToggle: () => setDone((now) => (now.includes(id) ? now.filter((d) => d !== id) : [...now, id])) }}
                done={done.includes(id)}
                trailing={{ more: actions }}
              />
            </SwipeableRow>
          )
        })}
      </Section>
    </View>
  )
}

/** Drag a row to the left. Dragging it most of the way deletes it. */
export const Rows: Story = { render: () => <Demo /> }

const CARD_ACTIONS: ActionSheetItem[] = [
  { label: 'Share…', glyph: 'share', onPress: nothing },
  { label: 'Delete list…', shortLabel: 'Delete', glyph: 'trash', tone: 'danger', onPress: nothing },
]

/** This delete can’t be undone, so a long swipe stops with the button showing. */
export const Card: Story = {
  render: () => (
    <View style={{ paddingHorizontal: 16, paddingBottom: 8, maxWidth: 390 }}>
      <SwipeableRow actions={CARD_ACTIONS} swipe={['Delete list…']}>
        <ListCard title="Christmas" detail="24 December" facts={[{ badge: 'Shared' }, '4 items, 2 claimed']} more={CARD_ACTIONS} onPress={nothing} />
      </SwipeableRow>
    </View>
  ),
}
