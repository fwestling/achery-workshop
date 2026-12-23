import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { HelpButton } from './HelpButton'
import { Text } from './Text'

const Demo = () => {
  const [last, setLast] = useState('Nothing yet')
  return (
    <View style={{ gap: 12, minHeight: 160 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="heading">Gallery</Text>
        <HelpButton
          onHelpWithScreen={() => setLast('Help with this screen')}
          onAllTopics={() => setLast('All help topics')}
          onTakeTour={() => setLast('Take the tour')}
          onContactSupport={() => setLast('Contact support')}
        />
      </View>
      <Text variant="caption">Last chosen: {last}</Text>
    </View>
  )
}

const meta = {
  title: 'Native/HelpButton',
  component: HelpButton,
  parameters: {
    docs: {
      description: {
        component:
          'The `?` for a main screen\'s header and the help sheet it opens: help with this screen, all topics, the tour and support. Each row runs its action once the sheet has closed, so it can open a `Tour` or a browser sheet. Rows whose handler is left out are left out.',
      },
    },
  },
} satisfies Meta<typeof HelpButton>

export default meta
type Story = StoryObj

export const Default: Story = { render: () => <Demo /> }
