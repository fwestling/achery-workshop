import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Button } from './Button'
import { ToastProvider } from './Toast'
import { useUndoToast } from './UndoToast'

const Demo = () => {
  const undoToast = useUndoToast()
  const soon = () => new Promise((resolve) => setTimeout(resolve, 600))
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 12, minHeight: 160 }}>
      <Button variant="primary" onPress={() => undoToast({ message: '“Mia’s birthday” deleted', onUndo: soon })}>Delete</Button>
      <Button variant="outline" onPress={() => undoToast({ message: 'Moved 3 items to the trash', onUndo: () => soon().then(() => Promise.reject(new Error('offline'))) })}>
        Delete, and Undo fails
      </Button>
    </View>
  )
}

const meta = {
  title: 'Native/UndoToast',
  component: ToastProvider,
  parameters: {
    docs: {
      description: {
        component:
          '`useUndoToast()` says what was just removed and offers to put it back. Use it for anything that is kept for a while: do it at once, and don’t ask first. For what can’t be undone, use `useConfirm`. It stays 6 seconds, or with a screen reader on until it’s dismissed.',
      },
    },
  },
} satisfies Meta<typeof ToastProvider>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

export const Default: Story = { render: () => <ToastProvider><Demo /></ToastProvider> }
