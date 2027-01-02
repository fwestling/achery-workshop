import type { Meta, StoryObj } from '@storybook/react'
import { PageHeader } from './PageHeader'

const nothing = () => {}

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The top of every page: its title, what it belongs to, and what can be done here. At most one action in the accent, one or two others, then `more`. Below 600px the actions go under the title, and `more` stays beside it.',
      },
    },
  },
  args: { title: 'Locations' },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

/** A page from the navigation. Its title matches its name there. */
export const Default: Story = {
  args: {
    subtitle: '5 places in Thornhaven',
    action: { label: 'New location', onPress: nothing },
    secondary: [{ label: 'Import', onPress: nothing }],
  },
}

/** A page inside another links back to it by name, and can have one badge. */
export const InsideAnother: Story = {
  args: {
    title: 'Harrowgate',
    back: { label: 'Locations', href: '#locations' },
    subtitle: 'Town in Eastmarch',
    badge: { label: 'Stub' },
    secondary: [{ label: 'Open map', onPress: nothing }],
    more: [
      { label: 'Duplicate', glyph: 'copy', onPress: nothing },
      { label: 'Archive', glyph: 'archive', onPress: nothing },
      { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing },
    ],
  },
}

/** An action that opens a page has an `href`, and is a link. It still is in the menu, where the second goes on a phone. */
export const LinkedActions: Story = {
  args: {
    title: 'Christmas',
    back: { label: 'Lists', href: '#lists' },
    action: { label: 'New item', glyph: 'plus', href: '#new-item' },
    secondary: [{ label: 'Edit list', href: '#edit' }, { label: 'Share', href: '#share' }],
    more: [{ label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing }],
  },
}

/** A long title wraps. It is never cut off, and never under a button. */
export const LongTitle: Story = {
  args: {
    title: 'The Drowned Library of Low Fen and the Nine Rooms Beneath It',
    back: { label: 'Locations', href: '#locations' },
    subtitle: 'Ruin in River Kell',
    action: { label: 'Edit', onPress: nothing },
    secondary: [{ label: 'Open map', onPress: nothing }],
    more: [{ label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing }],
  },
}
