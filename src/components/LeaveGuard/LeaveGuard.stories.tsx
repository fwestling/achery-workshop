import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Button } from '../Button/Button'
import { ConfirmDialogProvider } from '../ConfirmDialog/ConfirmDialog'
import { Field, Input } from '../Input/Input'
import { Body } from '../Typography/Typography'
import { useLeaveGuard } from './useLeaveGuard'

const meta = {
  title: 'Components/useLeaveGuard',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Asks before someone leaves a form with unsaved changes: Save, Discard changes or Keep editing. With nothing changed they just leave. Closing or reloading the tab shows the browser’s own warning.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj

const later = (ms = 1000) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const Form = ({ fails = false }: { fails?: boolean }) => {
  const [saved, setSaved] = useState('Harrowgate')
  const [draft, setDraft] = useState(saved)
  const [left, setLeft] = useState(false)
  const guard = useLeaveGuard({
    changed: draft !== saved,
    message: 'You changed the name.',
    onSave: async () => {
      await later()
      if (fails) throw new Error('503')
      setSaved(draft)
    },
  })
  // In an app the router asks this, whichever way they leave
  const back = async () => {
    if (await guard.mayLeave()) setLeft(true)
  }

  if (left) {
    return (
      <div style={{ display: 'grid', justifyItems: 'start', gap: 12 }}>
        <Body>They left. The name is “{saved}”.</Body>
        <Button onClick={() => { setDraft(saved); setLeft(false) }}>Open it again</Button>
      </div>
    )
  }
  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 16, maxWidth: 320 }}>
      <Field label="Name"><Input value={draft} onChange={(e) => setDraft(e.target.value)} /></Field>
      <Button onClick={() => void back()}>Back to locations</Button>
    </div>
  )
}

/** Change the name, then go back. */
export const Default: Story = { render: () => <ConfirmDialogProvider><Form /></ConfirmDialogProvider> }

/** When saving fails, the question stays and says so. */
export const SavingFails: Story = { render: () => <ConfirmDialogProvider><Form fails /></ConfirmDialogProvider> }
