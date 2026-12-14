import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Toolbar, MenuChevron } from './Toolbar'
import { Button } from '../Button/Button'
import { SidePanel } from '../SidePanel/SidePanel'
import { Body } from '../Typography/Typography'

const PANELS = [
  { id: 'reference', label: 'Reference' },
  { id: 'outline', label: 'Outline' },
  { id: 'history', label: 'History' },
  { id: 'properties', label: 'Properties' },
]

const CRUMBS = [
  { label: 'Atlas of the northern rivers', href: '#atlas' },
  { label: 'Hydrology', href: '#hydrology' },
  { label: 'Seasonal flooding of the lower Kell' },
]

const meta = {
  title: 'Layout/Toolbar',
  component: Toolbar,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The header strip of a document view: breadcrumb on the left; a panel switcher, a rule and the actions on the right. Pressing the open panel closes it. Below 720px of toolbar width, panels other than the open one move into "More". The breadcrumb keeps its last step.',
      },
    },
  },
  args: { breadcrumb: CRUMBS, panels: PANELS },
} satisfies Meta<typeof Toolbar>

export default meta
type Story = StoryObj<typeof meta>

const Actions = () => (
  <>
    <Button size="sm">
      Share <MenuChevron />
    </Button>
    <Button size="sm" variant="ghost" glyph="more" aria-label="More actions" />
  </>
)

/** The toolbar over the document column, with the side panel it opens. */
export const Default: Story = {
  render: (args) => {
    const [panel, setPanel] = useState<string | null>('reference')
    const open = PANELS.find((p) => p.id === panel)
    return (
      <div style={{ display: 'flex', height: 360 }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Toolbar {...args} openPanel={panel} onPanelChange={setPanel} actions={<Actions />} />
          <div style={{ padding: 24 }}>
            <Body>The document column.</Body>
          </div>
        </div>
        {open && (
          <SidePanel title={open.label} onClose={() => setPanel(null)}>
            <Body>{open.label} for this page.</Body>
          </SidePanel>
        )}
      </div>
    )
  },
}

/** At 540px (a 1100px window with a 320px panel and a 240px sidebar): the open panel plus "More". */
export const Narrow: Story = {
  render: (args) => {
    const [panel, setPanel] = useState<string | null>('reference')
    return (
      <div style={{ width: 540 }}>
        <Toolbar {...args} openPanel={panel} onPanelChange={setPanel} actions={<Actions />} />
      </div>
    )
  },
}

/** At 360px (a phone): the breadcrumb on its own row, the controls below. */
export const Phone: Story = {
  render: (args) => {
    const [panel, setPanel] = useState<string | null>(null)
    return (
      <div style={{ width: 360 }}>
        <Toolbar {...args} openPanel={panel} onPanelChange={setPanel} actions={<Actions />} />
      </div>
    )
  },
}
