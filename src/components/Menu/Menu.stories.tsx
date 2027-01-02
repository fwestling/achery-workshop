import type { Meta, StoryObj } from '@storybook/react'
import { Button } from '../Button/Button'
import { Menu } from './Menu'

const meta: Meta<typeof Menu> = {
  title: 'Components/Menu',
  component: Menu,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A dropdown of actions on one thing, optionally in groups with keyboard shortcuts. Delete goes last, after a hairline. Below 600px it opens as a sheet, titled with the thing it acts on.',
      },
    },
  },
}
export default meta

const nothing = () => {}

/** What can be done to one thing. Dots mean something will be asked first. */
export const Actions = () => (
  <Menu
    title="Kell crossing"
    align="start"
    trigger={<Button variant="outline" glyph="more" aria-label="More actions for Kell crossing" />}
    items={[
      { label: 'Rename', glyph: 'pencil', onPress: nothing },
      { label: 'Duplicate', glyph: 'copy', onPress: nothing },
      { label: 'Move…', glyph: 'arrow-right', disabled: 'There’s nowhere else to move it', onPress: nothing },
      { label: 'Archive', glyph: 'archive', onPress: nothing },
      { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing },
    ]}
  />
)

/** Groups have a small heading, and shortcuts are on the right. The menu only shows them; the app binds them. */
export const GroupsAndShortcuts = () => (
  <Menu
    title="Field guide"
    align="start"
    trigger={<Button variant="outline">Field guide</Button>}
    items={[
      { group: 'Project', items: [
        { label: 'New tincture', glyph: 'flask', shortcut: '⌘N', onPress: nothing },
        { label: 'Open field guide', glyph: 'book', shortcut: '⌘O', onPress: nothing },
        { label: 'Compose note', glyph: 'feather', shortcut: '⌘P', onPress: nothing },
      ] },
      { group: 'View', items: [{ label: 'Compass', glyph: 'compass', shortcut: 'G C', onPress: nothing }] },
    ]}
  />
)

/** Anything that opens a page has an `href`, and is a link: it can open in a new tab. */
export const Links = () => (
  <Menu
    title="Christmas"
    align="start"
    trigger={<Button variant="outline" glyph="more" aria-label="More actions for Christmas" />}
    items={[
      { label: 'Edit list', glyph: 'pencil', href: '#edit' },
      { label: 'Preview as a buyer', glyph: 'eye', href: '#preview' },
      { label: 'Duplicate', glyph: 'copy', onPress: nothing },
      { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing },
    ]}
  />
)

/** The longer form, where each item has an `id`. */
export const Default = () => (
  <Menu
    trigger={<Button variant="secondary" size="sm">Actions</Button>}
    items={[
      { id: 'edit', label: 'Edit', glyph: 'key', onSelect: () => alert('edit') },
      { id: 'duplicate', label: 'Duplicate', onSelect: () => alert('duplicate') },
      { type: 'separator', id: 'sep1' },
      { id: 'delete', label: 'Delete', danger: true, onSelect: () => alert('delete') },
    ]}
  />
)

export const WithDisabledItem = () => (
  <Menu
    trigger={<Button variant="ghost" size="sm">•••</Button>}
    items={[
      { id: 'start', label: 'Start phase', onSelect: () => {} },
      { id: 'skip', label: 'Skip (unavailable)', disabled: true, onSelect: () => {} },
      { type: 'separator', id: 'sep' },
      { id: 'archive', label: 'Archive', danger: true, onSelect: () => {} },
    ]}
  />
)

export const AlignStart = () => (
  <Menu
    trigger={<Button variant="accent">Open menu</Button>}
    align="start"
    items={[
      { id: 'a', label: 'Option A', onSelect: () => {} },
      { id: 'b', label: 'Option B', onSelect: () => {} },
    ]}
  />
)
