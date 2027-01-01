import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { WeekHours } from './WeekHours'

const meta = {
  title: 'Native/WeekHours',
  component: WeekHours,
  parameters: {
    docs: {
      description: {
        component:
          'Seven small number fields, one for each day, with the week’s total underneath as they type. Days with no hours fade, so working days stand out. Next moves to the following day. It starts on the phone’s first day of the week, from the `ScreenProvider`’s `calendar`.',
      },
    },
  },
} satisfies Meta<typeof WeekHours>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Demo = ({ error }: { error?: string }) => {
  const [hours, setHours] = useState({ mon: 8, tue: 8, wed: 8, thu: 8, fri: 6, sat: 0, sun: 0 })
  return <View style={{ maxWidth: 358 }}><WeekHours value={hours} onChange={setHours} {...(error && { error })} /></View>
}

export const Default: Story = { render: () => <Demo /> }
export const WithAnError: Story = { render: () => <Demo error="Enter the hours for at least one day." /> }
