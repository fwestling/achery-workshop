import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import type { ThemeMode } from '../../types/theme'
import { Section } from '../Section/Section'
import { ThemeChoice } from './ThemeChoice'

const meta = {
  title: 'Components/ThemeChoice',
  component: ThemeChoice,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Light, System, Dark: the one control for the theme, the same in every app, as a row of settings. Give it `useTheme().mode` and `setTheme`.',
      },
    },
  },
} satisfies Meta<typeof ThemeChoice>

export default meta
type Story = StoryObj

/** First in the section titled "Appearance". Here it doesn't change the page's theme. */
export const Default: Story = {
  render: () => {
    const [mode, setMode] = useState<ThemeMode>('system')
    return <Section title="Appearance"><ThemeChoice value={mode} onChange={setMode} /></Section>
  },
}
