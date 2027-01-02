import type { Meta, StoryObj } from '@storybook/react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { FilterBar } from '../FilterBar/FilterBar'
import { Field, Input } from '../Input/Input'
import { Menu } from '../Menu/Menu'
import { PageHeader } from '../PageHeader/PageHeader'
import { Section } from '../Section/Section'
import { SidePanel } from '../SidePanel/SidePanel'
import { StatusBanner } from '../StatusBanner/StatusBanner'
import { Table } from '../Table/Table'
import { AppShell, type AppShellProps } from './AppShell'
import { usePageFrame } from './pageFrame'

const meta = {
  title: 'Layout/AppShell',
  component: AppShell,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The frame for every page of a web app: top bar, navigation, a place for a banner, the content column and the bar for unsaved changes. It owns the layout, the breakpoints and the drawer, so a page gives it content, picks a width and adds no page padding of its own. Below 900px the navigation is a drawer.',
      },
    },
  },
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj

const nothing = () => {}

/** A window of its own for the example: in an app the shell is the whole page, and the browser's window scrolls. */
const Frame = ({ children, height = 560 }: { children: ReactNode; height?: number }) => (
  <div style={{ height, overflow: 'auto', transform: 'translateZ(0)', border: '1px solid var(--achery-color-border)', '--achery-shell-height': `${height - 2}px` } as CSSProperties}>
    {children}
  </div>
)

const atlas = {
  app: { name: 'Atlas', glyph: 'compass' },
  nav: [
    {
      label: 'World',
      items: [
        { label: 'Locations', glyph: 'map', href: '/locations' },
        { label: 'People', glyph: 'person', href: '/people' },
        { label: 'Items', glyph: 'key', href: '/items', count: 12 },
        { label: 'History', glyph: 'clock', href: '/history' },
      ],
    },
    {
      label: 'Rules',
      items: [
        { label: 'Flags', glyph: 'flag', href: '/flags' },
        { label: 'Player model', glyph: 'sliders', href: '/player' },
      ],
    },
  ],
  settings: { label: 'Settings', glyph: 'gear', href: '/settings' },
  onSearch: nothing,
  searchLabel: 'Search the project',
  onHelp: nothing,
  account: { name: 'Robin Bell', email: 'robin@example.com', onSignOut: nothing },
  switcher: (
    <Menu
      title="Project"
      align="start"
      trigger={<Button>Thornhaven <Glyph name="chevron-down" size={14} aria-hidden="true" /></Button>}
      items={[{ label: 'Thornhaven', onPress: nothing }, { label: 'The Long Winter', onPress: nothing }]}
    />
  ),
} satisfies Partial<AppShellProps>

/** Links in an example go nowhere, so this marks the one that was pressed. */
const useExamplePath = (start: string) => {
  const [path, setPath] = useState(start)
  const onClick = (e: React.MouseEvent) => {
    const href = (e.target as HTMLElement).closest('a')?.getAttribute('href')
    if (!href) return
    e.preventDefault()
    if (href.startsWith('/')) setPath(href)
  }
  return [path, onClick] as const
}

const places = [
  { id: '1', name: 'Harrowgate', kind: 'Town', inside: 'Eastmarch', status: 'Stub', changed: '31 DEC 2026' },
  { id: '2', name: 'Kell crossing', kind: 'Bridge', inside: 'River Kell', status: 'Ready', changed: '28 DEC 2026' },
  { id: '3', name: 'Low Fen', kind: 'Marsh', inside: 'River Kell', status: 'Draft', changed: '19 DEC 2026' },
  { id: '4', name: 'The Salt Stair', kind: 'Ruin', inside: 'Eastmarch', status: 'Ready', changed: '02 DEC 2026' },
  { id: '5', name: 'Thornhaven', kind: 'City', inside: '—', status: 'Ready', changed: '14 NOV 2026' },
]
const tones = { Stub: 'neutral', Ready: 'saved', Draft: 'drafting' } as const
const status = (value: string) => <Badge variant="plain" tone={tones[value as keyof typeof tones]}>{value}</Badge>

/** Grouped links down the left, and a list page: the variant for most apps. */
export const WithSidebar: Story = {
  render: () => {
    const [path, onClick] = useExamplePath('/locations')
    const [query, setQuery] = useState('')
    const [kind, setKind] = useState<string>()
    const [selected, setSelected] = useState<string[]>([])
    const shown = places.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()) && (!kind || p.kind === kind))
    return (
      <div onClick={onClick}>
        <Frame>
          <AppShell {...atlas} current={path}>
            <PageHeader title="Locations" action={{ label: 'New location', onPress: nothing }} secondary={[{ label: 'Import', onPress: nothing }]} />
            <FilterBar
              search={{ value: query, onChange: setQuery, placeholder: 'Search locations' }}
              filters={[{
                key: 'kind', label: 'Kind', value: kind, onChange: (next) => setKind(next as string | undefined),
                options: ['Bridge', 'City', 'Marsh', 'Ruin', 'Town'].map((value) => ({ value, label: value })),
              }]}
              count={{ showing: shown.length, total: places.length, noun: ['location', 'locations'] }}
              selection={{
                count: selected.length, onClear: () => setSelected([]),
                actions: [{ label: 'Move…', onPress: nothing }, { label: 'Delete…', tone: 'danger', onPress: nothing }],
              }}
            />
            <Table
              data={shown}
              rowKey={(p) => p.id}
              rowHref={(p) => `/locations/${p.id}`}
              rowActions={() => [{ label: 'Rename', glyph: 'pencil', onPress: nothing }, { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing }]}
              selectedKeys={selected}
              onSelectedKeysChange={setSelected}
              defaultSortKey="name"
              defaultSortDir="asc"
              columns={[
                { key: 'name', label: 'Name', sortable: true, priority: 1 },
                { key: 'kind', label: 'Kind', sortable: true, priority: 2 },
                { key: 'inside', label: 'Inside', priority: 2 },
                { key: 'status', label: 'Status', render: (p) => status(p.status) },
                { key: 'changed', label: 'Changed', mono: true },
              ]}
            />
          </AppShell>
        </Frame>
      </div>
    )
  },
}

/** For five destinations or fewer: the links are in the top bar, and the content is centred. */
export const TopNavigation: Story = {
  render: () => {
    const [path, onClick] = useExamplePath('/reports')
    return (
      <div onClick={onClick}>
        <Frame height={420}>
          <AppShell
            variant="top"
            app={{ name: 'Hours', glyph: 'clock' }}
            nav={[{ items: [{ label: 'Reports', href: '/reports' }, { label: 'Export', href: '/export' }, { label: 'Audit', href: '/audit' }] }]}
            settings={{ label: 'Settings', href: '/settings' }}
            current={path}
            onHelp={nothing}
            account={{ name: 'Robin Bell', email: 'robin@example.com', onSignOut: nothing }}
            width="text"
          >
            <PageHeader title="Reports" subtitle="Harbour Press, December 2026" secondary={[{ label: 'Export', onPress: nothing }]} />
            <div style={{ marginTop: 20 }}>
              <Table
                data={[
                  { id: '1', week: '1 to 7 Dec', worked: '39.5 h', usual: '38 h', difference: '+1.5 h' },
                  { id: '2', week: '8 to 14 Dec', worked: '38 h', usual: '38 h', difference: '0 h' },
                  { id: '3', week: '15 to 21 Dec', worked: '43 h', usual: '38 h', difference: '+5 h' },
                ]}
                rowKey={(row) => row.id}
                columns={[
                  { key: 'week', label: 'Week', priority: 1 },
                  { key: 'worked', label: 'Worked', align: 'end', priority: 2 },
                  { key: 'usual', label: 'Usual', align: 'end' },
                  { key: 'difference', label: 'Difference', align: 'end', priority: 2 },
                ]}
              />
            </div>
          </AppShell>
        </Frame>
      </div>
    )
  },
}

/** `panel` takes a side panel. The open item stays marked in the list, and Previous and Next step through it. */
export const WithSidePanel: Story = {
  render: () => {
    const [path, onClick] = useExamplePath('/locations')
    const [open, setOpen] = useState<number | null>(2)
    const place = open === null ? undefined : places[open]
    const show = (index: number) => (places[index] ? { to: () => setOpen(index) } : undefined)
    return (
      <div onClick={onClick}>
        <Frame>
          <AppShell
            {...atlas}
            current={path}
            panel={place && open !== null && (
              <SidePanel
                title={place.name}
                onClose={() => setOpen(null)}
                {...(show(open - 1) && { onPrevious: show(open - 1)!.to })}
                {...(show(open + 1) && { onNext: show(open + 1)!.to })}
                footer={<><Button variant="primary">Open</Button><Button variant="outline">Edit</Button></>}
              >
                <dl style={{ margin: 0, display: 'grid', gap: 12 }}>
                  {[['Kind', `${place.kind}, in ${place.inside}`], ['Status', place.status], ['Changed', place.changed]].map(([label, value]) => (
                    <div key={label}>
                      <dt style={{ fontWeight: 600, color: 'var(--achery-color-fg2)' }}>{label}</dt>
                      <dd style={{ margin: '2px 0 0', fontSize: 14 }}>{value}</dd>
                    </div>
                  ))}
                </dl>
              </SidePanel>
            )}
          >
            <PageHeader title="Locations" action={{ label: 'New location', onPress: nothing }} />
            <div style={{ marginTop: 20 }}>
              <Table
                data={places}
                rowKey={(p) => p.id}
                selectedKeys={place ? [place.id] : []}
                onRowClick={(key) => setOpen(places.findIndex((p) => p.id === key))}
                columns={[
                  { key: 'name', label: 'Name', priority: 1 },
                  { key: 'kind', label: 'Kind', priority: 2 },
                  { key: 'status', label: 'Status', render: (p) => status(p.status) },
                ]}
              />
            </div>
          </AppShell>
        </Frame>
      </div>
    )
  },
}

/** `pinned` is the bar for unsaved changes, across the content and not the sidebar. Type in a field to see it. */
export const UnsavedChanges: Story = {
  render: () => {
    const [path, onClick] = useExamplePath('/locations')
    const saved = { name: 'Harrowgate', also: 'Old Harrow' }
    const [draft, setDraft] = useState({ ...saved, name: 'Harrowgate Cross' })
    const changes = Number(draft.name !== saved.name) + Number(draft.also !== saved.also)
    const reset = () => setDraft(saved)
    return (
      <div onClick={onClick}>
        <Frame height={480}>
          <AppShell
            {...atlas}
            current={path}
            width="text"
            pinned={changes > 0 ? { changes, onDiscard: reset, onSave: () => new Promise((done) => setTimeout(() => { reset(); done() }, 1200)) } : undefined}
          >
            <PageHeader
              title="Harrowgate"
              back={{ label: 'Locations', href: '/locations' }}
              subtitle="Town in Eastmarch"
              secondary={[{ label: 'Open map', onPress: nothing }]}
              more={[{ label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: nothing }]}
            />
            <Section title="Details">
              <div style={{ display: 'grid', gap: 14, marginTop: 8 }}>
                <Field label="Name"><Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
                <Field label="Also known as" hint="Found by search too."><Input value={draft.also} onChange={(e) => setDraft({ ...draft, also: e.target.value })} /></Field>
              </div>
            </Section>
          </AppShell>
        </Frame>
      </div>
    )
  },
}

const LocationPage = () => {
  const [saved, setSaved] = useState('Harrowgate')
  const [name, setName] = useState('Harrowgate Cross')
  usePageFrame({
    width: 'text',
    pinned: name === saved ? undefined : {
      changes: 1,
      onDiscard: () => setName(saved),
      onSave: async () => { await new Promise((done) => setTimeout(done, 1200)); setSaved(name) },
    },
  })
  return (
    <>
      <PageHeader title={saved} back={{ label: 'Locations', href: '/locations' }} />
      <Section title="Details">
        <div style={{ marginTop: 8 }}><Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field></div>
      </Section>
    </>
  )
}

/** With a router the shell is in a layout. The page inside it sets its own width and bar, with `usePageFrame`. */
export const FromInsideAPage: Story = {
  render: () => {
    const [path, onClick] = useExamplePath('/locations/1')
    return (
      <div onClick={onClick}>
        <Frame height={420}>
          <AppShell {...atlas} current={path}>
            {path === '/locations/1' ? <LocationPage key={path} /> : <PageHeader title="Another page" secondary={[{ label: 'Import', onPress: nothing }]} />}
          </AppShell>
        </Frame>
      </div>
    )
  },
}

/** `banner` takes one `StatusBanner`, under the top bar on every page while the condition lasts. */
export const WithBanner: Story = {
  render: () => {
    const [path, onClick] = useExamplePath('/people')
    return (
      <div onClick={onClick}>
        <Frame height={360}>
          <AppShell
            {...atlas}
            current={path}
            banner={<StatusBanner level="caution" message="Couldn’t sync. 3 changes are saved in this browser." action={{ label: 'Retry', onPress: nothing }} />}
          >
            <PageHeader title="People" action={{ label: 'New person', onPress: nothing }} />
          </AppShell>
        </Frame>
      </div>
    )
  },
}
