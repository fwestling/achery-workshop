import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Button } from './Button'
import { ConsentPrompt } from './ConsentPrompt'
import { Text } from './Text'

const meta = {
  title: 'Native/ConsentPrompt',
  component: ConsentPrompt,
  parameters: {
    docs: {
      description: {
        component:
          'Asks once whether the app may send usage and crash data, on the first screen after someone first signs in. Nothing is sent until they choose Share. The two buttons are the same, and Back means “Don’t share”. The text has to match what the app sends.',
      },
    },
  },
} satisfies Meta<typeof ConsentPrompt>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Ask = () => {
  const [asking, setAsking] = useState(false)
  const [answer, setAnswer] = useState('Not asked yet.')
  return (
    <View style={{ gap: 12 }}>
      <Button variant="primary" onPress={() => setAsking(true)}>Sign in for the first time</Button>
      <Text>{answer}</Text>
      {asking && (
        <ConsentPrompt
          appName="Linkage"
          covers="the pages you open, the main things you do, such as making a list, and details of any crash"
          neverSent="Your lists, names and prices are never sent. Reports carry your account ID, not your name."
          onChoose={(share) => {
            setAnswer(share ? 'They chose to share.' : 'They chose not to share.')
            setAsking(false)
          }}
        />
      )}
    </View>
  )
}

export const Default: Story = { render: () => <Ask /> }
