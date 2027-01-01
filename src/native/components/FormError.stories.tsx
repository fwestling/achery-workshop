import type { Meta, StoryObj } from '@storybook/react'
import { useRef, useState } from 'react'
import { View, type TextInput } from 'react-native'
import { useTheme } from '../theme/ThemeContext'
import { FormError } from './FormError'
import { Field, Input } from './Input'
import { Screen } from './Screen'

const meta = {
  title: 'Native/FormError',
  component: FormError,
  parameters: {
    docs: {
      description: {
        component:
          'One line directly above Save that says why the form wasn’t saved. A `Screen` shows it with `pinned.error`, and `useConfirm` when its `onConfirm` fails. What is wrong with one field goes under it, as the `Field`’s `error`. It interrupts screen readers.',
      },
    },
  },
} satisfies Meta<typeof FormError>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

export const Both: Story = {
  render: () => (
    <View style={{ maxWidth: 358, gap: 20 }}>
      <FormError message="2 things need fixing." action={{ label: 'Show first', onPress: () => {} }} />
      <FormError message="Couldn’t save. The server isn’t answering. What you typed is still here." />
    </View>
  ),
}

const Form = () => {
  const { tokens } = useTheme()
  const [name, setName] = useState('')
  const [checked, setChecked] = useState(false)
  const nameRef = useRef<TextInput>(null)
  const wrong = checked && !name.trim()
  return (
    <View style={{ width: '100%', maxWidth: 390, height: 360, borderWidth: 1, borderColor: tokens.border }}>
      <Screen
        variant="pushed"
        title="Harbour Press"
        onBack={() => {}}
        pinned={{
          label: 'Save changes',
          onPress: () => setChecked(true),
          error: wrong ? { message: '1 thing needs fixing.', action: { label: 'Show', onPress: () => nameRef.current?.focus() } } : undefined,
        }}
      >
        <View style={{ paddingTop: 16 }}>
          <Field label="Name" {...(wrong && { error: 'Enter a name.' })}><Input ref={nameRef} value={name} onChangeText={setName} /></Field>
        </View>
      </Screen>
    </View>
  )
}

/** Save is never greyed out: pressing it says what to fix. */
export const OnAScreen: Story = { render: () => <Form /> }
