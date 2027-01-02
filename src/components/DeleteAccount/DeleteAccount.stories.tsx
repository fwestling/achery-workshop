import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Button } from '../Button/Button'
import { Body } from '../Typography/Typography'
import { DeleteAccount } from './DeleteAccount'

const meta = {
  title: 'Components/DeleteAccount',
  component: DeleteAccount,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The one page every app uses for deleting an account: what goes, what stays, a copy first, then typing DELETE. It is the whole page, opened from the last row of Settings at an address of its own. The button is never greyed out: it says what is missing.',
      },
    },
  },
} satisfies Meta<typeof DeleteAccount>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const nothing = () => {}
const later = (ms = 1200) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const fail = async () => {
  await later()
  throw new Error('503')
}

const signIn = <>Your Achery sign-in, which other Achery apps use. To remove it too, email <a href="mailto:privacy@achery.dev">privacy@achery.dev</a>.</>
const shared = {
  back: { label: 'Settings', href: '#settings' },
  goes: ['Your 6 lists and 34 items', 'Your ideas, sizes and key dates', 'Claims you made on other people’s lists'],
  stays: ['Lists other people shared with you', signIn],
}

const Deleting = () => {
  const [deleted, setDeleted] = useState(false)
  if (deleted) {
    return (
      <div style={{ display: 'grid', justifyItems: 'start', gap: 12 }}>
        <Body>The app would now show sign-in, with a toast: “Your account was deleted.”</Body>
        <Button onClick={() => setDeleted(false)}>Start again</Button>
      </div>
    )
  }
  return (
    <DeleteAccount {...shared} onExport={() => later()} exportDetail="Lists and items, as a CSV file" onDelete={async () => { await later(); setDeleted(true) }} />
  )
}

/** Any mix of capitals will do. Press the button without the word to see what it says. */
export const Default: Story = { render: () => <div style={{ maxWidth: 720 }}><Deleting /></div> }

/** Nothing was deleted, and they are still signed in. Here the copy has a page of its own. */
export const DeletingFails: Story = {
  render: () => <div style={{ maxWidth: 720 }}><DeleteAccount {...shared} exportHref="#export" exportDetail="Choose what to export, and for which dates" onDelete={fail} /></div>,
}

/** Someone has to take over first, so that is the one thing to press. */
export const SomeoneHasToTakeOver: Story = {
  render: () => (
    <div style={{ maxWidth: 720 }}>
      <DeleteAccount
        back={shared.back}
        goes={['Your 3 recipes and 2 meal plans']}
        stays={[signIn]}
        blocked={{
          reason: 'You run the Okafor household, and Theo and Mia use it. Choose who runs it next before you delete your account.',
          action: { label: 'Choose who runs it', onPress: nothing },
        }}
        onDelete={later}
      />
    </div>
  ),
}
