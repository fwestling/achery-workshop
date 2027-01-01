import type { Meta, StoryObj } from '@storybook/react'
import { useState, type ReactNode } from 'react'
import { FlatList, View } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { BottomTabBar } from './BottomTabBar'
import { Field, Input } from './Input'
import { ListCard } from './ListCard'
import { ListRow } from './ListRow'
import { Screen } from './Screen'
import { ScreenProvider } from './ScreenProvider'
import { Section } from './Section'
import { Text } from './Text'

const meta = {
  title: 'Native/Screen',
  component: Screen,
  parameters: {
    docs: {
      description: {
        component:
          'The frame for every phone screen: `tab` for tab roots, `pushed` for everything opened from them. It owns the safe areas, status bar, header, banner slot, scrolling, keyboard and pinned action, so an app screen supplies content and sets no padding, inset or title of its own. A `ScreenProvider` above it says what Back and the `?` do.',
      },
    },
  },
} satisfies Meta<typeof Screen>

export default meta
type Story = StoryObj

const nothing = () => {}
const help = { onTopic: nothing, onAllTopics: nothing, onTakeTour: nothing, onContactSupport: nothing }

const Phone = ({ children, tabBar = false }: { children: ReactNode; tabBar?: boolean }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ width: '100%', maxWidth: 390, height: 680, overflow: 'hidden', borderWidth: 1, borderColor: tokens.border }}>
      <ScreenProvider onBack={nothing} help={help} tabBar={tabBar}>{children}</ScreenProvider>
    </View>
  )
}

const TABS = [
  { value: 'lists', label: 'Lists', glyph: 'book' as const },
  { value: 'shared', label: 'Shared', glyph: 'gift' as const },
  { value: 'ideas', label: 'Ideas', glyph: 'lightbulb' as const },
  { value: 'settings', label: 'Settings', glyph: 'settings' as const },
]

/** A tab root in an app with a tab bar: one labelled action, then help. */
export const TabRoot: Story = {
  render: () => (
    <Phone tabBar>
      <Screen
        variant="tab"
        title="Lists"
        subtitle="Wishlists for what’s coming up."
        action={{ label: 'New list', onPress: nothing }}
        helpTopic="lists"
        onRefresh={async () => {}}
      >
        <Section title="Coming up">
          <ListCard title="Christmas" detail="24 December" facts={[{ badge: 'Shared' }, '4 items, 2 claimed']} onPress={nothing} />
          <ListCard title="Mia’s birthday" detail="12 February" facts={[{ badge: 'Private' }, '3 items']} onPress={nothing} />
        </Section>
        <Section title="Past">
          <ListRow title="Anniversary" detail="3 Oct · 5 items" trailing="chevron" onPress={nothing} />
          <ListRow title="Housewarming" detail="14 Jun · 9 items" trailing="chevron" onPress={nothing} />
        </Section>
      </Screen>
      <BottomTabBar items={TABS} value="lists" onValueChange={nothing} />
    </Phone>
  ),
}

const SHOPPING = [
  { id: 'lemons', title: 'Lemons', value: '6' },
  { id: 'parsley', title: 'Flat-leaf parsley', value: '1 bunch' },
  { id: 'onions', title: 'Brown onions', value: '1 kg' },
  { id: 'butter', title: 'Unsalted butter', value: '2' },
]

const ShoppingDemo = () => {
  const [got, setGot] = useState<string[]>([])
  const toggle = (id: string) => setGot((now) => (now.includes(id) ? now.filter((i) => i !== id) : [...now, id]))
  return (
    <Phone>
      <Screen
        variant="tab"
        title="Shopping list"
        subtitle={`Home · ${SHOPPING.length - got.length} to get`}
        helpTopic="shopping"
        onSettings={nothing}
        pinned={{ label: 'Start shop', onPress: nothing }}
        body="list"
      >
        <FlatList
          data={SHOPPING}
          extraData={got}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <ListRow
              title={item.title}
              value={item.value}
              leading={{ checkbox: got.includes(item.id), onToggle: () => toggle(item.id) }}
              done={got.includes(item.id)}
              last={index === SHOPPING.length - 1}
            />
          )}
        />
      </Screen>
    </Phone>
  )
}

/** Without a tab bar: help, then settings, and the action is pinned. `body="list"` leaves the scrolling to a `FlatList`. */
export const NoTabBar: Story = { render: () => <ShoppingDemo /> }

const JobDemo = () => {
  const [holidays, setHolidays] = useState(true)
  const [busy, setBusy] = useState(false)
  const save = () => {
    setBusy(true)
    setTimeout(() => setBusy(false), 1500)
  }
  return (
    <Phone>
      <Screen
        variant="pushed"
        title="Harbour Press"
        helpTopic="jobs"
        more={[
          { label: 'Duplicate', glyph: 'copy', onPress: nothing },
          { label: 'Archive', glyph: 'archive', disabled: 'Finish the open week first.', onPress: nothing },
          { label: 'Delete job…', glyph: 'trash', tone: 'danger', onPress: nothing },
        ]}
        pinned={{ label: 'Save changes', onPress: save, busy }}
        marginalia="fern"
      >
        <Section title="Details">
          <View style={{ gap: 12, marginTop: 8 }}>
            <Field label="Name"><Input defaultValue="Harbour Press" /></Field>
            <Field label="Short name" hint="Shown in the job switcher."><Input defaultValue="HP" /></Field>
          </View>
        </Section>
        <Section title="Usual week">
          <ListRow title="Hours" value="38 h" trailing="chevron" onPress={nothing} />
          <ListRow title="Public holidays off" trailing={{ toggle: holidays, onToggle: () => setHolidays((on) => !on) }} />
        </Section>
      </Screen>
    </Phone>
  )
}

/** A pushed screen: Back, the title in the bar, `more`, and Save pinned. The fern shows because there is room for it. */
export const Pushed: Story = { render: () => <JobDemo /> }

const Banner = () => {
  const { tokens } = useTheme()
  return (
    <View style={{ paddingVertical: 10, paddingHorizontal: 16, backgroundColor: tokens.bg2, borderBottomWidth: 1, borderBottomColor: tokens.border }}>
      <Text size="md">You’re offline. Changes are saved on this phone.</Text>
    </View>
  )
}

/** A long title is cut, a banner pushes the content down, and with no actions the `?` takes the end of the bar. */
export const BannerAndLongTitle: Story = {
  render: () => (
    <Phone>
      <Screen
        variant="pushed"
        title="Everything for the house by the harbour"
        helpTopic="lists"
        banner={
          <Banner />
        }
      >
        <Section title="Items" count={2}>
          <ListRow title="Portable solar panel" detail="1 link · $100" trailing="chevron" onPress={nothing} />
          <ListRow title="Kettle" detail="No link" trailing="chevron" onPress={nothing} />
        </Section>
      </Screen>
    </Phone>
  ),
}
