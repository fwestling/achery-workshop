import type { Meta, StoryObj } from '@storybook/react'
import { useState, type ReactNode } from 'react'
import { SectionList, View } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { ListGroupHeader } from './ListGroupHeader'
import { ListRow } from './ListRow'
import { QuickAdd } from './QuickAdd'
import { Screen } from './Screen'
import { ToastProvider } from './Toast'

const meta = {
  title: 'Native/QuickAdd',
  component: QuickAdd,
  parameters: {
    docs: {
      description: {
        component:
          'One field at the top of a list, for adding things that only need a name. It goes in a `Screen`’s `top`, so it stays put while the list scrolls. Add appears with the first letter. Afterwards the field is ready for the next one, and the `ListRow` with the new `id` is scrolled to and lit for two seconds.',
      },
    },
  },
} satisfies Meta<typeof QuickAdd>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Phone = ({ children, height = 560 }: { children: ReactNode; height?: number }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ width: '100%', maxWidth: 390, height, overflow: 'hidden', borderWidth: 1, borderColor: tokens.border }}>
      <ToastProvider>{children}</ToastProvider>
    </View>
  )
}

const START = [
  { title: 'Fruit and veg', data: ['Lemons', 'Flat-leaf parsley', 'Brown onions'] },
  { title: 'Dairy', data: ['Unsalted butter', 'Greek yoghurt'] },
  { title: 'Pantry', data: ['Rolled oats', 'Plain flour', 'Chickpeas', 'Olive oil'] },
]

const Shopping = () => {
  const [groups, setGroups] = useState(START)
  const add = async (name: string) => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    const existing = groups.flatMap((group) => group.data).find((item) => item.toLowerCase() === name.toLowerCase())
    if (existing) return { existing }
    const to = /milk|cream|cheese/i.test(name) ? 'Dairy' : 'Pantry'
    setGroups((now) => now.map((group) => (group.title === to ? { ...group, data: [...group.data, name] } : group)))
    return { id: name, to }
  }
  return (
    <Phone>
      <Screen
        variant="tab"
        title="Shopping list"
        subtitle={`Home · ${groups.flatMap((group) => group.data).length} to get`}
        body="list"
        top={<QuickAdd placeholder="Add to the list" onAdd={add} />}
        pinned={{ label: 'Start shop', onPress: () => {} }}
      >
        <SectionList
          sections={groups}
          keyExtractor={(item) => item}
          stickySectionHeadersEnabled
          renderSectionHeader={({ section }) => <ListGroupHeader title={section.title} count={section.data.length} />}
          renderItem={({ item, index, section }) => (
            <ListRow id={item} title={item} leading={{ checkbox: false, onToggle: () => {} }} last={index === section.data.length - 1} />
          )}
        />
      </Screen>
    </Phone>
  )
}

/** Try “Oat milk”, then “Lemons”, which is already there. While typing, the pinned action makes room for the list. */
export const InAList: Story = { render: () => <Shopping /> }

/** What was typed stays, with the reason under the field. */
export const AddingFails: Story = {
  render: () => (
    <View style={{ maxWidth: 358 }}>
      <QuickAdd placeholder="Add to the list" onAdd={() => Promise.reject(new Error('timeout'))} failedMessage="Couldn’t add it. The server isn’t answering." />
    </View>
  ),
}
