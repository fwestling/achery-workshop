import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { SidePanel } from './SidePanel'
import { Button } from '../Button/Button'
import { Body } from '../Typography/Typography'

const meta = {
  title: 'Layout/SidePanel',
  component: SidePanel,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The container for every detail rail and side panel. One header: a slab title and a close icon button labelled "Close <title>". Escape closes it and focus goes back to what opened it. 320px wide by default; under 720px it is a full-width sheet.',
      },
    },
  },
  args: { title: 'Reference' },
} satisfies Meta<typeof SidePanel>

export default meta
type Story = StoryObj<typeof meta>

/** Beside the content, opened and closed from a button. */
export const Default: Story = {
  render: (args) => {
    const [open, setOpen] = useState(true)
    return (
      <div style={{ display: 'flex', height: 420 }}>
        <main style={{ flex: 1, padding: 24 }}>
          <Button onClick={() => setOpen((o) => !o)} aria-pressed={open}>
            Reference
          </Button>
        </main>
        {open && (
          <SidePanel {...args} onClose={() => setOpen(false)}>
            <Body>Every page that links here, newest first.</Body>
          </SidePanel>
        )}
      </div>
    )
  },
}

/** A footer row for the panel's actions. */
export const WithFooter: Story = {
  render: (args) => (
    <div style={{ display: 'flex', height: 420, justifyContent: 'flex-end' }}>
      <SidePanel
        {...args}
        title="Properties"
        onClose={() => {}}
        footer={
          <>
            <Button variant="accent">Save</Button>
            <Button>Cancel</Button>
          </>
        }
      >
        <Body>Type, status and owner.</Body>
      </SidePanel>
    </div>
  ),
}
