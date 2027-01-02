import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import type { AccentColor, ThemeMode } from '../../types/theme'
import { AccentPicker } from '../AccentPicker/AccentPicker'
import { Button } from '../Button/Button'
import { Select } from '../Input/Input'
import { ListRow } from '../ListRow/ListRow'
import { PageHeader } from '../PageHeader/PageHeader'
import { ThemeChoice } from '../ThemeChoice/ThemeChoice'
import { Toggle } from '../Toggle/Toggle'
import { Section } from './Section'

const meta = {
  title: 'Layout/Section',
  component: Section,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A titled block of a page: a small-caps label with a hairline running to the edge. It divides a page into subjects, in place of a bordered card for each group.',
      },
    },
  },
  args: { title: 'People' },
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj<typeof meta>

/** A caption, and one text action after the hairline. A `count` can go there instead. */
export const Default: Story = {
  render: () => (
    <Section title="People" caption="They can see the list and claim items." action={{ label: 'Invite', onPress: () => {} }}>
      <ListRow title="Mia Okafor" detail="Can claim items" href="#mia" />
      <ListRow title="Sam Bell" detail="Can edit" href="#sam" />
    </Section>
  ),
}

/** An `action` with an `href` is a link, for anything that opens a page. */
export const LinkedAction: Story = {
  render: () => (
    <Section title="Script" action={{ label: 'Open the graph', href: '#graph' }}>
      <ListRow title="Opening" detail="12 lines" href="#opening" />
      <ListRow title="The bargain" detail="31 lines" href="#bargain" />
    </Section>
  ),
}

/** A settings page: one column of sections, 720px wide, saved as you go. The theme here is only for show. */
export const SettingsPage: Story = {
  render: () => {
    const [mode, setMode] = useState<ThemeMode>('system')
    const [accent, setAccent] = useState<AccentColor>('ochre')
    const [share, setShare] = useState(true)
    return (
      <div style={{ maxWidth: 720 }}>
        <PageHeader title="Settings" />
        <Section title="Appearance">
          <ThemeChoice value={mode} onChange={setMode} />
          <AccentPicker value={accent} onChange={setAccent} />
        </Section>
        <Section title="Locations">
          <ListRow
            title="New locations start as"
            control={<div style={{ width: 180 }}><Select aria-label="New locations start as" defaultValue="stub"><option value="stub">Stub</option><option value="draft">Draft</option></Select></div>}
          />
          <ListRow title="Kinds" detail="Town, ruin, bridge and 4 more" href="#kinds" />
        </Section>
        <Section title="Privacy">
          <ListRow title="Share usage and crash data" detail="Your projects and writing are never sent." control={<Toggle pressed={share} onPressedChange={setShare} aria-label="Share usage and crash data" />} />
        </Section>
        <Section title="Account">
          <ListRow title="Signed in as" detail="robin@example.com" control={<Button variant="outline">Sign out</Button>} />
          <ListRow title="Delete account…" tone="danger" href="#delete-account" />
        </Section>
      </div>
    )
  },
}
