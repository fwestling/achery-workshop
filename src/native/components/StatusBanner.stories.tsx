import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { ScreenProvider } from './ScreenProvider'
import { Section } from './Section'
import { StatusBanner } from './StatusBanner'

const meta = {
  title: 'Native/StatusBanner',
  component: StatusBanner,
  parameters: {
    docs: {
      description: {
        component:
          'One line under the header about a condition that is still going on. It goes in a `Screen`’s `banner`, one at a time. `stop` when the app can’t carry on until the person acts, `caution` when something isn’t working, `note` when nothing is wrong. Pressing the text opens `details`.',
      },
    },
  },
} satisfies Meta<typeof StatusBanner>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const nothing = () => {}

const Demo = () => {
  const { tokens } = useTheme()
  const [busy, setBusy] = useState(false)
  const [notices, setNotices] = useState(['note', 'caution'])
  const close = (level: string) => setNotices(notices.filter((n) => n !== level))
  const link = { href: 'https://example.com/status' }
  const retry = () => {
    setBusy(true)
    setTimeout(() => setBusy(false), 1500)
  }
  return (
    <ScreenProvider onCopy={nothing}>
      <View style={{ width: '100%', maxWidth: 390, borderWidth: 1, borderColor: tokens.border }}>
        <View style={{ paddingHorizontal: 16 }}><Section first title="Stop" /></View>
        <StatusBanner level="stop" message="Update to keep syncing. Your changes are saved on this phone." action={{ label: 'Update', onPress: nothing }} />
        <View style={{ paddingHorizontal: 16 }}><Section title="Caution" /></View>
        <StatusBanner level="caution" message="You’ve been signed out. Sign in to sync 3 changes." action={{ label: 'Sign in', onPress: nothing }} />
        <StatusBanner
          level="caution"
          message="Couldn’t sync. 3 changes are saved on this phone."
          action={{ label: 'Retry', onPress: retry, busy }}
          details={{
            title: 'Couldn’t sync',
            body: 'The server isn’t answering. Your changes are safe on this phone. The app tries again each time you open it.',
            facts: [{ label: 'Last synced', value: 'Today, 9:12 am' }, { label: 'Waiting to sync', value: '3 changes' }],
            technical: 'POST /api/v1/sync\nfetch failed: timed out after 30 s\n31 Dec 2026, 9:41:07 am',
          }}
        />
        <View style={{ paddingHorizontal: 16 }}><Section title="Note" /></View>
        <StatusBanner level="note" message="Sharing is switched off for now. Lists you’ve already shared still work." />
        <View style={{ paddingHorizontal: 16 }}><Section title="From the administrator" /></View>
        {notices.includes('note') && <StatusBanner level="note" message="Down for maintenance on Sunday, 9 to 10 am." link={link} onDismiss={() => close('note')} />}
        {notices.includes('caution') && <StatusBanner level="caution" message="Photos are slow to load today. We’re looking into it." link={link} onDismiss={() => close('caution')} />}
        <StatusBanner level="stop" message="Your data is moving to a new server. Changes can’t be saved until noon." link={link} />
      </View>
    </ScreenProvider>
  )
}

/** Press “Couldn’t sync” for its details. */
export const Levels: Story = { render: () => <Demo /> }
