import type { Meta, StoryObj } from '@storybook/react'
import { Button } from './Button'

const meta = {
  title: 'Primitives/Button',
  component: Button,
  parameters: {
    docs: {
      description: {
        component: 'The primary interactive element. Six variants cover every emphasis level — use `accent` for the one CTA per view, `primary` for high-emphasis actions, `secondary` (filled) as the default, `outline` for a lighter edge, `ghost` for icon and toolbar buttons only, and `danger` for destructive actions. Labels are sentence case; heights are 28 / 36 / 44px. Add a `glyph` for visual reinforcement and `kbd` to surface keyboard shortcuts.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'accent', 'ghost', 'danger'],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    glyph: { control: 'select', options: [undefined, 'plus', 'arrow-right', 'compass', 'leaf', 'flask', 'key', 'moon', 'sun', 'spinner'] },
    glyphPosition: { control: 'select', options: ['start', 'end'] },
    kbd: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: {
    children: 'Save draft',
    variant: 'secondary',
    size: 'md',
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg" variant="accent">Large</Button>
    </div>
  ),
}

/** Pass `href` and the Button renders an `<a>` with the same styling — for navigation, not actions. */
export const AsLink: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      <Button variant="accent" size="lg" href="#start">Start a list</Button>
      <Button href="#guide" glyph="book">Read the guide</Button>
      <Button variant="outline" href="https://example.com" target="_blank" rel="noreferrer" glyph="external-link" glyphPosition="end">
        External
      </Button>
    </div>
  ),
}

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="accent">Accent</Button>
      <Button variant="ghost" glyph="more" aria-label="More actions" />
      <Button variant="danger">Delete</Button>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      <Button size="sm" variant="primary">Small</Button>
      <Button size="md" variant="primary">Medium</Button>
      <Button size="lg" variant="primary">Large</Button>
    </div>
  ),
}

export const WithGlyph: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Button variant="primary" glyph="plus">New entry</Button>
      <Button variant="secondary" glyph="compass">Explore</Button>
      <Button variant="accent" glyph="arrow-right" glyphPosition="end">Continue</Button>
      <Button variant="ghost" glyph="moon" aria-label="Dark mode" />
    </div>
  ),
}

export const WithKbd: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Button variant="secondary" kbd="⌘K">Search</Button>
      <Button variant="primary" kbd="⌘S">Save</Button>
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Button variant="primary" disabled>Primary</Button>
      <Button variant="accent" disabled>Accent</Button>
      <Button variant="danger" disabled>Danger</Button>
    </div>
  ),
}

export const Loading: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
      <Button variant="primary" loading>Primary</Button>
      <Button variant="secondary" loading>Secondary</Button>
      <Button variant="accent" loading>Accent</Button>
      <Button variant="ghost" loading>Ghost</Button>
      <Button variant="danger" loading>Danger</Button>
    </div>
  ),
}

export const LoadingCustomLabel: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
      <Button variant="accent" loading loadingLabel="Saving…">Save</Button>
      <Button variant="primary" loading loadingLabel="Deleting…">Delete</Button>
      <Button variant="secondary" loading loadingLabel="Importing…">Import</Button>
    </div>
  ),
}
