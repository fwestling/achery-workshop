import type { Meta, StoryObj } from '@storybook/react'
import { ListCard } from './ListCard'

const nothing = () => {}

const meta = {
  title: 'Components/ListCard',
  component: ListCard,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A stamped card for one item, for when each has a picture, a status or a date and there are about twenty or fewer. The title is a link that covers the card. They go in a `CardGrid`.',
      },
    },
  },
  args: { title: 'Christmas', href: '#christmas' },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
} satisfies Meta<typeof ListCard>

export default meta
type Story = StoryObj<typeof meta>

/** A date, a status and a count. */
export const Default: Story = { args: { detail: '24 December', facts: [{ badge: 'Shared', hue: 'moss' }, '8 items'] } }

/** `more` is the only other thing on the card that can be pressed. */
export const WithActions: Story = {
  args: {
    detail: '24 December',
    facts: [{ badge: 'Private' }, '3 items'],
    more: [{ label: 'Rename', glyph: 'pencil', onPress: nothing }, { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing }],
  },
}
