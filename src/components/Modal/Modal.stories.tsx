import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Modal } from './Modal'
import { Button } from '../Button/Button'
import { Field, Input, Textarea, Select } from '../Input/Input'

const meta = {
  title: 'Overlays/Modal',
  component: Modal,
  parameters: {
    docs: {
      description: {
        component: 'A dialog for one short job that doesn’t need a page of its own: making something with four fields or fewer, or changing one thing. Focus starts in the first field and goes back to what opened it. The title and footer stay put while the body scrolls, and below 600px it’s a sheet from the bottom. For a question use `useConfirm`, and for anything longer a page.',
      },
    },
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const LocationForm = ({ fails = false, startOpen = false }: { fails?: boolean; startOpen?: boolean }) => {
  const [open, setOpen] = useState(startOpen)
  const [name, setName] = useState('')
  const [missing, setMissing] = useState(false)
  const [added, setAdded] = useState<string>()
  const show = () => { setName(''); setMissing(false); setOpen(true) }

  const add = () => {
    if (!name.trim()) return setMissing(true)
    return wait(900).then(() => {
      if (fails) throw new Error('503')
      setAdded(name)
      setOpen(false)
    })
  }

  return (
    <>
      <Button variant="accent" glyph="plus" onClick={show}>New location</Button>
      {added !== undefined && <p style={{ fontSize: 14 }}>Added “{added}”.</p>}
      <Modal open={open} onOpenChange={setOpen} title="New location" submitLabel="Add location" dirty={name !== ''} onSubmit={add}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Field label="Name" {...(missing && !name.trim() && { error: 'Enter a name.' })}>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Kind">
            <Select defaultValue="ruin">
              <option value="ruin">Ruin</option>
              <option value="town">Town</option>
              <option value="bridge">Bridge</option>
            </Select>
          </Field>
          <Field label="Notes" hint="Enter adds a line. Ctrl Enter or ⌘ Enter adds the location.">
            <Textarea rows={3} />
          </Field>
        </div>
      </Modal>
    </>
  )
}

/** With `onSubmit` the dialog is a form, and `submitLabel` draws its buttons. Type something, then close it: it asks first. */
export const Form: Story = { render: () => <LocationForm /> }

/** The save fails: the dialog stays open and says so, with what was typed still there. */
export const SaveFails: Story = { render: () => <LocationForm fails /> }

export const SmallModal: Story = {
  render: () => (
    <Modal
      defaultOpen
      size="sm"
      title="Small modal"
      description="440px wide. Default size."
      trigger={<Button variant="accent">Open sm</Button>}
      footer={<Button variant="outline">Cancel</Button>}
    >
      <p style={{ fontSize: 13 }}>This is a small modal.</p>
    </Modal>
  ),
}

export const MediumModal: Story = {
  render: () => (
    <Modal
      defaultOpen
      size="md"
      title="Medium modal"
      description="600px wide."
      trigger={<Button variant="accent">Open md</Button>}
      footer={<Button variant="outline">Cancel</Button>}
    >
      <p style={{ fontSize: 13 }}>This is a medium modal.</p>
    </Modal>
  ),
}

export const LargeModal: Story = {
  render: () => (
    <Modal
      defaultOpen
      size="lg"
      title="Large modal"
      description="760px wide."
      trigger={<Button variant="accent">Open lg</Button>}
      footer={<Button variant="outline">Cancel</Button>}
    >
      <p style={{ fontSize: 13 }}>This is a large modal.</p>
    </Modal>
  ),
}

export const FullWindow: Story = {
  render: () => (
    <Modal
      defaultOpen
      size="full"
      title="Full window"
      trigger={<Button variant="accent">Open full</Button>}
      footer={<Button variant="outline">Close</Button>}
    >
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', background: 'var(--achery-color-bg2)' }}>
        <p style={{ fontSize: 13 }}>The body fills the space between header and footer — an image viewer, say.</p>
      </div>
    </Modal>
  ),
}

export const LongBody: Story = {
  render: () => (
    <Modal
      defaultOpen
      size="md"
      title="Long body"
      description="The title and the buttons stay put."
      trigger={<Button variant="accent">Open long</Button>}
      footer={<Button variant="outline">Close</Button>}
    >
      {Array.from({ length: 20 }).map((_, i) => (
        <p key={i} style={{ fontSize: 13, margin: '8px 0' }}>
          Paragraph {i + 1} — long content that causes the body to scroll…
        </p>
      ))}
    </Modal>
  ),
}
