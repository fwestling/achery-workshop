import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { EmptyState } from './EmptyState'

const meta = {
  title: 'Native/EmptyState',
  component: EmptyState,
  parameters: {
    docs: {
      description: {
        component:
          'What a list shows when it has no rows, in two kinds that mustn’t be confused: nothing yet (`firstRun`), and nothing matches (`filtered`). A failed load is neither: use `ErrorState`.',
      },
    },
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj

const nothing = () => {}

export const FirstRun: Story = {
  render: () => (
    <View style={{ paddingHorizontal: 16 }}>
      <EmptyState
        kind="firstRun"
        glyph="sprig"
        title="No tasks yet"
        hint="Add one and it shows up here on the day it’s due."
        action={{ label: 'Add task', onPress: nothing }}
        onTour={nothing}
      />
    </View>
  ),
}

export const Filtered: Story = {
  render: () => (
    <View style={{ paddingHorizontal: 16 }}>
      <EmptyState kind="filtered" query="lathe" hint="Searched all 48 tasks." onClear={nothing} />
    </View>
  ),
}

/** A filter with no query says what there are none of, and the button shows everything. */
export const FilteredWithoutQuery: Story = {
  render: () => (
    <View style={{ paddingHorizontal: 16 }}>
      <EmptyState kind="filtered" title="No paused tasks" hint="All 48 tasks are active." onClear={nothing} />
    </View>
  ),
}
