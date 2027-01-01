import type { Meta, StoryObj } from '@storybook/react'
import { FormError } from './FormError'

const meta = {
  title: 'Components/FormError',
  component: FormError,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'One line that says why a form wasn’t saved, directly above or beside its Save button. What is wrong with one field goes under that field, as the `Field`’s `error`.',
      },
    },
  },
  args: { message: 'Couldn’t save. The server isn’t answering. What you typed is still here.' },
} satisfies Meta<typeof FormError>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** "Show first" should focus the first field to fix. */
export const FieldsToFix: Story = { args: { message: '2 things need fixing.', action: { label: 'Show first', onPress: () => {} } } }
