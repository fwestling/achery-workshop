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
          'The container for every detail rail and side panel. One header: a slab title and a close icon button that says what it closes. Escape closes it and focus goes back to what opened it. 320px wide by default. From 900px it sits beside the content, from 600px it is over it, and below that it fills the window.',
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

/** Opened from a list: Previous and Next step through it. At either end the button that has nowhere to go is off. */
export const FromAList: Story = {
  render: (args) => {
    const names = ['Kell crossing', 'Low Fen', 'The Salt Stair']
    const [at, setAt] = useState(0)
    return (
      <div style={{ display: 'flex', height: 420, justifyContent: 'flex-end' }}>
        <SidePanel
          {...args}
          title={names[at]!}
          onClose={() => {}}
          {...(at > 0 && { onPrevious: () => setAt(at - 1) })}
          {...(at < names.length - 1 && { onNext: () => setAt(at + 1) })}
        >
          <Body>Facts go one under another, each label above its value.</Body>
        </SidePanel>
      </div>
    )
  },
}
