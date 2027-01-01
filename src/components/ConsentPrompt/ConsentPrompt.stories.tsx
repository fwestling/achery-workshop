import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Button } from '../Button/Button'
import { ConsentPrompt } from './ConsentPrompt'

const meta = {
  title: 'Overlays/ConsentPrompt',
  component: ConsentPrompt,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Asks once whether the app may send usage and crash data, with two equal answers and no close button. Escape means "Don’t share". Send nothing before they choose Share.',
      },
    },
  },
} satisfies Meta<typeof ConsentPrompt>

export default meta
type Story = StoryObj

/** On the first page after someone first signs in. */
export const Default: Story = {
  render: () => {
    const [asking, setAsking] = useState(false)
    const [answer, setAnswer] = useState<string>()
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button onClick={() => setAsking(true)}>Ask</Button>
        {answer && <span>{answer}</span>}
        {asking && (
          <ConsentPrompt
            appName="Linkage"
            covers="the pages you open, the main things you do, such as making a list, and details of any crash"
            neverSent="Your lists, names and prices are never sent. Reports carry your account ID, not your name."
            onChoose={(share) => { setAsking(false); setAnswer(share ? 'They chose Share.' : 'They chose Don’t share.') }}
          />
        )}
      </div>
    )
  },
}
