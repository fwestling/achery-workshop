import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ScreenSkeleton } from './ScreenSkeleton'

const meta = {
  title: 'Native/ScreenSkeleton',
  component: ScreenSkeleton,
  parameters: {
    docs: {
      description: {
        component:
          'Square blocks in the shape of the content that is about to appear, with one band of light crossing them. For a screen’s first load only. It waits 300ms before it shows, and after 10 seconds says the connection looks slow. `useScreenLoading` says when to show it and when to give up.',
      },
    },
  },
} satisfies Meta<typeof ScreenSkeleton>

export default meta
type Story = StoryObj

export const Rows: Story = {
  render: () => <View style={{ paddingHorizontal: 16, maxWidth: 390 }}><ScreenSkeleton preset="rows" count={3} /></View>,
}

export const Cards: Story = {
  render: () => <View style={{ paddingHorizontal: 16, maxWidth: 390 }}><ScreenSkeleton preset="cards" count={2} /></View>,
}

export const Detail: Story = {
  render: () => <View style={{ paddingHorizontal: 16, maxWidth: 390 }}><ScreenSkeleton preset="detail" /></View>,
}
