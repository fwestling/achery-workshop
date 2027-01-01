import type { Meta, StoryObj } from '@storybook/react'
import { useState, type ReactNode } from 'react'
import { View } from 'react-native'
import { ListRow } from './ListRow'
import { Section } from './Section'

const meta = {
  title: 'Native/ListRow',
  component: ListRow,
  parameters: {
    docs: {
      description: {
        component:
          'The default row for lists, settings and related items: borderless, on a hairline, 56px or taller. What is at the end says what pressing it does. Screen readers hear one button, with the checkbox and `more` separate.',
      },
    },
  },
} satisfies Meta<typeof ListRow>

export default meta
type Story = StoryObj

const nothing = () => {}
const Panel = ({ children }: { children: ReactNode }) => <View style={{ paddingHorizontal: 16, maxWidth: 390 }}>{children}</View>
const PICTURE = {
  uri: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path fill="#7a8b5c" d="M0 8 8 0v8z"/></svg>')}`,
}

export const GoesSomewhere: Story = {
  render: () => (
    <Panel>
      <Section first title="Goes somewhere">
        <ListRow title="Christmas" detail="24 Dec · 8 items" trailing="chevron" onPress={nothing} />
        <ListRow title="Prices" value="AUD" trailing="chevron" onPress={nothing} />
        <ListRow title="Notifications" leading={{ glyph: 'bell' }} trailing="chevron" onPress={nothing} />
        <ListRow
          title="Keychron Nape Pro"
          detail="1 link · $130"
          leading={{ image: PICTURE }}
          badge={{ label: 'Claimed', hue: 'moss' }}
          trailing={{ more: [{ label: 'Edit', glyph: 'edit', onPress: nothing }] }}
          onPress={nothing}
        />
      </Section>
    </Panel>
  ),
}

const InPlaceDemo = () => {
  const [done, setDone] = useState(['stretch'])
  const [share, setShare] = useState(true)
  const [sort, setSort] = useState('added')
  const toggle = (id: string) => setDone((now) => (now.includes(id) ? now.filter((i) => i !== id) : [...now, id]))
  const more = [
    { label: 'Edit', glyph: 'edit' as const, onPress: nothing },
    { label: 'Skip today', glyph: 'calendar' as const, disabled: 'It isn’t due today.', onPress: nothing },
    { label: 'Delete…', glyph: 'trash' as const, tone: 'danger' as const, onPress: nothing },
  ]
  return (
    <Panel>
      <Section first title="Acts in place">
        {[{ id: 'ferns', title: 'Water the ferns', detail: 'Morning' }, { id: 'stretch', title: 'Stretch', detail: '20 lunges' }].map((task) => (
          <ListRow
            key={task.id}
            title={task.title}
            detail={task.detail}
            leading={{ checkbox: done.includes(task.id), onToggle: () => toggle(task.id) }}
            done={done.includes(task.id)}
            trailing={{ more }}
          />
        ))}
        <ListRow title="Share crash data" detail="Your lists are never sent." trailing={{ toggle: share, onToggle: () => setShare((on) => !on) }} />
      </Section>
      <Section title="Sort by">
        {[['added', 'By date added'], ['name', 'By name']].map(([id, title]) => (
          <ListRow key={id} title={title!} {...(sort === id && { trailing: 'check' as const })} onPress={() => setSort(id!)} last={id === 'name'} />
        ))}
      </Section>
    </Panel>
  )
}

/** A checkbox, a switch, a choice, and `more` for the rest. Without an `onPress`, pressing a row with `more` opens its sheet. */
export const ActsInPlace: Story = { render: () => <InPlaceDemo /> }

export const States: Story = {
  render: () => (
    <Panel>
      <Section first title="States">
        <ListRow title="Export CSV" detail="Add an entry first." disabled />
        <ListRow title="Version" value="2.4.0" />
        <ListRow title="A title that runs on past the end of the row is cut" detail="So is its detail, unless the row is set to wrap" onPress={nothing} />
        <ListRow wrap title="With wrap, a title that runs on past the end of the row takes another line" detail="So does its detail" onPress={nothing} />
        <ListRow title="Delete list…" tone="danger" onPress={nothing} />
      </Section>
    </Panel>
  ),
}
