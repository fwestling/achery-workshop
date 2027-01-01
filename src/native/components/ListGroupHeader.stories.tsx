import type { Meta, StoryObj } from '@storybook/react'
import { SectionList, View } from 'react-native'
import { ListGroupHeader } from './ListGroupHeader'
import { ListRow } from './ListRow'

const meta = {
  title: 'Native/ListGroupHeader',
  component: ListGroupHeader,
  parameters: {
    docs: {
      description: {
        component:
          'A full-width band that names a group inside one list, and sticks while that group scrolls. Leave out groups with nothing in them, and skip the headers for one group or fewer than about eight items.',
      },
    },
  },
} satisfies Meta<typeof ListGroupHeader>

export default meta
type Story = StoryObj

const GROUPS = [
  { title: 'Fruit and veg', data: [['Lemons', '6'], ['Flat-leaf parsley', '1 bunch'], ['Brown onions', '1 kg']] },
  { title: 'Dairy', data: [['Unsalted butter', '2'], ['Greek yoghurt', '1 kg']] },
  { title: 'Pantry', data: [['Chickpeas', '4 tins'], ['Olive oil', '1 L'], ['Plain flour', '2 kg']] },
]

/** In a `SectionList`. Scroll it: the group's name stays at the top. */
export const Default: Story = {
  render: () => (
    <View style={{ height: 320, maxWidth: 390 }}>
      <SectionList
        sections={GROUPS}
        keyExtractor={([title]) => title!}
        stickySectionHeadersEnabled
        contentContainerStyle={{ paddingHorizontal: 16 }}
        renderSectionHeader={({ section }) => <ListGroupHeader title={section.title} count={section.data.length} />}
        renderItem={({ item: [title, value] }) => <ListRow title={title!} value={value!} />}
      />
    </View>
  ),
}
