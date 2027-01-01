import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import type { AccentColor } from '../../types/theme'
import { Section } from '../Section/Section'
import { AccentPicker } from './AccentPicker'

const meta = {
  title: 'Components/AccentPicker',
  component: AccentPicker,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A row of settings that shows the accent and opens the eleven to choose from. Only for an app that lets people change it. Give it `useTheme().accent` and `setAccent`.',
      },
    },
  },
} satisfies Meta<typeof AccentPicker>

export default meta
type Story = StoryObj

/** Choosing takes effect at once and leaves it open, to compare. Here it doesn't change the page's accent. */
export const Default: Story = {
  render: () => {
    const [accent, setAccent] = useState<AccentColor>('ochre')
    return <Section title="Appearance"><AccentPicker value={accent} onChange={setAccent} /></Section>
  },
}
