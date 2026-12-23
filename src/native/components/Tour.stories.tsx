import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Button } from './Button'
import { Text } from './Text'
import { Tour, type TourCard } from './Tour'
import { useTheme } from '../theme/ThemeContext'

const Chip = ({ label }: { label: string }) => {
  const { tokens } = useTheme()
  return (
    <View style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: tokens.fg, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text variant="mono" size="xs">{label}</Text>
    </View>
  )
}

const CARDS: TourCard[] = [
  { title: 'One rule', body: 'Everything gets a date. Something with no date is an idea.', glyph: 'calendar' },
  {
    title: 'Type the date',
    body: 'Write the date into the title and it is read for you.',
    glyph: 'edit',
    art: <Chip label="Friday · morning" />,
    artLabel: 'A task titled with "friday morning" becomes dated Friday, morning.',
  },
  { title: 'Help is one tap away', body: 'Tap ? on any screen for help with that screen.', glyph: 'help' },
]

const Demo = () => {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')
  return (
    <View style={{ gap: 12, minHeight: 120 }}>
      <Button onPress={() => setOpen(true)}>Take the tour</Button>
      {result ? <Text variant="caption">{result}</Text> : null}
      <Tour
        open={open}
        cards={CARDS}
        onSkip={(i) => { setOpen(false); setResult(`Skipped on card ${i + 1}`) }}
        onComplete={() => { setOpen(false); setResult('Completed') }}
      />
    </View>
  )
}

const meta = {
  title: 'Native/Tour',
  component: Tour,
  parameters: {
    docs: {
      description: {
        component:
          'A first-run product tour as a short sequence of cards on a `Modal`: position ("2 of 3") and **Skip tour** on every card, **Back** from the second, **Get started** on the last. Only its own buttons close it, and opening it starts at the first card. The app decides when it opens and remembers that it was seen.',
      },
    },
  },
} satisfies Meta<typeof Tour>

export default meta
type Story = StoryObj

export const Default: Story = { render: () => <Demo /> }
