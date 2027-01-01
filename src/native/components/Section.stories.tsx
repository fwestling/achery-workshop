import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ListRow } from './ListRow'
import { Section } from './Section'

const meta = {
  title: 'Native/Section',
  component: Section,
  parameters: {
    docs: {
      description: {
        component:
          'A titled block of a screen: a small-caps label with a hairline running to the edge, and after it a count or one text action. To divide one collection into groups, use `ListGroupHeader`.',
      },
    },
  },
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj

const nothing = () => {}

export const Default: Story = {
  render: () => (
    <View style={{ paddingHorizontal: 16, maxWidth: 390 }}>
      <Section first title="Coming up">
        <ListRow title="Christmas" detail="24 Dec · 8 items" trailing="chevron" onPress={nothing} />
      </Section>
      <Section title="Items" count={4}>
        <ListRow title="Portable solar panel" detail="1 link · $100" trailing="chevron" onPress={nothing} />
      </Section>
      <Section title="People" caption="They can see the list and claim items." action={{ label: 'Invite', onPress: nothing }}>
        <ListRow title="Mia Okafor" detail="Can claim items" trailing="chevron" onPress={nothing} />
      </Section>
    </View>
  ),
}
