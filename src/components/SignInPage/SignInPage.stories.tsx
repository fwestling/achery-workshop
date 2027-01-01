import type { Meta, StoryObj } from '@storybook/react'
import type { CSSProperties } from 'react'
import { SignInPage } from './SignInPage'

const meta = {
  title: 'Layout/SignInPage',
  component: SignInPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'The one page every app uses for signing in. An app gives it a glyph, a name and a pitch; everything else is fixed. Native apps have the same one as `SignInScreen`.',
      },
    },
  },
  args: {
    glyph: 'compass',
    name: 'Atlas',
    pitch: 'A gazetteer for worlds that don’t exist yet.',
    onSignIn: () => new Promise((done) => setTimeout(() => done('cancelled'), 2500)),
  },
  decorators: [(Story) => <div style={{ '--achery-shell-height': '520px' } as CSSProperties}><Story /></div>],
} satisfies Meta<typeof SignInPage>

export default meta
type Story = StoryObj<typeof meta>

/** Here, pressing it waits a moment and then goes back, as if they had closed the sign-in page. */
export const Default: Story = {}

/** Why they are being asked, for someone who followed a link or was signed out. */
export const WithAReason: Story = { args: { reason: 'You’ve been signed out. Sign in to carry on.' } }

/** It failed: what happened goes above the button. Press it to see. */
export const Failing: Story = {
  args: { onSignIn: () => Promise.reject(new Error('503')), failedMessage: 'Couldn’t sign in. The server isn’t answering.' },
}

/** An app that works without an account says where things are kept. */
export const WithoutAnAccount: Story = {
  args: { withoutAccount: { note: 'Your projects stay in this browser.', onPress: () => {} } },
}
