import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { DateStepper } from './DateStepper'

const meta = {
  title: 'Native/DateStepper',
  component: DateStepper,
  parameters: {
    docs: {
      description: {
        component:
          'A date with a button on each side that moves it a day, and repeats while held. For a date usually near today or near the one it has. Pressing the date opens the phone’s picker, when the `ScreenProvider` has a `dateTimePicker`. Screen readers get one control, swiped up and down.',
      },
    },
  },
} satisfies Meta<typeof DateStepper>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Demo = () => {
  const [started, setStarted] = useState(new Date(2025, 5, 23))
  const [due, setDue] = useState(new Date(2026, 11, 31))
  return (
    <View style={{ maxWidth: 358, gap: 20 }}>
      <DateStepper label="Started" value={started} onChange={setStarted} hint="The balance counts from this day." />
      <DateStepper label="Ends" value={due} onChange={setDue} max={new Date(2026, 11, 31)} hint="The last day it can end is 31 December." />
      <DateStepper label="Paid" value={started} onChange={setStarted} error="Choose a day after it was sent." />
    </View>
  )
}

/** At `min` or `max`, the button that would go past it is disabled. */
export const Default: Story = { render: () => <Demo /> }
