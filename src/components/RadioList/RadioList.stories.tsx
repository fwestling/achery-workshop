import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Field } from '../Input/Input'
import { RadioList, type RadioOption } from './RadioList'

const meta = {
  title: 'Components/RadioList',
  component: RadioList,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'One answer from a few, each on its own line. For answers that are too long or too many for a `SegmentedControl`, or that need a line of explanation. Put it in a `Field` for its question, hint and error.',
      },
    },
  },
} satisfies Meta<typeof RadioList>

export default meta
// Render-only stories: the component has required props the args would otherwise have to supply
type Story = StoryObj

const Ask = ({ options, label, hint, error, start = null }: {
  options: RadioOption[]; label: string; hint?: string; error?: string; start?: string | null
}) => {
  const [value, setValue] = useState<string | null>(start)
  return (
    <div style={{ maxWidth: 420 }}>
      <Field label={label} {...(hint && { hint })} {...(error && !value && { error })}>
        <RadioList options={options} value={value} onChange={setValue} />
      </Field>
    </div>
  )
}

const AUDIENCE: RadioOption[] = [
  { value: 'link', label: 'Anyone with the link' },
  { value: 'named', label: 'People I choose', detail: 'They sign in to open it.' },
  { value: 'me', label: 'Only me' },
]

export const WithDetails: Story = {
  render: () => <Ask label="Who can see this list" hint="You can change this later." options={AUDIENCE} start="named" />,
}

/** Nothing chosen yet, and it has to be. Choose one and the error goes. */
export const NothingChosen: Story = {
  render: () => <Ask label="Who can see this list" error="Choose who can see it." options={AUDIENCE} />,
}

/** `aside` is beside the answer. Pressing it doesn't choose the answer. */
export const WithALink: Story = {
  render: () => (
    <Ask
      label="Which shop"
      start="a"
      options={[
        { value: 'a', label: 'Kell & Daughters', detail: '$24.00', aside: <a href="#shop-a">Look</a> },
        { value: 'b', label: 'The Lantern House', detail: '$26.50, in stock again on 12 January', aside: <a href="#shop-b">Look</a> },
        { value: 'c', label: 'Thornhaven Supply', detail: 'Closed until March', disabled: true },
      ]}
    />
  ),
}
