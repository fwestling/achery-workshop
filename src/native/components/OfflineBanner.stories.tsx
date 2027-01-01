import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { Button } from './Button'
import { OfflineBanner, useOffline } from './Offline'
import { ScreenProvider, type OfflineSupport } from './ScreenProvider'
import { Text } from './Text'
import { ToastProvider } from './Toast'

const meta = {
  title: 'Native/OfflineBanner',
  component: OfflineBanner,
  parameters: {
    docs: {
      description: {
        component:
          'The offline `StatusBanner`, worded for what the app can do: its `ScreenProvider`’s `offline`. It waits 5 seconds, so a lift or a tunnel doesn’t flash it. Tab roots show it by themselves. `useOffline().startChange` says in a toast why a change can’t be started.',
      },
    },
  },
} satisfies Meta<typeof OfflineBanner>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const NewList = () => {
  const { startChange } = useOffline()
  return <Button variant="primary" onPress={() => startChange('Making a list', () => {})}>New list</Button>
}

const App = ({ offline }: { offline: OfflineSupport }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ width: '100%', maxWidth: 390, height: 210, borderWidth: 1, borderColor: tokens.border }}>
      <ToastProvider>
        <ScreenProvider online={false} offline={offline} appName="Hopper">
          <OfflineBanner />
          <View style={{ padding: 16, gap: 12, alignItems: 'flex-start' }}>
            <Text muted>{`offline="${offline}"`}</Text>
            <NewList />
          </View>
        </ScreenProvider>
      </ToastProvider>
    </View>
  )
}

/** The banners appear after 5 seconds. In `reads` and `none`, New list says why it can’t. */
export const BySupport: Story = {
  render: () => <View style={{ gap: 16 }}><App offline="edits" /><App offline="reads" /><App offline="none" /></View>,
}
