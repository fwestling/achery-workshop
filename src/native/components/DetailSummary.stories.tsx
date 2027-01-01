import type { Meta, StoryObj } from '@storybook/react'
import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { DetailSummary } from './DetailSummary'
import { ListCard } from './ListCard'
import { ListRow } from './ListRow'
import { Screen } from './Screen'
import { ScreenProvider } from './ScreenProvider'
import { Section } from './Section'

const meta = {
  title: 'Native/DetailSummary',
  component: DetailSummary,
  parameters: {
    docs: {
      description: {
        component:
          'The top of a detail screen: what this is and how it stands, before anything else. A picture if there is one, the name if it’s too long for the bar, a status with up to three facts, then a sentence or two. It sits straight on the page and has no buttons.',
      },
    },
  },
} satisfies Meta<typeof DetailSummary>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const nothing = () => {}

export const StatusAndFacts: Story = {
  render: () => (
    <View style={{ maxWidth: 358 }}>
      <DetailSummary status={{ label: 'Shared' }} facts={['24 December', '4 items']} text="Mostly for the shed. Second-hand is fine." />
    </View>
  ),
}

// A fern on a page, drawn here so the story needs no file
const PICTURE = {
  uri: `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="716" height="480" viewBox="0 0 716 480"><rect width="716" height="480" fill="#dcd3b8"/><g fill="none" stroke="#5d6b3c" stroke-width="6" stroke-linecap="round"><path d="M358 440C350 300 352 180 372 50"/><path d="M354 380c-60-10-110-40-140-80M355 380c60-10 110-40 140-80M353 310c-52-10-94-36-120-70M354 310c52-10 94-36 120-70M355 240c-42-8-76-30-98-58M357 240c42-8 76-30 98-58M360 175c-32-6-56-22-72-44M362 175c32-6 56-22 72-44M366 115c-20-4-36-14-46-28M368 115c20-4 36-14 46-28"/></g></svg>',
  )}`,
}

/** The bar then names the kind of thing: “Item”. Pressing the picture opens it full screen. */
export const PictureAndALongName: Story = {
  render: () => (
    <View style={{ maxWidth: 358 }}>
      <DetailSummary
        image={PICTURE}
        imageLabel="A drawing of a fern"
        title="Field guide to the ferns of eastern Australia"
        status={{ label: 'Not claimed' }}
        facts={['$45', '1 wanted']}
      />
    </View>
  ),
}

/** Cut after four lines. */
export const LongText: Story = {
  render: () => (
    <View style={{ maxWidth: 358 }}>
      <DetailSummary
        status={{ label: 'Private' }}
        facts={['No date']}
        text="Things for the new house, once there is one. Nothing large until we know how big the rooms are, and nothing for the garden, which has its own list. Second-hand is better than new wherever it can be found, and anything wooden can be a project rather than a purchase. Keep receipts for the electrical things."
      />
    </View>
  ),
}

const Phone = ({ children }: { children: ReactNode }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ width: '100%', maxWidth: 390, height: 700, overflow: 'hidden', borderWidth: 1, borderColor: tokens.border }}>
      <ScreenProvider onBack={nothing}>{children}</ScreenProvider>
    </View>
  )
}

const ListScreen = () => {
  const [added, setAdded] = useState(0)
  return (
    <Phone>
      <Screen
        variant="pushed"
        title="Christmas"
        more={[
          { label: 'Edit list', glyph: 'edit', onPress: nothing },
          { label: 'Sharing', glyph: 'people', onPress: nothing },
          { label: 'Delete list…', glyph: 'trash', tone: 'danger', onPress: nothing },
        ]}
        pinned={{ label: 'Add item', onPress: () => setAdded((n) => n + 1) }}
      >
        <DetailSummary
          status={{ label: 'Shared' }}
          facts={['24 December', `${2 + added} items`]}
          text="Mostly for the shed. Second-hand is fine."
        />
        <Section title="Items" count={2 + added}>
          <ListCard title="Portable solar panel" detail="1 link" facts={['$100']} onPress={nothing} />
          <ListCard title="Trackball mouse" detail="2 links, either one" facts={['$130']} onPress={nothing} />
        </Section>
        <Section title="Sharing">
          <ListRow title="People I choose" detail="Mia Okafor and Theo Lind" trailing="chevron" onPress={nothing} />
        </Section>
        <Section title="Details">
          <ListRow title="Date" value="24 December" />
          <ListRow title="Made" value="3 November" />
        </Section>
      </Screen>
    </Phone>
  )
}

/** A detail screen: the summary, what people came for, sharing in one row, then facts. */
export const OnAScreen: Story = { render: () => <ListScreen /> }
