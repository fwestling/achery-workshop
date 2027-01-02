import type { Meta, StoryObj } from '@storybook/react'
import { KpiTile } from './KpiTile'

const meta: Meta<typeof KpiTile> = {
  title: 'Components/KpiTile',
  component: KpiTile,
  parameters: { layout: 'centered' },
}
export default meta
type Story = StoryObj<typeof KpiTile>

const spark = [2800, 3100, 2900, 3400, 3800, 4200]

export const NoExtras: Story = {
  args: { label: 'Total Income', value: '$4,200' },
}

export const WithDelta: Story = {
  args: { label: 'Total Income', value: '$4,200', delta: '+$340 vs last month', deltaTone: 'positive' },
}

export const WithSparkline: Story = {
  args: { label: 'Total Income', value: '$4,200', sparkData: spark, deltaTone: 'positive' },
}

/** A tile that opens a page is a link, so it can open in a new tab. */
export const Link: Story = {
  args: { label: 'Lint errors', value: '3', delta: '2 new', deltaTone: 'negative', href: '#lint' },
}

export const Clickable: Story = {
  args: {
    label: 'Total Income',
    value: '$4,200',
    delta: '+$340 vs last month',
    deltaTone: 'positive',
    onClick: () => alert('tile clicked'),
  },
}

export const FullExample: Story = {
  args: {
    label: 'Total Income',
    value: '$4,200',
    delta: '+$340 vs last month',
    deltaTone: 'positive',
    sparkData: spark,
    onClick: () => alert('navigate'),
  },
}

export const Loading: Story = {
  args: { label: 'Total Income', value: '', loading: true },
}

export const LoadingRow: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, width: 640 }}>
      <KpiTile label="Total Income" value="" loading />
      <KpiTile label="Total Spend" value="" loading />
      <KpiTile label="Net" value="" loading />
    </div>
  ),
}

/** Only the first can be pressed. They are as tall as each other all the same. */
export const Row: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, width: '100%' }}>
      <KpiTile label="Unfinished" value="12" href="#unfinished" />
      <KpiTile label="Words" value="48,210" delta="+1,340 this week" deltaTone="positive" />
      <KpiTile label="Errors" value="3" />
    </div>
  ),
}

export const DarkMode: Story = {
  parameters: { backgrounds: { default: 'dark' } },
  args: { label: 'Total Income', value: '$4,200', delta: '+$340 vs last month', deltaTone: 'positive', sparkData: spark },
}
