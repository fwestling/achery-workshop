import type { Meta, StoryObj } from '@storybook/react'
import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { Button } from './Button'
import { DeleteAccount } from './DeleteAccount'
import { ScreenProvider } from './ScreenProvider'
import { Text } from './Text'
import { ToastProvider } from './Toast'

const meta = {
  title: 'Native/DeleteAccount',
  component: DeleteAccount,
  parameters: {
    docs: {
      description: {
        component:
          'The one screen every app uses for deleting an account: what goes, what stays, a copy first, then typing DELETE. It is the whole screen, opened from the last row of Settings. The button is never greyed out: it says what is missing.',
      },
    },
  },
} satisfies Meta<typeof DeleteAccount>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const nothing = () => {}
const later = (ms = 1200) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const Phone = ({ children, online = true }: { children: ReactNode; online?: boolean }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ width: '100%', maxWidth: 390, height: 700, overflow: 'hidden', borderWidth: 1, borderColor: tokens.border }}>
      <ToastProvider><ScreenProvider onBack={nothing} online={online}>{children}</ScreenProvider></ToastProvider>
    </View>
  )
}

const GOES = ['Your 6 lists and 34 items', 'Your ideas, sizes and key dates', 'Claims you made on other people’s lists']
const STAYS = [
  'Lists other people shared with you',
  'Your Achery sign-in, which other Achery apps use. To remove it too, email privacy@achery.dev.',
]
const copy = { onExport: () => later(), exportDetail: 'Lists and items, as a CSV file' }

const Deleting = () => {
  const [deleted, setDeleted] = useState(false)
  if (deleted) {
    return (
      <View style={{ padding: 16, gap: 12 }}>
        <Text>The app would now show sign-in, with a toast: “Your account was deleted.”</Text>
        <Button variant="outline" onPress={() => setDeleted(false)}>Start again</Button>
      </View>
    )
  }
  return <DeleteAccount goes={GOES} stays={STAYS} {...copy} onDelete={async () => { await later(); setDeleted(true) }} />
}

/** Any mix of capitals will do. Press the button without the word to see what it says. */
export const Default: Story = { render: () => <Phone><Deleting /></Phone> }

const fail = async () => {
  await later()
  throw new Error('503')
}

/** Nothing was deleted, and they are still signed in. The copy can’t be made here either. */
export const DeletingFails: Story = {
  render: () => <Phone><DeleteAccount goes={GOES} stays={STAYS} {...copy} onExport={fail} onDelete={fail} /></Phone>,
}

/** Without a connection, the button says so in a toast. */
export const Offline: Story = {
  render: () => <Phone online={false}><DeleteAccount goes={GOES} stays={STAYS} onDelete={later} /></Phone>,
}

/** Someone has to take over first, so that is the one thing to press. */
export const SomeoneHasToTakeOver: Story = {
  render: () => (
    <Phone>
      <DeleteAccount
        goes={['Your 3 recipes and 2 meal plans']}
        stays={STAYS.slice(1)}
        blocked={{
          reason: 'You run the Okafor household, and Theo and Mia use it. Choose who runs it next before you delete your account.',
          action: { label: 'Choose who runs it', onPress: nothing },
        }}
        onDelete={later}
      />
    </Phone>
  ),
}
