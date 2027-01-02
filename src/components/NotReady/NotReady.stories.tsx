import type { Meta, StoryObj } from '@storybook/react'
import { Section } from '../Section/Section'
import { NotReady } from './NotReady'

const failsAgain = () => new Promise<void>((_, fail) => setTimeout(() => fail(new Error('503')), 1200))

const meta = {
  title: 'Components/NotReady',
  component: NotReady,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'What a page shows while it has nothing to show: its shape as it loads, why it couldn’t be loaded, or that the thing it’s about has gone. Return it in place of the page until the data is there.',
      },
    },
  },
} satisfies Meta<typeof NotReady>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

export const Loading: Story = {
  render: () => <NotReady title="My lists" what="your lists" onRetry={failsAgain} />,
}

/** A page about one thing doesn't know its title yet. */
export const LoadingWithoutATitle: Story = {
  render: () => <NotReady what="this list" onRetry={failsAgain} />,
}

export const Failed: Story = {
  render: () => <NotReady title="My lists" what="your lists" failed reason="server" detail="GET /api/lists: 503 Service Unavailable" onRetry={failsAgain} />,
}

/** Once you know it was deleted, or isn't shared any more. */
export const Gone: Story = {
  render: () => (
    <NotReady
      what="this list"
      failed
      onRetry={failsAgain}
      gone={{ title: 'This list isn’t here any more', hint: 'It was deleted, or you no longer own it.', back: { label: 'Back to My lists', href: '#lists' } }}
    />
  ),
}

/** One section of a page whose rest has loaded, still loading and then failed. */
export const OneSection: Story = {
  render: () => (
    <>
      <Section title="Comments"><NotReady section what="the comments" onRetry={failsAgain} /></Section>
      <Section title="Photos"><NotReady section what="the photos" failed onRetry={failsAgain} /></Section>
    </>
  ),
}
