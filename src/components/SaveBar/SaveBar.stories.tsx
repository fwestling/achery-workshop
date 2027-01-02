import type { Meta, StoryObj } from '@storybook/react'
import { SaveBar } from './SaveBar'

const wait = () => new Promise<void>((done) => setTimeout(done, 1500))

const meta = {
  title: 'Components/SaveBar',
  component: SaveBar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The bar at the bottom of an edit page while it has unsaved changes: one for the whole page, put in place by `AppShell`’s `pinned`. Ctrl S and ⌘S save too. Discard asks first when more than one field has changed.',
      },
    },
  },
  args: { onSave: wait, onDiscard: () => {}, changes: 2 },
  decorators: [(Story) => <div style={{ border: '1px solid var(--achery-color-border)', borderTop: 'none' }}><Story /></div>],
} satisfies Meta<typeof SaveBar>

export default meta
type Story = StoryObj<typeof meta>

/** Something has changed. */
export const Unsaved: Story = {}

/** A page that makes something new shows it from the start, and there is nothing unsaved yet. */
export const NewPage: Story = { args: { label: 'Create list', changes: 0 } }

/** Discard goes while it saves. */
export const Saving: Story = { args: { busy: true } }

/** Fields need fixing: "Show first" takes them to the first one. */
export const FieldsToFix: Story = { args: { error: { message: '2 things need fixing.', action: { label: 'Show first', onPress: () => {} } } } }

/** It couldn't be saved, and nothing they typed is lost. */
export const CouldntSave: Story = { args: { error: { message: 'Couldn’t save. The server isn’t answering. What you typed is still here.' } } }
