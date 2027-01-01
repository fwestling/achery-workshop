import type { Meta, StoryObj } from '@storybook/react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { NativeThemeProvider, useTheme } from '../theme/ThemeContext'
import { ScreenProvider } from './ScreenProvider'
import { SignInScreen, type SignInScreenProps } from './SignInScreen'

const meta = {
  title: 'Native/SignInScreen',
  component: SignInScreen,
  parameters: {
    docs: {
      description: {
        component:
          'The one screen every app uses for signing in. An app gives it a glyph, a name and a pitch; everything else is fixed. The glyph and name stay in the middle whatever else appears, so the launch screen turns into it without a jump.',
      },
    },
  },
} satisfies Meta<typeof SignInScreen>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Phone = ({ children, online = true }: { children: ReactNode; online?: boolean }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ width: '100%', maxWidth: 390, height: 700, overflow: 'hidden', borderWidth: 1, borderColor: tokens.border }}>
      <ScreenProvider online={online}>{children}</ScreenProvider>
    </View>
  )
}

const after = <T,>(ms: number, value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms))
const linkage: SignInScreenProps = {
  glyph: 'gift',
  name: 'Linkage',
  pitch: 'Wishlists for the people you buy for.',
  // As if they closed the sign-in page after a while
  onSignIn: () => after(6000, 'cancelled' as const),
}

/** Signing in waits for the browser. Closing it isn’t an error, so the screen goes back to this. */
export const Default: Story = { render: () => <Phone><SignInScreen {...linkage} /></Phone> }

/** `reason` says who and what. */
export const FromALink: Story = {
  render: () => <Phone><SignInScreen {...linkage} reason="Mia shared “Mia’s birthday” with you. Sign in to see it." /></Phone>,
}

/** With no connection it says so, and doesn’t open the browser. */
export const Offline: Story = { render: () => <Phone online={false}><SignInScreen {...linkage} /></Phone> }

/** `failedMessage` gives the reason, never the raw error. */
export const SigningInFails: Story = {
  render: () => (
    <Phone>
      <SignInScreen
        {...linkage}
        onSignIn={async () => {
          await after(1200, null)
          throw new Error('503')
        }}
        failedMessage="Couldn’t sign in. The server isn’t answering."
      />
    </Phone>
  ),
}

const InRust = ({ children }: { children: ReactNode }) => {
  const { mode } = useTheme()
  return <NativeThemeProvider key={mode} defaultMode={mode} defaultAccent="rust">{children}</NativeThemeProvider>
}

/** In a rust app the button is ink, because solid red always means delete. */
export const SignedOutInARustApp: Story = {
  render: () => (
    <InRust>
      <Phone>
        <SignInScreen
          {...linkage}
          glyph="clock"
          name="Detent"
          pitch="The day’s tasks, one notch at a time."
          reason="You’ve been signed out. Sign in to carry on."
        />
      </Phone>
    </InRust>
  ),
}

export const WithoutAnAccount: Story = {
  render: () => (
    <Phone>
      <SignInScreen
        {...linkage}
        glyph="needle"
        name="Skein"
        pitch="Thread, colours and patterns in one place."
        withoutAccount={{ note: 'Your projects stay on this phone. You can sign in later to sync them.', onPress: () => {} }}
      />
    </Phone>
  ),
}
