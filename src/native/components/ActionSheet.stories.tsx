import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { ActionSheet } from './ActionSheet'
import { Button } from './Button'

const nothing = () => {}

const Demo = () => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>Actions</Button>
      {open && (
        <ActionSheet
          title="Order brass screws"
          detail="M4, countersunk"
          items={[
            { label: 'Skip today', glyph: 'arrow-right', onPress: nothing },
            { label: 'Edit', glyph: 'edit', onPress: nothing },
            { label: 'Move to another day…', glyph: 'calendar', onPress: nothing },
            { label: 'Share', glyph: 'share', disabled: 'Sharing is switched off for now.', onPress: nothing },
            { label: 'Delete', glyph: 'trash', tone: 'danger', onPress: nothing },
          ]}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

const meta = {
  title: 'Native/ActionSheet',
  component: ActionSheet,
  parameters: {
    docs: {
      description: {
        component:
          'The actions for one thing, in a sheet from the bottom. `ListRow`, `ListCard` and `Screen` open one from `more` by themselves. Most used first, seven at most; danger rows go last, below a line. Choosing something closes the sheet, then does it.',
      },
    },
  },
} satisfies Meta<typeof ActionSheet>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

export const Default: Story = { render: () => <Demo /> }
