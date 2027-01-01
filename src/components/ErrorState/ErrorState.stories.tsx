import type { Meta, StoryObj } from '@storybook/react'
import { Section } from '../Section/Section'
import { ErrorState } from './ErrorState'

const failsAgain = () => new Promise<void>((_, fail) => setTimeout(() => fail(new Error('503')), 1200))

const meta = {
  title: 'Components/ErrorState',
  component: ErrorState,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'What a page, list or section shows when its content couldn’t be loaded: what failed, what happened to the person’s data, and what to press. It retries by itself when the connection comes back.',
      },
    },
  },
} satisfies Meta<typeof ErrorState>

export default meta
type Story = StoryObj

/** Retry stays in place while it tries. Here it always fails again. */
export const Failed: Story = {
  render: () => (
    <ErrorState kind="failed" title="Couldn’t load your recipes" hint="The server isn’t answering. Nothing was changed." detail="GET /api/recipes: 503 Service Unavailable" onRetry={failsAgain} />
  ),
}

/** It was deleted, or is no longer shared. There is nothing to retry. */
export const Gone: Story = {
  render: () => (
    <ErrorState kind="gone" title="This recipe isn’t here any more" hint="It was deleted, or it’s no longer shared with you." back={{ label: 'Back to recipes', onPress: () => {} }} />
  ),
}

/** One section couldn't load, and the rest of the page did. */
export const OneSection: Story = {
  render: () => <Section title="Comments"><ErrorState kind="section" title="Couldn’t load the comments." onRetry={failsAgain} /></Section>,
}
