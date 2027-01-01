import type { Meta, StoryObj } from '@storybook/react'
import { EmptyState } from './EmptyState'

const nothing = () => {}

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'What a list shows when it has no rows, in two kinds that mustn’t be confused: nothing yet, and nothing matches. A failed load is neither: that is `ErrorState`.',
      },
    },
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj

/** Nothing yet. The page hides its other controls, so this button is the one thing to press. */
export const NothingYet: Story = {
  render: () => (
    <EmptyState kind="firstRun" glyph="map" title="No locations yet" hint="Add one and it shows up here, and on the map." action={{ label: 'New location', onPress: nothing }} onTour={nothing} />
  ),
}

/** Nothing matches what they searched for. */
export const NothingMatches: Story = {
  render: () => <EmptyState kind="filtered" query="madder" hint="Searched all 31 recipes." onClear={nothing} />,
}
