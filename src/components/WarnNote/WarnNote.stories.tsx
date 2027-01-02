import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { ListRow } from '../ListRow/ListRow'
import { Section } from '../Section/Section'
import { Toggle } from '../Toggle/Toggle'
import { WarnNote } from './WarnNote'

const meta = {
  title: 'Components/WarnNote',
  component: WarnNote,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A caution in running text, directly under the control it is about: a consequence of something the person chose, or is about to. One per section. For something going wrong now, use `StatusBanner`.',
      },
    },
  },
  args: { children: 'Anyone with the link can see this list and claim items.' },
} satisfies Meta<typeof WarnNote>

export default meta
type Story = StoryObj<typeof meta>

const Demo = () => {
  const [open, setOpen] = useState(true)
  return (
    <Section title="Sharing">
      <ListRow title="Anyone with the link" control={<Toggle pressed={open} onPressedChange={setOpen} aria-label="Anyone with the link" />} />
      {open && <WarnNote>Anyone with the link can see this list and claim items.</WarnNote>}
    </Section>
  )
}

export const UnderAControl: Story = { render: () => <Demo /> }
