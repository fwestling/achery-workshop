import type { Meta, StoryObj } from '@storybook/react'
import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import type { AccentColor } from 'achery-ui/tokens'
import type { ThemeMode } from '../../types/theme'
import { useTheme } from '../theme/ThemeContext'
import { AccentPicker } from './AccentPicker'
import { ListRow } from './ListRow'
import { Screen } from './Screen'
import { ScreenProvider } from './ScreenProvider'
import { Section } from './Section'
import { ThemeChoice } from './ThemeChoice'

const meta = {
  title: 'Native/AccentPicker',
  component: AccentPicker,
  parameters: {
    docs: {
      description: {
        component:
          'One row in Settings that shows the accent, and opens a sheet of the eleven to choose from. Only for an app that lets people change it. Each colour has its name, and the chosen one a tick and an outline. Choosing takes effect at once and leaves the sheet open, so they can compare.',
      },
    },
  },
} satisfies Meta<typeof AccentPicker>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const nothing = () => {}

const Appearance = ({ start }: { start: AccentColor }) => {
  const [accent, setAccent] = useState(start)
  return (
    <View style={{ maxWidth: 358, paddingHorizontal: 16 }}>
      <Section title="Appearance" first><AccentPicker value={accent} onChange={setAccent} /></Section>
    </View>
  )
}

/** In an app, `value` and `onChange` are `useTheme()`’s `accent` and `setAccent`. */
export const Default: Story = { render: () => <Appearance start="fern" /> }

/** Rust isn’t offered, because it is the colour of Delete buttons. Someone who already chose it keeps it. */
export const NoLongerOffered: Story = { render: () => <Appearance start="rust" /> }

const Phone = ({ children, height = 680 }: { children: ReactNode; height?: number }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ width: '100%', maxWidth: 390, height, overflow: 'hidden', borderWidth: 1, borderColor: tokens.border }}>
      <ScreenProvider onBack={nothing}>{children}</ScreenProvider>
    </View>
  )
}

const Settings = () => {
  const [mode, setMode] = useState<ThemeMode>('light')
  const [accent, setAccent] = useState<AccentColor>('fern')
  const [share, setShare] = useState(false)
  return (
    <Phone>
      <Screen variant="pushed" title="Settings">
        <Section title="Appearance">
          <ThemeChoice value={mode} onChange={setMode} />
          <AccentPicker value={accent} onChange={setAccent} />
        </Section>
        <Section title="Time">
          <ListRow title="Round times to" value="15 minutes" trailing="chevron" onPress={nothing} />
          <ListRow title="Financial year starts" value="July" trailing="chevron" onPress={nothing} />
        </Section>
        <Section title="Privacy">
          <ListRow
            title="Share usage and crash data"
            detail="Your hours are never sent."
            trailing={{ toggle: share, onToggle: () => setShare((on) => !on) }}
          />
        </Section>
        <Section title="Account">
          <ListRow title="Signed in as" value="robin@example.com" />
          <ListRow title="Sync now" detail="Synced 2 minutes ago" onPress={nothing} />
          <ListRow title="Sign out" onPress={nothing} />
          <ListRow title="Delete account…" tone="danger" onPress={nothing} />
        </Section>
      </Screen>
    </Phone>
  )
}

/** A settings screen: Appearance first, Delete account last. */
export const InSettings: Story = { render: () => <Settings /> }
