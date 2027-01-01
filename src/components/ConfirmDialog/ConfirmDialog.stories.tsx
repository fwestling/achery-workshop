import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { ConfirmDialogProvider, useConfirm, type ConfirmOptions } from './ConfirmDialog'
import { Button } from '../Button/Button'
import { Body } from '../Typography/Typography'

// Storybook needs a component with no required props as the meta component so
// stories don't have to supply args. The provider is always injected via decorator.
const Placeholder = () => null

const meta = {
  title: 'Overlays/ConfirmDialog',
  component: Placeholder,
  decorators: [
    (Story) => (
      <ConfirmDialogProvider>
        <Story />
      </ConfirmDialogProvider>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A short question that has to be answered before something can happen: a delete that can’t be undone or affects other people, or leaving unsaved changes. Mount `<ConfirmDialogProvider>` once at the app root, then `await confirm({…})` anywhere below it. With `onConfirm` the dialog waits for the work, and stays open to say so if it fails.',
      },
    },
  },
} satisfies Meta<typeof Placeholder>

export default meta
type Story = StoryObj<typeof Placeholder>

// ─── Harness ──────────────────────────────────────────────────────────────────

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const Ask = ({ label, options, results: [yes, no] }: { label: string; options: ConfirmOptions; results: [string, string] }) => {
  const confirm = useConfirm()
  const [result, setResult] = useState<string>()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
      <Button variant="outline" onClick={() => void confirm(options).then((ok) => setResult(ok ? yes : no))}>{label}</Button>
      {result && <Body variant="small">{result}</Body>}
    </div>
  )
}

const deleteList: ConfirmOptions = {
  title: 'Delete “Christmas”?',
  message: ['All 4 items go, and Mia and Theo can’t see it any more.', 'Your ideas stay in Ideas.', 'This can’t be undone.'],
  confirmLabel: 'Delete list',
  destructive: true,
}

// ─── Stories ─────────────────────────────────────────────────────────────────

export const Default: Story = {
  render: () => (
    <Ask
      label="Publish entry"
      options={{ title: 'Publish “Iron-gall ink”?', message: 'Everyone in the workshop can see it.', confirmLabel: 'Publish' }}
      results={['Published.', 'Not published.']}
    />
  ),
}

/** What goes, what stays, then "This can’t be undone." The dialog stays, busy, until `onConfirm` is done. */
export const Delete: Story = {
  render: () => <Ask label="Delete list…" options={{ ...deleteList, onConfirm: () => wait(900) }} results={['Deleted.', 'Kept.']} />,
}

/** `onConfirm` rejects, so the dialog says so and offers "Try again". */
export const DeleteFails: Story = {
  render: () => (
    <Ask label="Delete list…" options={{ ...deleteList, onConfirm: () => wait(900).then(() => { throw new Error('503') }) }} results={['Deleted.', 'Kept.']} />
  ),
}

/** Three ways out are stacked, with the one that keeps everything first. */
export const ThreeAnswers: Story = {
  render: () => (
    <Ask
      label="Leave the page"
      options={{
        title: 'Save your changes?',
        message: 'You changed the name and the usual start.',
        confirmLabel: 'Save',
        alternative: { label: 'Discard changes', tone: 'danger', onPress: () => {} },
        cancelLabel: 'Keep editing',
      }}
      results={['Saved.', 'Not saved.']}
    />
  ),
}
