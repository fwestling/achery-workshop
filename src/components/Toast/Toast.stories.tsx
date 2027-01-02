import type { Meta, StoryObj } from '@storybook/react'
import { ToastProvider, useToast } from './Toast'
import { useUndoToast } from './UndoToast'
import { Button } from '../Button/Button'

function ToastDemo() {
  const { toast } = useToast()
  return (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Button
        variant="secondary"
        onClick={() => toast({ title: 'Saved.', description: 'The page knows.' })}
      >
        Simple toast
      </Button>
      <Button
        variant="primary"
        onClick={() => toast({
          title: 'Three new things.',
          description: 'Probably non-urgent.',
          duration: 6000,
        })}
      >
        With description
      </Button>
      <Button
        variant="danger"
        onClick={() => toast({
          title: 'Something gave way.',
          description: 'Check the log.',
          duration: 0,
        })}
      >
        Persistent
      </Button>
    </div>
  )
}

const meta = {
  title: 'Overlays/Toast',
  parameters: {
    docs: {
      description: {
        component: 'A short message about something that just happened. Wrap your app in `ToastProvider` once, then call `useToast().toast()` anywhere in the tree. A toast goes after 4 seconds, 6 with a link or 8 when it says something failed, and waits while it’s pointed at or has the focus. Pass `duration: 0` to keep it until it’s dismissed.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj

export const Default: Story = {
  render: () => (
    <ToastProvider>
      <ToastDemo />
    </ToastProvider>
  ),
}

const soon = () => new Promise<void>((resolve) => setTimeout(resolve, 600))

function UndoDemo() {
  const undoToast = useUndoToast()
  const { toast } = useToast()
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <Button variant="primary" onClick={() => undoToast({ message: '“Mia’s birthday” deleted', onUndo: soon })}>Delete</Button>
      <Button onClick={() => undoToast({ message: 'Moved 3 items to the trash', onUndo: () => soon().then(() => Promise.reject(new Error('offline'))) })}>
        Delete, and Undo fails
      </Button>
      <Button onClick={() => toast({ title: '“Oil the bench” added to tomorrow', action: { label: 'Open', onPress: () => {} } })}>Add for tomorrow</Button>
    </div>
  )
}

/** `useUndoToast` is for anything that is kept for a while: do it at once, and don’t ask first. Any toast can have a link. */
export const WithALink: Story = {
  render: () => (
    <ToastProvider>
      <UndoDemo />
    </ToastProvider>
  ),
}
