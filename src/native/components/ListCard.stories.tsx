import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ListCard } from './ListCard'
import { Section } from './Section'

const meta = {
  title: 'Native/ListCard',
  component: ListCard,
  parameters: {
    docs: {
      description: {
        component:
          'A stamped card for one item in a list, for when each has a picture, a status or three or more facts, and there are about twenty or fewer. Otherwise use `ListRow`. The whole card opens the item; the only other control is `more`.',
      },
    },
  },
} satisfies Meta<typeof ListCard>

export default meta
type Story = StoryObj

const nothing = () => {}
const PICTURE = {
  uri: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path fill="#b8873a" d="M0 8 8 0v8z"/></svg>')}`,
}

export const Default: Story = {
  render: () => (
    <View style={{ paddingHorizontal: 16, maxWidth: 390 }}>
      <Section first title="Summary">
        <ListCard title="Christmas" detail="24 December" facts={[{ badge: 'Shared' }, '4 items, 2 claimed']} onPress={nothing} />
        <ListCard title="New house" detail="No date" facts={[{ badge: 'Private' }, '14 items']} onPress={nothing} />
      </Section>
      <Section title="Picture and actions">
        <ListCard
          title="Portable solar panel"
          detail="1 link"
          image={PICTURE}
          facts={['$100', { badge: 'Claimed', hue: 'moss' }]}
          more={[
            { label: 'Edit', glyph: 'edit', onPress: nothing },
            { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing },
          ]}
          onPress={nothing}
        />
      </Section>
    </View>
  ),
}
