import type { Meta, StoryObj } from '@storybook/react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { ReorderList } from './ReorderList'
import { ToastProvider } from './Toast'

const meta = {
  title: 'Native/ReorderList',
  component: ReorderList,
  parameters: {
    docs: {
      description: {
        component:
          'A whole screen for putting a list in a different order, opened from “Reorder tasks” in an item’s sheet. Drag a handle, or press it for Move up, Move down, Move to top and Move to bottom. Screen readers get the same four as actions on the row. Each move is saved as it lands, and one that can’t be saved goes back.',
      },
    },
  },
} satisfies Meta<typeof ReorderList>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Phone = ({ children, height = 560 }: { children: ReactNode; height?: number }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ width: '100%', maxWidth: 390, height, overflow: 'hidden', borderWidth: 1, borderColor: tokens.border }}>
      <ToastProvider>{children}</ToastProvider>
    </View>
  )
}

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

export const Groups: Story = {
  render: () => (
    <Phone>
      <ReorderList title="Reorder tasks" groups={[{ title: 'Morning', items: MORNING }, { title: 'Afternoon', items: AFTERNOON }]} onMove={async () => {}} onDone={() => {}} />
    </Phone>
  ),
}

/** Saving fails here, so each move goes back and a toast says so. */
export const SavingFails: Story = {
  render: () => (
    <Phone height={320}>
      <ReorderList
        title="Reorder tasks"
        groups={[{ items: AFTERNOON }]}
        onMove={() => new Promise((_resolve, reject) => setTimeout(() => reject(new Error('offline')), 700))}
        onDone={() => {}}
      />
    </Phone>
  ),
}
