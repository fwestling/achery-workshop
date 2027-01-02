import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { StatusBanner } from './StatusBanner'

const meta = {
  title: 'Components/StatusBanner',
  component: StatusBanner,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'One line under the top bar about a condition that is still going on, such as being offline. It goes in `AppShell`’s `banner`, one at a time. For the result of something just done use a toast.',
      },
    },
  },
  args: { level: 'caution', message: 'You’re offline. Changes are saved in this browser and will sync when you’re back.' },
} satisfies Meta<typeof StatusBanner>

export default meta
type Story = StoryObj<typeof meta>

const nothing = () => {}

/** Something isn't working, and their data is safe. */
export const Caution: Story = {}

/** The app can't carry on normally until the person acts. It interrupts screen readers. */
export const Stop: Story = {
  args: { level: 'stop', message: 'Reload to keep syncing. Your changes are saved in this browser.', action: { label: 'Reload', onPress: nothing } },
}

/** Worth knowing, and nothing is wrong. */
export const Note: Story = { args: { level: 'note', message: 'Sharing is switched off for now. Lists you’ve already shared still work.' } }

const notices = [
  { id: 1, level: 'note', message: 'Down for maintenance on Sunday, 9 to 10 am.' },
  { id: 2, level: 'caution', message: 'Photos are slow to load today. We’re looking into it.' },
  { id: 3, level: 'stop', message: 'Your data is moving to a new server. Changes can’t be saved until noon.' },
] as const

const NoticeDemo = () => {
  const [closed, setClosed] = useState<number[]>([])
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {notices.filter(({ id }) => !closed.includes(id)).map(({ id, level, message }) => (
        <StatusBanner key={id} level={level} message={message} link={{ href: 'https://example.com/status' }} onDismiss={() => setClosed([...closed, id])} />
      ))}
    </div>
  )
}

/** A notice from the administrator can have a link to more, and can be closed unless it's a `stop`. */
export const Notices: Story = { render: () => <NoticeDemo /> }

const RetryDemo = () => {
  const [busy, setBusy] = useState(false)
  const retry = () => {
    setBusy(true)
    setTimeout(() => setBusy(false), 1200)
  }
  return (
    <StatusBanner
      level="caution"
      message="Couldn’t sync. 3 changes are saved in this browser."
      action={{ label: 'Retry', onPress: retry, busy }}
      details={{
        title: 'Couldn’t sync',
        body: 'The server isn’t answering. Your changes are safe in this browser, and will sync when it’s back.',
        facts: [{ label: 'Last synced', value: 'Today, 9:14 am' }, { label: 'Waiting', value: '3 changes' }],
        technical: 'POST /v1/sync 503 Service Unavailable\nrequest 01JGK2M4',
      }}
    />
  )
}

/** Pressing the text opens what's wrong, when it last worked and what is waiting. The raw error is only in there. */
export const WithDetails: Story = { render: () => <RetryDemo /> }

/** The levels together, to compare. An app shows one at a time. */
export const Levels: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <StatusBanner level="stop" message="Reload to keep syncing. Your changes are saved in this browser." action={{ label: 'Reload', onPress: nothing }} />
      <StatusBanner level="caution" message="You’ve been signed out. Sign in to sync 3 changes." action={{ label: 'Sign in', onPress: nothing }} />
      <StatusBanner level="caution" message="Sync is paused by the administrator. Changes are saved in this browser." />
      <StatusBanner level="note" message="Sharing is switched off for now. Lists you’ve already shared still work." />
    </div>
  ),
}
