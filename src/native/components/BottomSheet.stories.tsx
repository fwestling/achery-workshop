import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Button } from './Button'
import { BottomSheet, SheetRow } from './BottomSheet'

const meta = {
  title: 'Native/BottomSheet',
  component: BottomSheet,
  parameters: {
    docs: {
      description: {
        component:
          'A sheet that slides up over the screen: rung 5 of the disclosure ladder. `SheetRow` is its 56px touch row, with an optional glyph, detail, value, tick and danger tint.',
      },
    },
  },
} satisfies Meta<typeof BottomSheet>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Demo = () => {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open sheet</Button>
      <BottomSheet open={open} onClose={close} title="Recipe">
        <SheetRow label="Edit" glyph="edit" onPress={close} />
        <SheetRow label="Duplicate" glyph="copy" onPress={close} />
        <SheetRow label="Delete" glyph="trash" danger onPress={close} />
      </BottomSheet>
    </>
  )
}

export const Default: Story = { render: () => <Demo /> }

const SORTS = [
  { value: 'name', label: 'Name', detail: 'A to Z' },
  { value: 'added', label: 'Date added', detail: 'Newest first' },
  { value: 'made', label: 'Last made', detail: 'Longest ago first' },
]

const ChoiceDemo = () => {
  const [open, setOpen] = useState(false)
  const [sort, setSort] = useState('name')
  return (
    <>
      <Button onPress={() => setOpen(true)}>Sort</Button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Sort by" showClose>
        {SORTS.map((s) => (
          <SheetRow key={s.value} label={s.label} detail={s.detail} checked={sort === s.value} onPress={() => setSort(s.value)} />
        ))}
      </BottomSheet>
    </>
  )
}

/** `checked` ticks the one chosen from a set. */
export const Choice: Story = { render: () => <ChoiceDemo /> }

const ValuesDemo = () => {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button onPress={() => setOpen(true)}>Options</Button>
      <BottomSheet open={open} onClose={close} title="List options" showClose>
        <SheetRow label="Sort by" value="Name" onPress={close} />
        <SheetRow label="Group by" value="Aisle" onPress={close} />
        <SheetRow label="Share" detail="Only you can see this list" onPress={close} disabled />
      </BottomSheet>
    </>
  )
}

export const Values: Story = { render: () => <ValuesDemo /> }
