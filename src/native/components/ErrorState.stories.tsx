import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ErrorState } from './ErrorState'
import { ScreenProvider } from './ScreenProvider'
import { Section } from './Section'

const meta = {
  title: 'Native/ErrorState',
  component: ErrorState,
  parameters: {
    docs: {
      description: {
        component:
          'What a screen or section shows when its content couldn’t be loaded: what failed, what happened to the person’s data, and what to press. Use it only when there is nothing older to show. Under a `ScreenProvider` that knows `online`, it retries by itself when the connection comes back.',
      },
    },
  },
} satisfies Meta<typeof ErrorState>

export default meta
type Story = StoryObj

const stillFailing = () => new Promise<void>((resolve) => setTimeout(resolve, 1200))

/** Retry stays put while it's busy. Here it always fails again. */
export const Failed: Story = {
  render: () => (
    <View style={{ paddingHorizontal: 16 }}>
      <ErrorState
        kind="failed"
        title="Couldn’t load your lists"
        hint="You’re offline, and they aren’t saved on this phone yet. Nothing was changed."
        onRetry={stillFailing}
      />
    </View>
  ),
}

export const Gone: Story = {
  render: () => (
    <View style={{ paddingHorizontal: 16 }}>
      <ErrorState
        kind="gone"
        title="This list isn’t here any more"
        hint="It was deleted, or it’s no longer shared with you."
        back={{ label: 'Back to lists', onPress: () => {} }}
      />
    </View>
  ),
}

/** One part of a screen, with the technical text behind Details. */
export const InASection: Story = {
  render: () => (
    <ScreenProvider onCopy={() => {}}>
      <View style={{ paddingHorizontal: 16, maxWidth: 390 }}>
        <Section first title="Comments">
          <ErrorState kind="section" title="Couldn’t load the comments." detail="GET /lists/42/comments · 503 · 1 January 2027, 9:41" onRetry={stillFailing} />
        </Section>
      </View>
    </ScreenProvider>
  ),
}
