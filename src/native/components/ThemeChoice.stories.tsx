import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import type { ThemeMode } from '../../types/theme'
import { Section } from './Section'
import { ThemeChoice } from './ThemeChoice'

const meta = {
  title: 'Native/ThemeChoice',
  component: ThemeChoice,
  parameters: {
    docs: {
      description: {
        component:
          'Light, System, Dark: the one control for the theme, the same in every app. It goes first in Settings, under “Appearance”, and takes effect at once. System follows the phone. Screen readers hear a radio group named “Theme”.',
      },
    },
  },
} satisfies Meta<typeof ThemeChoice>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Appearance = () => {
  const [mode, setMode] = useState<ThemeMode>('system')
  return (
    <View style={{ maxWidth: 358 }}>
      <Section title="Appearance" first><ThemeChoice value={mode} onChange={setMode} /></Section>
    </View>
  )
}

/** In an app, `value` and `onChange` are `useTheme()`’s `mode` and `setTheme`. */
export const Default: Story = { render: () => <Appearance /> }
