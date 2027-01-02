// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import {
  AccentPicker, AcheryProvider, AppShell, BarChart, ConfirmDialogProvider, ConsentPrompt, DeleteAccount, EmptyState, ErrorState, FilterBar, KpiTile, ListRow, Menu, Modal,
  PageHeader, RowList, SaveBar, Section, SidePanel, SignInPage, StatusBanner, Table, ThemeChoice, ToastProvider, useLeaveGuard, usePageFrame, useToast, useUndoToast, type AppShellProps, type AnyFilter, type ColumnDef, type Filter, type LeaveGuard, type PageFrame,
} from 'achery-ui'
import {
  createBrowserHistory, createMemoryHistory, createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider, useBlocker,
} from '@tanstack/react-router'
import { useState, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** jsdom has no `matchMedia`, so this answers the min- and max-width queries for a window this wide. */
const windowIs = (width: number) => {
  vi.stubGlobal('matchMedia', (query: string) => {
    const [min, max] = ['min', 'max'].map((end) => new RegExp(`${end}-width:\\s*([\\d.]+)em`).exec(query)?.[1])
    const ems = width / 16
    const matches = (min !== undefined || max !== undefined) && ems >= Number(min ?? 0) && ems <= Number(max ?? Infinity)
    return { matches, media: query, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }
  })
}
const WIDE = 1280
const MEDIUM = 750
const PHONE = 390

beforeEach(() => {
  windowIs(WIDE)
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  Element.prototype.scrollIntoView ??= () => {}
  Element.prototype.hasPointerCapture ??= () => false
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const openMenu = (name: string | RegExp) => fireEvent.keyDown(button(name), { key: 'Enter' })

const shell = {
  app: { name: 'Atlas', glyph: 'compass' },
  nav: [{ label: 'World', items: [{ label: 'Locations', href: '/locations' }, { label: 'People', href: '/people' }] }],
  settings: { label: 'Settings', href: '/settings' },
  current: '/locations/42',
  account: { name: 'Robin Bell', email: 'robin@example.com', onSignOut: () => {} },
} satisfies Partial<AppShellProps>

describe('AppShell', () => {
  it('marks the page that is open, or the one it sits inside', () => {
    render(<AppShell {...shell}>Body</AppShell>)
    expect(screen.getByRole('link', { name: 'Locations' }).getAttribute('aria-current')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'People' }).getAttribute('aria-current')).toBeNull()
    expect(screen.getByRole('main').textContent).toContain('Body')
  })

  it('starts with a link to the content', () => {
    const { container } = render(<AppShell {...shell}>Body</AppShell>)
    const first = container.querySelector('a, button')
    expect(first?.textContent).toMatch(/skip to content/i)
    expect(first?.getAttribute('href')).toBe(`#${screen.getByRole('main').id}`)
  })

  it('opens the navigation as a drawer below 900px, and Escape closes it', () => {
    windowIs(MEDIUM)
    render(<AppShell {...shell}>Body</AppShell>)
    const menu = button('Open navigation menu')
    menu.focus()
    fireEvent.click(menu)
    const link = screen.getByRole('link', { name: 'Locations' })
    expect(link.closest('[inert]')).toBeNull()
    expect(document.activeElement).toBe(link)
    fireEvent.keyDown(link, { key: 'Escape' })
    expect(link.closest('[inert]')).not.toBeNull()
    expect(document.activeElement).toBe(menu)
  })

  it('closes the drawer when a link is chosen', () => {
    windowIs(MEDIUM)
    render(<AppShell {...shell}>Body</AppShell>)
    fireEvent.click(button('Open navigation menu'))
    const link = screen.getByRole('link', { name: 'People' })
    link.addEventListener('click', (e) => e.preventDefault())
    fireEvent.click(link)
    expect(link.closest('[inert]')).not.toBeNull()
  })

  it('gives its router link to what is inside it', () => {
    const RouterLink = ({ href, children, ...rest }: { href: string; children?: ReactNode }) => <a {...rest} href={href} data-router="">{children}</a>
    render(
      <AppShell {...shell} renderLink={RouterLink}>
        <PageHeader title="Harrowgate" back={{ label: 'Back there', href: '/locations' }} />
        <ListRow title="Kell crossing" href="/locations/2" />
      </AppShell>,
    )
    for (const name of ['People', 'Back there', 'Kell crossing']) {
      expect(screen.getByRole('link', { name: new RegExp(name) }).hasAttribute('data-router'), name).toBe(true)
    }
  })

  it('opens search with Ctrl K', () => {
    const onSearch = vi.fn()
    render(<AppShell {...shell} onSearch={onSearch}>Body</AppShell>)
    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    expect(onSearch).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(document.body, { key: 'k', metaKey: true })
    expect(onSearch).toHaveBeenCalledTimes(1)
  })

  it('opens search with ⌘K on a Mac, and leaves Ctrl K to its text fields', () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
    const onSearch = vi.fn()
    render(<AppShell {...shell} onSearch={onSearch}>Body</AppShell>)
    // `fireEvent` answers false when the key was taken over
    expect(fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })).toBe(true)
    expect(onSearch).not.toHaveBeenCalled()
    fireEvent.keyDown(document.body, { key: 'k', metaKey: true })
    expect(onSearch).toHaveBeenCalledTimes(1)
    platform.mockRestore()
  })
})

describe('Menu', () => {
  const items = (onPress: () => void) => [
    { label: 'Rename', onPress },
    { label: 'Move…', disabled: 'Nowhere to move it', onPress },
    { label: 'Delete…', tone: 'danger' as const, onPress },
  ]

  it('does not run an item that is off, and says why', () => {
    const onPress = vi.fn()
    render(<Menu trigger={<button>More</button>} items={items(onPress)} />)
    openMenu('More')
    const move = screen.getByRole('menuitem', { name: /Move/ })
    expect(move.textContent).toContain('Nowhere to move it')
    fireEvent.click(move)
    expect(onPress).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Rename' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('still takes the older items', () => {
    const onSelect = vi.fn()
    render(<Menu trigger={<button>More</button>} items={[{ id: 'a', label: 'Edit', onSelect }, { type: 'separator', id: 's' }, { id: 'b', label: 'Delete', danger: true, onSelect }]} />)
    openMenu('More')
    fireEvent.click(screen.getByRole('menuitem', { name: 'Edit' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('is a sheet below 600px, and runs the action once that has closed', async () => {
    windowIs(PHONE)
    const onPress = vi.fn(() => expect(screen.queryByRole('dialog')).toBeNull())
    render(<Menu title="Kell crossing" trigger={<button>More</button>} items={items(onPress)} />)
    fireEvent.click(button('More'))
    expect(screen.getByRole('dialog', { name: 'Kell crossing' })).toBeTruthy()
    fireEvent.click(button('Rename'))
    await waitFor(() => expect(onPress).toHaveBeenCalledTimes(1))
  })
})

interface Place { [key: string]: unknown; id: string; name: string; kind: string }
const places: Place[] = [{ id: '1', name: 'Harrowgate', kind: 'Town' }, { id: '2', name: 'Low Fen', kind: 'Marsh' }]
const columns: ColumnDef<Place>[] = [{ key: 'name', label: 'Name', sortable: true, priority: 1 }, { key: 'kind', label: 'Kind', priority: 2 }]

describe('Table', () => {
  const linked = { columns, rowKey: (p: Place) => p.id, rowHref: (p: Place) => `#/places/${p.id}` }

  it('links the first cell, and pressing the row follows that link', () => {
    render(<Table {...linked} data={places} />)
    const link = screen.getByRole('link', { name: 'Low Fen' })
    expect(link.getAttribute('href')).toBe('#/places/2')
    const followed = vi.fn((e: Event) => e.preventDefault())
    link.addEventListener('click', followed)
    fireEvent.click(screen.getByText('Marsh'))
    expect(followed).toHaveBeenCalledTimes(1)
  })

  it('does not follow the link from a checkbox or the menu', () => {
    const onKeys = vi.fn()
    render(<Table {...linked} data={places} selectedKeys={[]} onSelectedKeysChange={onKeys} rowActions={() => [{ label: 'Rename', onPress: () => {} }]} />)
    const followed = vi.fn((e: Event) => e.preventDefault())
    screen.getByRole('link', { name: 'Low Fen' }).addEventListener('click', followed)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Low Fen' }))
    fireEvent.click(button('More actions for Low Fen'))
    expect(onKeys).toHaveBeenCalledWith(['2'])
    expect(followed).not.toHaveBeenCalled()
  })

  it('selects all that are showing, and keeps what is selected elsewhere', () => {
    const onKeys = vi.fn()
    const { rerender } = render(<Table {...linked} data={places} selectedKeys={['9', '1']} onSelectedKeysChange={onKeys} />)
    const all = () => screen.getByRole('checkbox', { name: 'Select all' })
    expect(all().getAttribute('aria-checked')).toBe('mixed')
    fireEvent.click(all())
    expect(onKeys).toHaveBeenLastCalledWith(['9', '1', '2'])
    rerender(<Table {...linked} data={places} selectedKeys={['9', '1', '2']} onSelectedKeysChange={onKeys} />)
    fireEvent.click(all())
    expect(onKeys).toHaveBeenLastCalledWith(['9'])
  })

  it('sorts from a button, and never unsorts a table that starts sorted', () => {
    const order = () => screen.getByRole('columnheader', { name: /Name/ }).getAttribute('aria-sort')
    const { unmount } = render(<Table {...linked} data={places} defaultSortKey="name" defaultSortDir="asc" />)
    expect(order()).toBe('ascending')
    fireEvent.click(button('Name'))
    expect(order()).toBe('descending')
    fireEvent.click(button('Name'))
    expect(order()).toBe('ascending')
    unmount()
    render(<Table {...linked} data={places} />)
    for (let i = 0; i < 3; i++) fireEvent.click(button('Name'))
    expect(order() ?? 'none').toBe('none')
  })

  it('shows the error in place of the rows, never "No data."', () => {
    render(<Table {...linked} data={undefined} error={<ErrorState kind="failed" title="Couldn’t load" hint="Nothing was changed." onRetry={async () => {}} />} />)
    expect(screen.getByText('Couldn’t load')).toBeTruthy()
    expect(screen.queryByText('No data.')).toBeNull()
  })

  it('becomes rows below 600px when columns have priorities, and stays a table when none do', () => {
    windowIs(PHONE)
    const { unmount } = render(<Table {...linked} data={places} />)
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.getByRole('link', { name: 'Low Fen' }).getAttribute('href')).toBe('#/places/2')
    expect(screen.getByText('Marsh')).toBeTruthy()
    unmount()
    render(<Table data={places} rowKey={(p) => p.id} columns={[{ key: 'name', label: 'Name' }]} />)
    expect(screen.getByRole('table')).toBeTruthy()
  })
})

describe('FilterBar', () => {
  const Example = ({ onSearch, multiple = false }: { onSearch?: (q: string) => void; multiple?: boolean }) => {
    const [q, setQ] = useState('')
    const [kind, setKind] = useState<Filter['value']>()
    return (
      <FilterBar
        search={{ value: q, onChange: (next) => { setQ(next); onSearch?.(next) }, placeholder: 'Search locations' }}
        filters={[{ key: 'kind', label: 'Kind', value: kind, multiple, onChange: setKind, options: [{ value: 'town', label: 'Town' }, { value: 'ruin', label: 'Ruin' }] }]}
        count={{ showing: q || kind ? 1 : 5, total: 5, noun: ['location', 'locations'] }}
      />
    )
  }

  it('searches 200ms after the last key', () => {
    vi.useFakeTimers()
    const onSearch = vi.fn()
    render(<Example onSearch={onSearch} />)
    const field = screen.getByRole('searchbox', { name: 'Search locations' })
    fireEvent.change(field, { target: { value: 'k' } })
    act(() => { vi.advanceTimersByTime(150) })
    fireEvent.change(field, { target: { value: 'ke' } })
    act(() => { vi.advanceTimersByTime(150) })
    expect(onSearch).not.toHaveBeenCalled()
    act(() => { vi.advanceTimersByTime(60) })
    expect(onSearch.mock.calls).toEqual([['ke']])
  })

  it('says each filter and its value, counts, and clears', () => {
    render(<Example />)
    expect(screen.getByRole('status').textContent).toBe('5 locations')
    openMenu('Kind: any')
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Town' }))
    expect(button('Kind: Town')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('1 of 5 locations')
    fireEvent.click(button('Clear filters'))
    expect(button('Kind: any')).toBeTruthy()
    expect(document.activeElement?.textContent).toContain('5 locations')
  })

  it('takes several from one filter, staying open', () => {
    render(<Example multiple />)
    openMenu('Kind: any')
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Town' }))
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Ruin' }))
    expect(screen.getByText('Town +1')).toBeTruthy()
  })

  it('is a sheet of choices below 600px', () => {
    windowIs(PHONE)
    render(<Example />)
    fireEvent.click(button('Filter'))
    const sheet = within(screen.getByRole('dialog', { name: 'Filter' }))
    expect(sheet.getByRole('button', { name: 'Any' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(sheet.getByRole('button', { name: 'Ruin' }))
    expect(sheet.getByRole('button', { name: 'Ruin' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(sheet.getByRole('button', { name: 'Show 1 location' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(button('Filter, 1 on')).toBeTruthy()
  })
})

describe('FilterBar, typed filters', () => {
  const Example = ({ onAmount, onDate, onText, extra = [] }: {
    onAmount?: (v: unknown) => void; onDate?: (v: unknown) => void; onText?: (v: unknown) => void; extra?: AnyFilter[]
  }) => {
    const [text, setText] = useState<string>()
    const [amount, setAmount] = useState<{ from?: number; to?: number }>()
    const [date, setDate] = useState<{ from?: string; to?: string }>()
    return (
      <FilterBar
        filters={[
          ...extra,
          { type: 'text', key: 'to', label: 'Paid to', value: text, onChange: (v) => { setText(v); onText?.(v) } },
          { type: 'number', key: 'amount', label: 'Amount', value: amount, format: (n) => `$${n}`, onChange: (v) => { setAmount(v); onAmount?.(v) } },
          { type: 'date', key: 'on', label: 'Date', value: date, format: (d) => d, onChange: (v) => { setDate(v); onDate?.(v) } },
        ]}
        count={{ showing: 1, total: 5, noun: ['payment', 'payments'] }}
      />
    )
  }
  const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
  const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })

  it('takes a range of numbers 200ms after the last key, with either end left out', () => {
    vi.useFakeTimers()
    const onAmount = vi.fn()
    render(<Example onAmount={onAmount} />)
    fireEvent.click(button('Amount: any'))
    type('At least', '5')
    wait(150)
    type('At least', '50')
    wait(150)
    expect(onAmount).not.toHaveBeenCalled()
    wait(60)
    expect(onAmount.mock.calls).toEqual([[{ from: 50 }]])
    expect(screen.getByText('at least $50')).toBeTruthy()
    type('At most', '99.50')
    wait(210)
    expect(onAmount).toHaveBeenLastCalledWith({ from: 50, to: 99.5 })
    // What was typed stays as it was typed
    expect((screen.getByLabelText('At most') as HTMLInputElement).value).toBe('99.50')
    expect(screen.getByText('$50 to $99.5')).toBeTruthy()
  })

  it('keeps zero, and says when a range is the wrong way round', () => {
    vi.useFakeTimers()
    const onAmount = vi.fn()
    render(<Example onAmount={onAmount} />)
    fireEvent.click(button('Amount: any'))
    type('At most', '0')
    wait(210)
    expect(onAmount).toHaveBeenLastCalledWith({ to: 0 })
    type('At least', '10')
    expect(screen.getByText('Less than “At least”')).toBeTruthy()
  })

  it('sends what is waiting when it closes', () => {
    const onText = vi.fn()
    render(<Example onText={onText} />)
    fireEvent.click(button('Paid to: any'))
    type('Contains', 'bak')
    fireEvent.keyDown(screen.getByLabelText('Contains'), { key: 'Enter' })
    expect(onText.mock.calls).toEqual([['bak']])
    expect(screen.queryByLabelText('Contains')).toBeNull()
    expect(button('Paid to: “bak”')).toBeTruthy()
  })

  it('waits for the whole year of a date', () => {
    vi.useFakeTimers()
    const onDate = vi.fn()
    render(<Example onDate={onDate} />)
    fireEvent.click(button('Date: any'))
    type('From', '0202-12-01')
    wait(210)
    expect(onDate).not.toHaveBeenCalled()
    type('From', '2026-12-01')
    wait(210)
    expect(onDate.mock.calls).toEqual([[{ from: '2026-12-01' }]])
  })

  it('clears by itself, and with "Clear filters"', () => {
    vi.useFakeTimers()
    const onAmount = vi.fn()
    render(<Example onAmount={onAmount} />)
    fireEvent.click(button('Amount: any'))
    type('At least', '50')
    wait(210)
    fireEvent.click(button('Clear'))
    expect(onAmount).toHaveBeenLastCalledWith(undefined)
    wait(210)
    expect(onAmount).toHaveBeenCalledTimes(2)
    expect((screen.getByLabelText('At least') as HTMLInputElement).value).toBe('')
    type('At least', '20')
    fireEvent.keyDown(screen.getByLabelText('At least'), { key: 'Enter' })
    fireEvent.click(button('Clear filters'))
    expect(onAmount).toHaveBeenLastCalledWith(undefined)
  })

  it('lays them out in "More filters" past the fourth', () => {
    const extra = ['One', 'Two', 'Three', 'Four'].map((label) => ({ key: label, label, onChange: () => {}, options: [{ value: 'a', label: 'A' }] }))
    render(<Example extra={extra} />)
    fireEvent.click(button('More filters'))
    const amount = within(screen.getByRole('group', { name: 'Amount' }))
    fireEvent.change(amount.getByLabelText('At least'), { target: { value: '50' } })
    fireEvent.keyDown(amount.getByLabelText('At least'), { key: 'Enter' })
    expect(button('More filters 1')).toBeTruthy()
  })

  it('has its fields in the sheet below 600px, and closing that sends them', () => {
    windowIs(PHONE)
    const onAmount = vi.fn()
    render(<Example onAmount={onAmount} />)
    fireEvent.click(button('Filter'))
    type('At least', '50')
    fireEvent.click(button('Show 1 payment'))
    expect(onAmount.mock.calls).toEqual([[{ from: 50 }]])
    expect(button('Filter, 1 on')).toBeTruthy()
  })
})

describe('SaveBar', () => {
  it('saves with Ctrl S, once at a time', async () => {
    let done = () => {}
    const onSave = vi.fn(() => new Promise<void>((resolve) => { done = resolve }))
    render(<SaveBar onSave={onSave} onDiscard={() => {}} />)
    fireEvent.keyDown(document.body, { key: 's', ctrlKey: true })
    fireEvent.keyDown(document.body, { key: 's', ctrlKey: true })
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(button('Saving…')).toBeTruthy()
    await act(async () => done())
  })

  it('says so when it fails, and offers to try again', async () => {
    render(<SaveBar onSave={() => Promise.reject(new Error('503'))} onDiscard={() => {}} />)
    await act(async () => { fireEvent.click(button('Save changes')) })
    expect(screen.getByRole('alert').textContent).toContain('Couldn’t save')
    expect(button('Try again')).toBeTruthy()
  })

  it('asks before discarding more than one change', () => {
    const onDiscard = vi.fn()
    const { rerender } = render(<SaveBar onSave={async () => {}} onDiscard={onDiscard} changes={1} />)
    fireEvent.click(button('Discard'))
    expect(onDiscard).toHaveBeenCalledTimes(1)
    rerender(<SaveBar onSave={async () => {}} onDiscard={onDiscard} changes={3} />)
    fireEvent.click(button('Discard'))
    expect(onDiscard).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('alertdialog', { name: /Discard/ })).toBeTruthy()
  })
})

describe('SaveBar on a page for something new', () => {
  const bar = (changes: number) => <SaveBar label="Create list" changes={changes} onSave={async () => {}} onDiscard={() => {}} />

  it('says nothing is unsaved until something is typed', () => {
    const { rerender } = render(bar(0))
    expect(screen.queryByText('Unsaved changes')).toBeNull()
    expect(screen.queryByRole('region', { name: 'Unsaved changes' })).toBeNull()
    rerender(bar(1))
    expect(screen.getByRole('status').textContent).toBe('Unsaved changes')
    expect(screen.getByRole('region', { name: 'Unsaved changes' })).toBeTruthy()
  })
})

describe('ListRow', () => {
  it('is announced in a RowList, however deep it is', () => {
    const Own = ({ title }: { title: string }) => <div><div><ListRow title={title} /></div></div>
    render(<Section title="Items"><RowList><Own title="Socks" /><Own title="Pan" /></RowList></Section>)
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(2)
  })

  it('keeps its menu before a stacked control on a phone, where that goes underneath', () => {
    const names = () => screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent)
    const row = <ListRow stacked title="Pan" control={<button type="button">Claim</button>} more={[{ label: 'Rename', onPress: () => {} }]} />
    render(row)
    expect(names()).toEqual(['Claim', 'More actions for Pan'])
    cleanup()
    windowIs(PHONE)
    render(row)
    expect(names()).toEqual(['More actions for Pan', 'Claim'])
  })

  it('is announced in a list when a Section holds nothing else', () => {
    render(<Section title="People"><ListRow title="Mia" />{['Ana', 'Ben'].map((name) => <ListRow key={name} title={name} />)}</Section>)
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(3)
  })

  it('is not a list item on its own, or beside something else', () => {
    render(<><ListRow title="Mia" /><Section title="People"><ListRow title="Ana" /><p>And more</p></Section></>)
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.queryByRole('listitem')).toBeNull()
  })

  it('is announced in a list when a table becomes rows', () => {
    windowIs(PHONE)
    render(<Table columns={[{ key: 'name', label: 'Name', priority: 1 }]} data={[{ name: 'Ana' }, { name: 'Ben' }]} rowKey={(row) => row.name} />)
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(2)
  })
})

describe('the rest', () => {
  it('Toast: two at the same moment close one at a time', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1)
    const Both = () => {
      const { toast } = useToast()
      return <button type="button" onClick={() => { toast({ title: 'First', duration: 0 }); toast({ title: 'Second', duration: 0 }) }}>Show</button>
    }
    render(<ToastProvider><Both /></ToastProvider>)
    fireEvent.click(button('Show'))
    fireEvent.click(screen.getAllByRole('button', { name: 'Dismiss' })[0]!)
    expect(screen.queryByText('First')).toBeNull()
    expect(screen.getByText('Second')).toBeTruthy()
    vi.mocked(Date.now).mockRestore()
  })

  it('BarChart: its table for screen readers is inside what hides it, and still describes it', () => {
    render(<BarChart label="Words" series={['Words']} data={[{ label: 'Mon', values: [3] }]} />)
    const table = screen.getByRole('table', { name: 'Words' })
    expect(table.parentElement!.tagName).toBe('DIV')
    expect(screen.getByRole('figure', { name: 'Words' }).getAttribute('aria-describedby')).toBe(table.id)
  })

  it('Modal: one that needs an answer has no close button', () => {
    render(<Modal open onOpenChange={() => {}} title="Share?" dismissible={false}>Body</Modal>)
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
  })

  it('SidePanel: steps through the list it was opened from', () => {
    const onNext = vi.fn()
    render(<SidePanel title="Low Fen" onClose={() => {}} onNext={onNext}>Body</SidePanel>)
    fireEvent.click(button(/Next/))
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('ConsentPrompt: answers once, and Escape means Don’t share', () => {
    const onChoose = vi.fn()
    render(<ConsentPrompt appName="Linkage" covers="the pages you open" neverSent="Your lists are never sent." onChoose={onChoose} />)
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
    expect(button('Share').className).toBe(button('Don’t share').className)
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    expect(onChoose.mock.calls).toEqual([[false]])
  })

  it('ThemeChoice: is a radio group that moves with the arrows', () => {
    const onChange = vi.fn()
    render(<ThemeChoice value="system" onChange={onChange} />)
    const chosen = within(screen.getByRole('radiogroup', { name: 'Theme' })).getByRole('radio', { name: 'System' })
    expect(chosen.getAttribute('aria-checked')).toBe('true')
    fireEvent.keyDown(chosen, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('dark')
  })

  it('AccentPicker: offers eleven, and stays open to compare', () => {
    const onChange = vi.fn()
    render(<AccentPicker value="olive" onChange={onChange} />)
    fireEvent.click(button('Accent: Moss'))
    expect(screen.getAllByRole('radio')).toHaveLength(11)
    expect(screen.getByRole('radio', { name: 'Moss' }).getAttribute('aria-checked')).toBe('true')
    fireEvent.click(screen.getByRole('radio', { name: 'Plum' }))
    expect(onChange).toHaveBeenCalledWith('plum')
    expect(screen.getAllByRole('radio')).toHaveLength(11)
  })

  it('ErrorState: retries when the connection comes back', async () => {
    const onRetry = vi.fn(async () => {})
    render(<ErrorState kind="failed" title="Couldn’t load" hint="You’re offline." onRetry={onRetry} />)
    await act(async () => { window.dispatchEvent(new Event('online')) })
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})

describe('SignInPage', () => {
  const page = (props: Partial<Parameters<typeof SignInPage>[0]>) => render(
    <AcheryProvider><SignInPage glyph="compass" name="Atlas" pitch="A gazetteer." onSignIn={async () => 'done'} {...props} /></AcheryProvider>,
  )

  it('waits, and Cancel forgets the attempt', async () => {
    let fail = () => {}
    const onCancel = vi.fn()
    page({ onSignIn: () => new Promise((_, reject) => { fail = () => reject(new Error('late')) }), onCancel })
    fireEvent.click(button('Sign in'))
    expect(button('Waiting for sign-in…').getAttribute('aria-busy')).toBe('true')
    fireEvent.click(button('Cancel'))
    expect(onCancel).toHaveBeenCalledTimes(1)
    await act(async () => fail())
    expect(screen.queryByRole('alert')).toBeNull()
    expect(button('Sign in')).toBeTruthy()
  })

  it('says what happened when it fails, and nothing when they closed it', async () => {
    const onSignIn = vi.fn().mockResolvedValueOnce('cancelled').mockRejectedValueOnce(new Error('503'))
    page({ onSignIn, failedMessage: (e) => `Couldn’t sign in: ${(e as Error).message}` })
    await act(async () => { fireEvent.click(button('Sign in')) })
    expect(screen.queryByRole('alert')).toBeNull()
    await act(async () => { fireEvent.click(button('Sign in')) })
    expect(screen.getByRole('alert').textContent).toContain('503')
    expect(button('Try again')).toBeTruthy()
  })
})

describe('StatusBanner', () => {
  // What has been read out is remembered between renders, so each test has a message of its own
  it('is read out once, and not again on the next page', () => {
    vi.useFakeTimers()
    const banner = (n: number) => <StatusBanner level="caution" message={`Couldn’t sync. ${n} changes are saved.`} />
    const first = render(banner(3))
    expect(screen.getByRole('status').textContent).toBe('Couldn’t sync. 3 changes are saved.')
    first.rerender(banner(4))
    expect(screen.getByRole('status').textContent).toBe('Couldn’t sync. 3 changes are saved.')
    act(() => vi.advanceTimersByTime(6000))
    expect(screen.getByRole('status').textContent).toBe('')
    first.unmount()
    const second = render(banner(4))
    expect(screen.getByRole('status').textContent).toBe('')
    second.unmount()
    act(() => vi.advanceTimersByTime(2000))
    render(banner(5))
    expect(screen.getByRole('status').textContent).toBe('Couldn’t sync. 5 changes are saved.')
  })

  it('interrupts when the app has to stop', () => {
    render(<StatusBanner level="stop" message="Reload to keep syncing." action={{ label: 'Reload', onPress: () => {} }} />)
    expect(screen.getByRole('alert').textContent).toBe('Reload to keep syncing.')
  })

  it('has a link and Close together, and a stop can’t be closed', () => {
    const onDismiss = vi.fn()
    const notice = { message: 'Down on Sunday.', link: { href: 'https://example.com/status' }, onDismiss }
    const { rerender } = render(<StatusBanner level="stop" {...notice} />)
    const link = screen.getByRole('link', { name: 'More (opens in a new tab)' })
    expect(link.getAttribute('href')).toBe('https://example.com/status')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(screen.queryByRole('button')).toBeNull()
    rerender(<StatusBanner level="caution" {...notice} />)
    expect(screen.getByRole('link')).toBeTruthy()
    fireEvent.click(button('Dismiss'))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('opens its details, with the action in there too', async () => {
    const onPress = vi.fn()
    render(
      <StatusBanner
        level="caution"
        message="Couldn’t sync just now."
        action={{ label: 'Retry', onPress }}
        details={{ title: 'Couldn’t sync', body: 'The server isn’t answering.', facts: [{ label: 'Last synced', value: '9:14 am' }], technical: '503' }}
      />,
    )
    expect(screen.queryByText('503')).toBeNull()
    fireEvent.click(button('Couldn’t sync just now.'))
    const dialog = within(await screen.findByRole('dialog', { name: 'Couldn’t sync' }))
    expect(dialog.getByText('9:14 am')).toBeTruthy()
    expect(dialog.getByText('503')).toBeTruthy()
    fireEvent.click(dialog.getByRole('button', { name: 'Retry' }))
    expect(onPress).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})

describe('usePageFrame', () => {
  const Page = ({ children, ...frame }: PageFrame & { children?: ReactNode }) => {
    usePageFrame(frame)
    return <>{children}</>
  }
  const widthOf = () => screen.getByRole('main').firstElementChild!.className

  it('sets the shell from inside it, and goes with the page', () => {
    const onSave = vi.fn(async () => {})
    const { rerender } = render(<AppShell {...shell}><Page width="text" panel={<p>Details</p>} pinned={{ onSave, onDiscard: () => {} }} /></AppShell>)
    expect(widthOf()).toMatch(/text/)
    expect(screen.getByText('Details')).toBeTruthy()
    fireEvent.click(button('Save changes'))
    expect(onSave).toHaveBeenCalledTimes(1)
    rerender(<AppShell {...shell}>Another page</AppShell>)
    expect(widthOf()).toMatch(/page/)
    expect(screen.queryByText('Details')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Save changes' })).toBeNull()
  })

  it('lets the innermost win, and keeps what the others said', () => {
    const { rerender } = render(<AppShell {...shell} width="full"><Page width="wide" flush><Page width="text" /></Page></AppShell>)
    expect(widthOf()).toMatch(/text/)
    expect(screen.getByRole('main').className).toMatch(/mainFlush/)
    rerender(<AppShell {...shell} width="full"><Page width="wide" flush /></AppShell>)
    expect(widthOf()).toMatch(/wide/)
    rerender(<AppShell {...shell} width="full">Nothing asked</AppShell>)
    expect(widthOf()).toMatch(/full/)
  })

  it('saves the newest draft, and renders the page once for each change', () => {
    const saved: string[] = []
    let renders = 0
    const Form = () => {
      const [draft, setDraft] = useState('a')
      renders++
      usePageFrame({ pinned: { onSave: async () => { saved.push(draft) }, onDiscard: () => {} } })
      return <input aria-label="Name" value={draft} onChange={(e) => setDraft(e.target.value)} />
    }
    render(<AppShell {...shell}><Form /></AppShell>)
    expect(renders).toBe(1)
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'ab' } })
    expect(renders).toBe(2)
    fireEvent.click(button('Save changes'))
    expect(saved).toEqual(['ab'])
  })
})

describe('useLeaveGuard', () => {
  let guard: LeaveGuard
  const Form = ({ changed = true, onSave = async () => {}, onStay }: { changed?: boolean | (() => boolean); onSave?: () => Promise<unknown>; onStay?: () => void }) => {
    guard = useLeaveGuard({ changed, message: 'You changed the name.', onSave, ...(onStay && { onStay }) })
    return null
  }
  const open = (form: ReactNode) => render(<ConfirmDialogProvider>{form}</ConfirmDialogProvider>)
  /** What a router does: asks, and goes if it may. */
  const tryToLeave = () => {
    const answer = vi.fn()
    act(() => { void guard.mayLeave().then(answer) })
    return answer
  }
  const closingTheTab = () => !window.dispatchEvent(new Event('beforeunload', { cancelable: true }))

  it('lets them go when nothing has changed', async () => {
    open(<Form changed={false} />)
    const answer = tryToLeave()
    await waitFor(() => expect(answer).toHaveBeenCalledWith(true))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(closingTheTab()).toBe(false)
  })

  it('offers Save, Discard changes and Keep editing, and warns when the tab closes', async () => {
    const onStay = vi.fn()
    open(<Form onStay={onStay} />)
    expect(closingTheTab()).toBe(true)
    const answer = tryToLeave()
    const dialog = within(screen.getByRole('alertdialog', { name: 'Save your changes?' }))
    expect(dialog.getAllByRole('button').map((b) => b.textContent)).toEqual(['Save', 'Discard changes', 'Keep editing'])
    fireEvent.click(dialog.getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(answer).toHaveBeenCalledWith(false))
    expect(onStay).toHaveBeenCalledTimes(1)
  })

  it('goes after saving, or without', async () => {
    const onSave = vi.fn(async () => {})
    open(<Form onSave={onSave} />)
    const discarded = tryToLeave()
    fireEvent.click(button('Discard changes'))
    await waitFor(() => expect(discarded).toHaveBeenCalledWith(true))
    expect(onSave).not.toHaveBeenCalled()
    const saved = tryToLeave()
    fireEvent.click(button('Save'))
    await waitFor(() => expect(saved).toHaveBeenCalledWith(true))
    expect(onSave).toHaveBeenCalledTimes(1)
  })

  it('stays when the form can’t be saved as it is, and when saving fails', async () => {
    const { unmount } = open(<Form onSave={async () => false} />)
    const invalid = tryToLeave()
    fireEvent.click(button('Save'))
    await waitFor(() => expect(invalid).toHaveBeenCalledWith(false))
    unmount()
    open(<Form onSave={() => Promise.reject(new Error('offline'))} />)
    const failed = tryToLeave()
    fireEvent.click(button('Save'))
    await screen.findByText('Couldn’t save. What you typed is still here.')
    expect(failed).not.toHaveBeenCalled()
  })

  it('reads the newest answer, and doesn’t ask after `leave`', async () => {
    let dirty = true
    const { unmount } = open(<Form changed={() => dirty} />)
    dirty = false
    const clean = tryToLeave()
    await waitFor(() => expect(clean).toHaveBeenCalledWith(true))
    unmount()

    const { rerender } = open(<Form changed />)
    let went: ReturnType<typeof tryToLeave> | undefined
    guard.leave(() => { went = tryToLeave() })
    await waitFor(() => expect(went).toHaveBeenCalledWith(true))
    expect(closingTheTab()).toBe(false)
    // Saved, still here, and changed again
    rerender(<ConfirmDialogProvider><Form changed={false} /></ConfirmDialogProvider>)
    rerender(<ConfirmDialogProvider><Form changed /></ConfirmDialogProvider>)
    expect(closingTheTab()).toBe(true)
  })

  it('works with TanStack Router, by a link and by Back', async () => {
    vi.stubGlobal('scrollTo', () => {})
    // The in-memory one never stops Back
    window.history.replaceState(null, '', '/list')
    const history = createBrowserHistory()
    const EditPage = () => {
      const { mayLeave } = useLeaveGuard({ changed: true, message: 'You changed the name.', onSave: async () => {} })
      useBlocker({ shouldBlockFn: async () => !(await mayLeave()), enableBeforeUnload: false })
      return <Link to="/list">List</Link>
    }
    const root = createRootRoute({ component: () => <ConfirmDialogProvider><Outlet /></ConfirmDialogProvider> })
    const router = createRouter({
      routeTree: root.addChildren([
        createRoute({ getParentRoute: () => root, path: '/list', component: () => <p>The list</p> }),
        createRoute({ getParentRoute: () => root, path: '/edit', component: EditPage }),
      ]),
      history,
    })
    render(<RouterProvider router={router as never} />)
    await screen.findByText('The list')
    await act(() => router.navigate({ to: '/edit' } as never))
    fireEvent.click(await screen.findByRole('link', { name: 'List' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/edit')
    act(() => window.history.back())
    fireEvent.click(await screen.findByRole('button', { name: 'Discard changes' }))
    expect(await screen.findByText('The list')).toBeTruthy()
    history.destroy()
    window.history.replaceState(null, '', '/')
  })
})

describe('DeleteAccount', () => {
  const account = { goes: ['Your 6 lists'], stays: ['Your Achery sign-in'], back: { label: 'Settings', href: '/settings' } }
  const typeWord = (value: string) => fireEvent.change(screen.getByLabelText('Type DELETE to confirm'), { target: { value } })

  it('says what is missing, then deletes, and stays busy', async () => {
    const onDelete = vi.fn(async () => {})
    render(<AppShell {...shell}><DeleteAccount {...account} onDelete={onDelete} /></AppShell>)
    expect(screen.getByRole('main').firstElementChild!.className).toMatch(/text/)
    fireEvent.click(button('Delete account'))
    expect(onDelete).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toBe('Type DELETE to confirm.')
    expect(document.activeElement).toBe(screen.getByLabelText('Type DELETE to confirm'))
    typeWord(' delete')
    await act(async () => { fireEvent.click(button('Delete account')) })
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(button('Delete account').getAttribute('aria-busy')).toBe('true')
  })

  it('says when it fails, and when there is no connection', async () => {
    const onDelete = vi.fn(() => Promise.reject(new Error('503')))
    render(<DeleteAccount {...account} onDelete={onDelete} />)
    typeWord('DELETE')
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    fireEvent.click(button('Delete account'))
    expect(screen.getByText('You’re offline. Deleting your account needs a connection.')).toBeTruthy()
    expect(onDelete).not.toHaveBeenCalled()
    online.mockRestore()
    fireEvent.click(button('Try again'))
    expect(await screen.findByText('Couldn’t delete your account. Nothing was deleted.')).toBeTruthy()
    expect(button('Try again')).toBeTruthy()
  })

  it('makes a copy or opens the page for one, and has no way to delete when blocked', async () => {
    const onExport = vi.fn(() => Promise.reject(new Error('503')))
    const { rerender } = render(<DeleteAccount {...account} onExport={onExport} onDelete={async () => {}} />)
    fireEvent.click(button('Download a copy'))
    expect(await screen.findByText('Couldn’t make a copy. Try again in a moment.')).toBeTruthy()
    rerender(<DeleteAccount {...account} exportHref="/export" onDelete={async () => {}} blocked={{ reason: 'You run it.', action: { label: 'Choose who runs it', onPress: () => {} } }} />)
    expect(screen.getByRole('link', { name: 'Download a copy' }).getAttribute('href')).toBe('/export')
    expect(button('Choose who runs it')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Delete account' })).toBeNull()
  })
})

describe('toasts with a link', () => {
  const Delete = ({ onUndo }: { onUndo: () => Promise<unknown> }) => {
    const undoToast = useUndoToast()
    return <button type="button" onClick={() => undoToast({ message: '“Tea” deleted', onUndo })}>Delete</button>
  }
  const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
  const show = (onUndo: () => Promise<unknown>) => {
    vi.useFakeTimers()
    render(<ToastProvider><Delete onUndo={onUndo} /></ToastProvider>)
    button('Delete').focus()
    fireEvent.click(button('Delete'))
  }

  it('puts it back, closes, and gives the focus back', async () => {
    const onUndo = vi.fn(async () => {})
    show(onUndo)
    act(() => button('Undo').focus())
    fireEvent.click(button('Undo'))
    await wait(0)
    expect(onUndo).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('“Tea” deleted')).toBeNull()
    expect(document.activeElement).toBe(button('Delete'))
  })

  it('stays 6 seconds, and waits while it’s being used', async () => {
    show(async () => {})
    await wait(5900)
    const toast = screen.getByText('“Tea” deleted').closest('li')!
    fireEvent.pointerEnter(toast)
    await wait(20000)
    fireEvent.pointerLeave(toast)
    await wait(5900)
    expect(screen.getByText('“Tea” deleted')).toBeTruthy()
    await wait(200)
    expect(screen.queryByText('“Tea” deleted')).toBeNull()
  })

  it('says when it couldn’t be put back, for 8 seconds', async () => {
    show(() => Promise.reject(new Error('offline')))
    fireEvent.click(button('Undo'))
    await wait(0)
    await wait(7900)
    expect(screen.getByText('Couldn’t put it back. It’s in the trash.')).toBeTruthy()
    await wait(200)
    expect(screen.queryByText('Couldn’t put it back. It’s in the trash.')).toBeNull()
  })
})

describe('links and sorting', () => {
  it('opens pages with the shell’s link', () => {
    const renderLink: NonNullable<AppShellProps['renderLink']> = ({ children, ...props }) => <a data-router="" {...props}>{children}</a>
    render(
      <AppShell {...shell} renderLink={renderLink}>
        <KpiTile label="Errors" value="3" href="/errors" />
        <Section title="Script" action={{ label: 'Open the graph', href: '/graph' }} />
      </AppShell>,
    )
    for (const [name, href] of [[/Errors/, '/errors'], ['Open the graph', '/graph']] as const) {
      const link = screen.getByRole('link', { name })
      expect(link.getAttribute('href')).toBe(href)
      expect(link.hasAttribute('data-router')).toBe(true)
    }
  })

  const Sorted = ({ phoneOnly = false, filters = [] }: { phoneOnly?: boolean; filters?: AnyFilter[] }) => {
    const [sort, setSort] = useState('newest')
    return (
      <FilterBar
        filters={filters}
        sort={{ value: sort, onChange: setSort, phoneOnly, options: [{ value: 'newest', label: 'Newest' }, { value: 'abv', label: 'ABV' }] }}
        count={{ showing: 5, total: 5, noun: ['bottle', 'bottles'] }}
      />
    )
  }

  describe('from actions', () => {
    const Router: NonNullable<AppShellProps['renderLink']> = ({ children, ...props }) => <a data-router="" {...props}>{children}</a>
    const inShell = (children: ReactNode) => render(<AppShell {...shell} renderLink={Router}>{children}</AppShell>)
    const isRouterLink = (el: HTMLElement, href: string) => {
      expect(el.tagName).toBe('A')
      expect(el.hasAttribute('data-router')).toBe(true)
      expect(el.getAttribute('href')).toBe(href)
    }

    it('PageHeader, ErrorState and EmptyState', () => {
      inShell(
        <>
          <PageHeader title="Christmas" action={{ label: 'New item', glyph: 'plus', href: '/new' }} secondary={[{ label: 'Edit list', href: '/edit' }]} />
          <ErrorState kind="gone" title="Gone" hint="It was deleted." back={{ label: 'Back to lists', href: '/lists' }} />
          <EmptyState kind="firstRun" glyph="map" title="No lists" hint="Add one." action={{ label: 'New list', href: '/lists/new' }} />
        </>,
      )
      isRouterLink(screen.getByRole('link', { name: 'New item' }), '/new')
      isRouterLink(screen.getByRole('link', { name: 'Edit list' }), '/edit')
      isRouterLink(screen.getByRole('link', { name: 'Back to lists' }), '/lists')
      isRouterLink(screen.getByRole('link', { name: 'New list' }), '/lists/new')
    })

    it('Menu: a link is an item, which the arrows reach and Enter follows', async () => {
      const followed = vi.fn((event: Event) => event.preventDefault())
      inShell(<PageHeader title="Christmas" more={[{ label: 'Rename', onPress: () => {} }, { label: 'Edit list', href: '/edit' }, { label: 'Share', href: '/share', disabled: 'Only its owner can' }]} />)
      openMenu('More actions for Christmas')
      const link = screen.getByRole('menuitem', { name: 'Edit list' })
      isRouterLink(link, '/edit')
      expect(screen.getByRole('menuitem', { name: /^Share/ }).tagName).not.toBe('A')
      // On the window, so it's after React's own handlers, as a router's is
      window.addEventListener('click', followed, { once: true })
      fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Rename' }), { key: 'ArrowDown' })
      await waitFor(() => expect(document.activeElement).toBe(link))
      fireEvent.keyDown(link, { key: 'Enter' })
      expect(followed).toHaveBeenCalledTimes(1)
      await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    })

    it.each([['a dropdown', WIDE], ['a sheet', PHONE]])('Menu: TanStack Router’s link goes there and closes %s', async (_, width) => {
      windowIs(width)
      vi.stubGlobal('scrollTo', () => {})
      const history = createMemoryHistory({ initialEntries: ['/list'] })
      const RouterLink: NonNullable<AppShellProps['renderLink']> = ({ href, children, ...rest }) => <Link to={href} {...rest}>{children}</Link>
      const root = createRootRoute({
        component: () => (
          <AppShell {...shell} renderLink={RouterLink}>
            <PageHeader title="Christmas" more={[{ label: 'Edit list', href: '/edit' }]} />
            <Outlet />
          </AppShell>
        ),
      })
      const router = createRouter({
        routeTree: root.addChildren([
          createRoute({ getParentRoute: () => root, path: '/list', component: () => <p>The list</p> }),
          createRoute({ getParentRoute: () => root, path: '/edit', component: () => <p>The form</p> }),
        ]),
        history,
      })
      render(<RouterProvider router={router as never} />)
      await screen.findByText('The list')
      if (width === WIDE) {
        openMenu('More actions for Christmas')
        fireEvent.click(screen.getByRole('menuitem', { name: 'Edit list' }))
      } else {
        fireEvent.click(button('More actions for Christmas'))
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Edit list' }))
      }
      expect(await screen.findByText('The form')).toBeTruthy()
      await waitFor(() => expect(screen.queryByRole(width === WIDE ? 'menu' : 'dialog')).toBeNull())
    })

    it('Menu: on a phone too, where following one closes the sheet', async () => {
      windowIs(PHONE)
      inShell(<PageHeader title="Christmas" action={{ label: 'New', onPress: () => {} }} secondary={[{ label: 'Preview', onPress: () => {} }, { label: 'Edit list', href: '/edit' }]} />)
      fireEvent.click(button('More actions for Christmas'))
      const link = within(screen.getByRole('dialog')).getByRole('link', { name: 'Edit list' })
      isRouterLink(link, '/edit')
      link.addEventListener('click', (event) => event.preventDefault())
      fireEvent.click(link)
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    })
  })

  it('says the order, and doesn’t count it as a filter', () => {
    render(<Sorted />)
    openMenu('Sort: newest')
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'ABV' }))
    expect(button('Sort: ABV')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('5 bottles')
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull()
  })

  it('is in the sheet on a phone, and with `phoneOnly` nowhere else', () => {
    const { unmount } = render(<Sorted phoneOnly />)
    expect(screen.queryByRole('button', { name: /Sort/ })).toBeNull()
    unmount()
    windowIs(PHONE)
    const alone = render(<Sorted phoneOnly />)
    fireEvent.click(button('Sort'))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Sort' })).getByRole('button', { name: 'ABV' }))
    expect(button('ABV').getAttribute('aria-pressed')).toBe('true')
    alone.unmount()
    render(<Sorted filters={[{ key: 'kind', label: 'Kind', options: [], onChange: () => {} }]} />)
    fireEvent.click(button('Filter'))
    expect(screen.getByRole('dialog', { name: 'Filter and sort' })).toBeTruthy()
  })
})
