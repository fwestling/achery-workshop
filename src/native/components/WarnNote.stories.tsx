import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { ListRow } from './ListRow'
import { WarnNote } from './WarnNote'

const meta = {
  title: 'Native/WarnNote',
  component: WarnNote,
  parameters: {
    docs: {
      description: {
        component:
          'A caution in running text, directly under the control it is about: a consequence of something the person chose, or is about to. One per section. For something going wrong now, use `StatusBanner`.',
      },
    },
  },
} satisfies Meta<typeof WarnNote>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Demo = () => {
  const [open, setOpen] = useState(true)
  return (
    <View style={{ paddingHorizontal: 16, maxWidth: 390 }}>
      <ListRow title="Anyone with the link" trailing={{ toggle: open, onToggle: () => setOpen((on) => !on) }} last />
      {open && <WarnNote>Anyone with the link can see this list and claim items.</WarnNote>}
    </View>
  )
}

export const UnderAControl: Story = { render: () => <Demo /> }
