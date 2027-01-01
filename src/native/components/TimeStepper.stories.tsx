import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { ScreenProvider } from './ScreenProvider'
import { TimeStepper } from './TimeStepper'

const meta = {
  title: 'Native/TimeStepper',
  component: TimeStepper,
  parameters: {
    docs: {
      description: {
        component:
          'A time with a button on each side that moves it by a step of 5, 10, 15 or 30 minutes. The first press goes to the nearest step. It follows the phone’s 12 or 24 hour clock, from the `ScreenProvider`’s `calendar`.',
      },
    },
  },
} satisfies Meta<typeof TimeStepper>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Demo = () => {
  const [start, setStart] = useState('08:45')
  const [finish, setFinish] = useState('16:52')
  return (
    <View style={{ maxWidth: 358, gap: 20 }}>
      <ScreenProvider calendar={{ uses24hourClock: false, firstWeekday: 2 }}>
        <TimeStepper label="Usual start" value={start} onChange={setStart} />
      </ScreenProvider>
      <ScreenProvider calendar={{ uses24hourClock: true, firstWeekday: 2 }}>
        <TimeStepper label="Usual finish" value={finish} onChange={setFinish} step={5} hint="On a 24 hour clock, in steps of 5 minutes." />
      </ScreenProvider>
    </View>
  )
}

export const Default: Story = { render: () => <Demo /> }
