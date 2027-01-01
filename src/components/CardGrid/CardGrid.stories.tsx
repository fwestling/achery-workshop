import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { ListCard } from '../ListCard/ListCard'
import { CardGrid, PhotoTile } from './CardGrid'

const meta = {
  title: 'Layout/CardGrid',
  component: CardGrid,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: '`ListCard`s in columns at least 210px wide, for a few things that each have a picture, a status or a date. One column below 600px. With `photos`, it holds `PhotoTile`s, for when the picture is the thing.',
      },
    },
  },
} satisfies Meta<typeof CardGrid>

export default meta
type Story = StoryObj

/** On hover the stamp grows and the title is underlined. The card doesn't move. */
export const Default: Story = {
  render: () => (
    <CardGrid>
      <ListCard title="Christmas" href="#1" detail="24 December" facts={[{ badge: 'Shared' }, '8 items']} />
      <ListCard title="Mia’s birthday" href="#2" detail="12 February" facts={[{ badge: 'Private' }, '3 items']} />
      <ListCard title="New house" href="#3" detail="No date" facts={[{ badge: 'Private' }, '14 items']} />
      <ListCard title="Anniversary" href="#4" detail="3 October" facts={[{ badge: 'Shared' }, '5 items']} />
      <ListCard title="Workshop" href="#5" detail="No date" facts={[{ badge: 'Private' }, '9 items']} />
    </CardGrid>
  ),
}

const picture = (sky: string, land: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="${sky}"/><path d="M0 70 30 45 55 65 80 40 100 60V100H0Z" fill="${land}"/></svg>`)}`
const photos = [
  ['Low tide, 3 March', '#cfd8d3', '#5f7a68'], ['The salt stair', '#e6cfa6', '#8a5a3b'], ['First frost', '#d5dbe4', '#4e5d75'],
  ['Harrowgate at dusk', '#d9b6a3', '#5b3f4f'], ['River Kell', '#dfe3c8', '#6d7d3f'], ['Market day', '#ecd9b0', '#a3632e'],
].map(([name, sky, land]) => ({ name: name!, src: picture(sky!, land!) }))

/** Photo tiles: no words and no stamp. Once one is selected, every checkbox shows. */
export const Photos: Story = {
  render: () => {
    const [selected, setSelected] = useState<string[]>(['First frost'])
    return (
      <CardGrid photos minWidth={140}>
        {photos.map(({ name, src }) => (
          <PhotoTile
            key={name}
            src={src}
            name={name}
            href="#photo"
            selected={selected.includes(name)}
            selecting={selected.length > 0}
            onSelectedChange={(on) => setSelected(on ? [...selected, name] : selected.filter((each) => each !== name))}
          />
        ))}
      </CardGrid>
    )
  },
}
