import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Tree, TreeRow } from './Tree'

const meta = {
  title: 'Layout/Tree',
  component: Tree,
  parameters: {
    docs: {
      description: {
        component:
          'A navigation tree of pages. Rows are 32px with 13px text, indented 16px per level; chevrons and actions are 24px targets with 8px between (44px on coarse pointers). One inline constructive action plus a "More actions" menu holding Rename, Move and Delete. Actions show on hover, on focus within the row and on the selected row. Keyboard: Up/Down, Home/End, Right/Left to expand and collapse, Enter to open.',
      },
    },
  },
} satisfies Meta<typeof Tree>

export default meta
type Story = StoryObj<typeof meta>

const PAGES = [
  { id: 'rivers', name: 'Rivers', children: [
    { id: 'kell', name: 'Kell', children: [{ id: 'flooding', name: 'Seasonal flooding of the lower Kell' }] },
    { id: 'tarn', name: 'Tarn Water' },
  ] },
  { id: 'settlements', name: 'Settlements', children: [{ id: 'harrowgate', name: 'Harrowgate' }] },
  { id: 'glossary', name: 'Glossary' },
] as const

type Page = { id: string; name: string; children?: readonly Page[] }

function Rows({ pages, depth, open, toggle, selected, select }: {
  pages: readonly Page[]
  depth: number
  open: Set<string>
  toggle: (id: string, next: boolean) => void
  selected: string
  select: (id: string) => void
}) {
  return (
    <>
      {pages.map((p) => (
        <TreeRow
          key={p.id}
          label={p.name}
          depth={depth}
          glyph="file"
          {...(p.children ? { expanded: open.has(p.id), onExpandedChange: (next: boolean) => toggle(p.id, next) } : {})}
          selected={selected === p.id}
          onSelect={() => select(p.id)}
          action={{ glyph: 'plus', label: `Add page inside ${p.name}`, onClick: () => {} }}
          menu={[
            { id: 'rename', label: 'Rename', onSelect: () => {} },
            { id: 'move', label: 'Move', onSelect: () => {} },
            { type: 'separator', id: 'sep' },
            { id: 'delete', label: 'Delete', danger: true, onSelect: () => {} },
          ]}
        >
          {p.children && (
            <Rows pages={p.children} depth={depth + 1} open={open} toggle={toggle} selected={selected} select={select} />
          )}
        </TreeRow>
      ))}
    </>
  )
}

export const Default: Story = {
  args: { 'aria-label': 'Pages', children: null },
  render: (args) => {
    const [open, setOpen] = useState(new Set(['rivers', 'kell']))
    const [selected, setSelected] = useState('flooding')
    const toggle = (id: string, next: boolean) =>
      setOpen((prev) => {
        const s = new Set(prev)
        if (next) s.add(id)
        else s.delete(id)
        return s
      })
    return (
      <div style={{ width: 240 }}>
        <Tree aria-label={args['aria-label']}>
          <Rows pages={PAGES} depth={0} open={open} toggle={toggle} selected={selected} select={setSelected} />
        </Tree>
      </div>
    )
  },
}
