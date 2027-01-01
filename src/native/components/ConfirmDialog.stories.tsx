import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Button } from './Button'
import { useLeaveGuard } from '../hooks/useLeaveGuard'
import { ConfirmDialogProvider, useConfirm } from './ConfirmDialog'
import { Text } from './Text'

const soon = (fails = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fails ? reject(new Error('offline')) : resolve(undefined)), 900))

const Demo = ({ fails = false }: { fails?: boolean }) => {
  const confirm = useConfirm()
  const [result, setResult] = useState('Nothing asked yet.')
  const ask = async () => {
    const deleted = await confirm({
      title: 'Delete “Christmas”?',
      message: ['All 4 items go, and Mia and Theo can’t see it any more.', 'Your ideas stay in Ideas.', 'This can’t be undone.'],
      confirmLabel: 'Delete list',
      destructive: true,
      onConfirm: () => soon(fails),
    })
    setResult(deleted ? 'Deleted.' : 'Kept.')
  }
  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <Button variant="danger" glyph="trash" onPress={() => void ask()}>Delete list</Button>
      <Text muted>{result}</Text>
    </View>
  )
}

const LeaveDemo = () => {
  const [result, setResult] = useState('There are unsaved changes.')
  const guard = useLeaveGuard({
    changed: true,
    message: 'You changed the name and the usual start.',
    onSave: async () => { await soon(); setResult('Saved.') },
    onStay: () => setResult('Still editing.'),
  })
  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <Button variant="outline" onPress={() => guard.onBlocked({ repeat: () => setResult((now) => `${now === 'Saved.' ? 'Saved' : 'Discarded'}, and left.`) })}>
        Back
      </Button>
      <Text muted>{result}</Text>
    </View>
  )
}

const meta = {
  title: 'Native/ConfirmDialog',
  component: ConfirmDialogProvider,
  parameters: {
    docs: {
      description: {
        component:
          'For a delete that can’t be undone or affects other people, and for leaving a form with unsaved changes. Mount `ConfirmDialogProvider` once inside the theme provider; `await confirm({...})` resolves `true` or `false`. Give it `onConfirm` and the dialog stays open until that has worked. If it can be undone, use `useUndoToast` and don’t ask.',
      },
    },
  },
} satisfies Meta<typeof ConfirmDialogProvider>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

export const Destructive: Story = {
  render: () => (
    <ConfirmDialogProvider>
      <Demo />
    </ConfirmDialogProvider>
  ),
}

/** `onConfirm` fails here: the dialog stays, says so, and offers “Try again”. */
export const Failing: Story = {
  render: () => <ConfirmDialogProvider><Demo fails /></ConfirmDialogProvider>,
}

/** `useLeaveGuard`, which an app joins to Expo Router’s `usePreventRemove`. Three buttons stack, safest first. */
export const LeavingAForm: Story = {
  render: () => <ConfirmDialogProvider><LeaveDemo /></ConfirmDialogProvider>,
}
