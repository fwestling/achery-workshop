import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Button } from './Button'
import { ToastProvider, useToast } from './Toast'

const Demo = () => {
  const { toast } = useToast()
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, minHeight: 160 }}>
      <Button onPress={() => toast({ title: 'Saved.' })}>Title only</Button>
      <Button onPress={() => toast({ title: 'Three new things.', description: 'Imported from the field notes.' })}>
        With description
      </Button>
      <Button onPress={() => toast({ title: '“Oil the bench” added to tomorrow', action: { label: 'Open', onPress: () => {} } })}>
        With a link
      </Button>
      <Button onPress={() => toast({ title: 'Moved to Kitchen', kind: 'done' })}>Done</Button>
      <Button onPress={() => toast({ title: 'Couldn’t move it. The server isn’t answering.', kind: 'failed' })}>Failed</Button>
    </View>
  )
}

const meta = {
  title: 'Native/Toast',
  component: ToastProvider,
  parameters: {
    docs: {
      description: {
        component:
          'Toasts that float over the screen and dismiss themselves, one at a time. Mount `ToastProvider` once at the navigation root, then call `useToast().toast()` anywhere below it. Each toast is announced to VoiceOver; `kind` is `done` for a confirmation that goes by itself, or `failed` for one that stays longer. To undo something, use `useUndoToast`. Over a tab bar, pass its height to `useToastInset()` and toasts sit just above it.',
      },
    },
  },
} satisfies Meta<typeof ToastProvider>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

export const Default: Story = {
  render: () => (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  ),
}
