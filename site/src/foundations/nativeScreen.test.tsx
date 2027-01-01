// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AccessibilityInfo, FlatList } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import {
  EmptyState, ErrorState, ListCard, ListGroupHeader, ListRow, NativeThemeProvider, Screen, ScreenProvider, ScreenSkeleton,
  Section, useScreenLoading, type ScreenProviderProps,
} from 'achery-ui/native'

const nothing = () => {}
const insets = { top: 50, right: 0, bottom: 34, left: 0 }
const App = ({ children, ...settings }: Partial<ScreenProviderProps> & { children: ReactNode }) => (
  // Not SafeAreaProvider: on the web it measures the browser, which has no notch
  <SafeAreaInsetsContext.Provider value={insets}>
    <NativeThemeProvider defaultMode="light">
      <ScreenProvider {...settings}>{children}</ScreenProvider>
    </NativeThemeProvider>
  </SafeAreaInsetsContext.Provider>
)
const names = (role: string) => screen.getAllByRole(role).map((el) => el.getAttribute('aria-label') ?? el.textContent)

let announced: string[] = []
beforeEach(() => {
  vi.useFakeTimers()
  announced = []
  vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  vi.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation((message: string) => { announced.push(message) })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

describe('ListRow (native)', () => {
  it('reads as one button, with the checkbox and more named after the item', () => {
    const onPress = vi.fn()
    const onToggle = vi.fn()
    render(
      <App>
        <ListRow title="Stretch" detail="20 lunges" value="10 min" badge={{ label: 'Due' }} onPress={onPress}
          leading={{ checkbox: true, onToggle }} trailing={{ more: [] }} />
      </App>,
    )
    expect(names('button')).toEqual(['Stretch, 20 lunges, 10 min, Due', 'More actions for Stretch'])
    const box = screen.getByRole('checkbox', { name: 'Stretch' })
    expect(box.getAttribute('aria-checked')).toBe('true')
    fireEvent.click(box)
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
  })

  it('is a switch when it has a toggle, and flips from anywhere on the row', () => {
    const onToggle = vi.fn()
    render(<App><ListRow title="Share crash data" trailing={{ toggle: false, onToggle }} /></App>)
    const row = screen.getByRole('switch', { name: 'Share crash data' })
    expect(row.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(row)
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('is not a button when there is nothing to press', () => {
    render(<App><ListRow title="Version" value="2.4.0" /></App>)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('can’t be pressed, or its actions opened, when disabled', () => {
    const onPress = vi.fn()
    render(<App><ListRow title="Export CSV" detail="Add an entry first." disabled onPress={onPress} trailing={{ more: [] }} /></App>)
    const row = screen.getByRole('button')
    expect(row.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(row)
    expect(onPress).not.toHaveBeenCalled()
  })

  it('opens its actions when it has nothing else to open, with delete last, and acts once the sheet has gone', async () => {
    const edit = vi.fn()
    render(
      <App>
        <ListRow title="Lemons" trailing={{ more: [
          { label: 'Delete', glyph: 'trash', tone: 'danger', onPress: nothing },
          { label: 'Edit', glyph: 'edit', onPress: edit },
          { label: 'Skip', glyph: 'calendar', disabled: 'It isn’t due today.', onPress: nothing },
        ] }} />
      </App>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Lemons' }))
    await wait(0)
    const rows = names('button').filter((name) => /^(Edit|Skip|Delete)/.test(name ?? ''))
    expect(rows).toEqual(['Edit', 'SkipIt isn’t due today.', 'Delete'])
    fireEvent.click(screen.getByText('Edit'))
    expect(edit).not.toHaveBeenCalled()
    await wait(400)
    expect(edit).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Delete')).toBeNull()
  })
})

describe('Section, ListGroupHeader and ListCard (native)', () => {
  it('drops the hairline under the last row put straight into a section', () => {
    const hairlines = (ui: ReactNode) => {
      const { container } = render(<App>{ui}</App>)
      const found = container.querySelectorAll('[style*="pointer-events: none"], [class*="r-pointerEvents"]').length
      cleanup()
      return found
    }
    const rows = [<ListRow key="a" title="A" />, <ListRow key="b" title="B" />]
    expect(hairlines(rows) - hairlines(<Section title="Rows">{rows}</Section>)).toBe(1)
    const card = <ListCard key="c" title="C" onPress={nothing} />
    expect(hairlines([card, ...rows]) - hairlines(<Section title="Both">{card}{rows}</Section>)).toBe(1)
  })

  it('reads headings as written, with a group’s count', () => {
    render(<App><Section title="Coming up" /><ListGroupHeader title="Fruit and veg" count={3} /></App>)
    expect(names('heading')).toEqual(['Coming up', 'Fruit and veg, 3'])
  })

  it('reads a card as one button, in order, with three facts at most', () => {
    render(<App><ListCard title="Solar panel" detail="1 link" facts={['$100', { badge: 'Claimed' }, 'New', 'Hidden']} onPress={nothing} /></App>)
    expect(names('button')).toEqual(['Solar panel, 1 link, $100, Claimed, New'])
    expect(screen.queryByText('Hidden')).toBeNull()
  })

  it('loses its stamp while it is pressed', async () => {
    render(<App><ListCard title="Christmas" onPress={nothing} /></App>)
    const press = screen.getByRole('button')
    const shadow = () => {
      let el: HTMLElement | null = press
      while (el && !el.style.boxShadow) el = el.parentElement
      return el?.style.boxShadow ?? ''
    }
    const stamp = shadow()
    expect(stamp).toMatch(/2px 2px 0/)
    fireEvent.mouseDown(press, { button: 0, buttons: 1 })
    await wait(200)
    expect(shadow()).not.toMatch(/2px 2px 0/)
  })
})

describe('EmptyState (native)', () => {
  it('names the search, or the filter when there is none', () => {
    render(
      <App>
        <EmptyState kind="filtered" query="lathe" hint="Searched all 48 tasks." onClear={nothing} />
        <EmptyState kind="filtered" title="No paused tasks" hint="All 48 are active." onClear={nothing} />
      </App>,
    )
    expect(names('heading')).toEqual(['Nothing matches “lathe”', 'No paused tasks'])
    expect(names('button')).toEqual(['Clear search', 'Show all'])
  })
})

describe('ErrorState (native)', () => {
  const failed = (onRetry: () => Promise<unknown>) => (
    <ErrorState kind="failed" title="Couldn’t load your lists" hint="Nothing was changed." onRetry={onRetry} />
  )

  it('is read out, stays put while it retries, and says when that failed too', async () => {
    let settle: () => void = nothing
    const onRetry = vi.fn(() => new Promise<void>((_, reject) => { settle = () => reject(new Error('503')) }))
    render(<App>{failed(onRetry)}</App>)
    expect(announced).toEqual(['Couldn’t load your lists. Nothing was changed.'])

    fireEvent.click(screen.getByRole('button'))
    fireEvent.click(screen.getByRole('button'))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button').getAttribute('aria-busy')).toBe('true')
    expect(screen.getByText('Couldn’t load your lists')).toBeTruthy()

    settle()
    await wait(200)
    expect(screen.getByText('Tried again just now.')).toBeTruthy()
    expect(screen.getByRole('button').getAttribute('aria-busy')).not.toBe('true')
    expect(announced).toHaveLength(2)
  })

  it('says nothing more when the retry worked and the content took its place', async () => {
    const { rerender } = render(<App>{failed(async () => {})}</App>)
    fireEvent.click(screen.getByRole('button'))
    await wait(20)
    rerender(<App><Section title="Lists" /></App>)
    await wait(500)
    expect(announced).toHaveLength(1)
  })

  it('retries by itself when the connection comes back, and not before', async () => {
    const onRetry = vi.fn(async () => {})
    const { rerender } = render(<App online={false}>{failed(onRetry)}</App>)
    await wait(1000)
    expect(onRetry).not.toHaveBeenCalled()
    rerender(<App online>{failed(onRetry)}</App>)
    await wait(0)
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})

describe('ScreenSkeleton and useScreenLoading (native)', () => {
  it('waits 300ms, says Loading once, then that it is slow', async () => {
    render(<App><ScreenSkeleton preset="rows" /></App>)
    await wait(299)
    expect(screen.queryByLabelText('Loading')).toBeNull()
    await wait(1)
    expect(screen.getByLabelText('Loading')).toBeTruthy()
    expect(announced).toEqual(['Loading'])
    await wait(9700)
    expect(screen.getByText(/connection looks slow/)).toBeTruthy()
  })

  const Probe = ({ isLoading }: { isLoading: boolean }) => <p>{JSON.stringify(useScreenLoading(isLoading))}</p>
  const state = () => JSON.parse(document.querySelector('p')!.textContent!) as { loading: boolean; timedOut: boolean }

  it('holds a skeleton that has just appeared, and not one that hadn’t', async () => {
    const { rerender } = render(<Probe isLoading />)
    await wait(200)
    rerender(<Probe isLoading={false} />)
    expect(state().loading).toBe(false)

    rerender(<Probe isLoading />)
    await wait(400)
    rerender(<Probe isLoading={false} />)
    await wait(150)
    expect(state().loading).toBe(true)
    await wait(60)
    expect(state().loading).toBe(false)
  })

  it('gives up after 30 seconds, until the load is done', async () => {
    const { rerender } = render(<Probe isLoading />)
    await wait(30_000)
    expect(state()).toEqual({ loading: false, timedOut: true })
    rerender(<Probe isLoading={false} />)
    expect(state()).toEqual({ loading: false, timedOut: false })
  })
})

describe('Screen (native)', () => {
  const help = { onTopic: vi.fn(), onAllTopics: nothing }

  it('puts the action before help on a tab root', () => {
    render(<App help={help}><Screen variant="tab" title="Lists" subtitle="2 shared" action={{ label: 'New list', onPress: nothing }} helpTopic="lists" /></App>)
    expect(names('heading')).toEqual(['Lists'])
    expect(names('button')).toEqual(['New list', 'Help'])
  })

  it('opens its own help topic', async () => {
    render(<App help={help}><Screen variant="tab" title="Lists" helpTopic="lists" /></App>)
    fireEvent.click(screen.getByRole('button', { name: 'Help' }))
    fireEvent.click(screen.getByText('Help with this screen'))
    await wait(400)
    expect(help.onTopic).toHaveBeenCalledWith('lists')
  })

  it('takes Back from the provider, and its own over that', () => {
    const appBack = vi.fn()
    const ownBack = vi.fn()
    const { rerender } = render(<App onBack={appBack}><Screen variant="pushed" title="List" /></App>)
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    rerender(<App onBack={appBack}><Screen variant="pushed" title="List" onBack={ownBack} /></App>)
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect([appBack.mock.calls.length, ownBack.mock.calls.length]).toEqual([1, 1])
  })

  it('moves help into more when it has actions, above delete', async () => {
    render(
      <App onBack={nothing} help={help}>
        <Screen variant="pushed" title="Harbour Press" helpTopic="jobs" more={[
          { label: 'Delete job…', glyph: 'trash', tone: 'danger', onPress: nothing },
          { label: 'Archive', glyph: 'archive', onPress: nothing },
        ]} />
      </App>,
    )
    expect(names('button')).toEqual(['Back', 'More actions for Harbour Press'])
    fireEvent.click(screen.getByRole('button', { name: 'More actions for Harbour Press' }))
    expect(names('button').filter((name) => /^(Archive|Help|Delete)/.test(name ?? ''))).toEqual(['Archive', 'Help', 'Delete job…'])
    fireEvent.click(screen.getByText('Help'))
    await wait(400)
    expect(screen.getByText('Help with this screen')).toBeTruthy()
  })

  it('clears the bottom edge under a pinned action, unless a tab bar does', () => {
    const bottomPadding = (tabBar: boolean) => {
      render(<App onBack={nothing} tabBar={tabBar}><Screen variant="pushed" title="Job" pinned={{ label: 'Save', onPress: nothing }} /></App>)
      const padding = getComputedStyle(screen.getByText('Save').closest('[role="button"]')!.parentElement!).paddingBottom
      cleanup()
      return padding
    }
    expect([bottomPadding(false), bottomPadding(true)]).toEqual(['46px', '12px'])
  })

  it('gives a list its padding, and keeps the list’s own', () => {
    render(
      <App onBack={nothing}>
        <Screen variant="pushed" title="List" body="list">
          <FlatList testID="list" data={['Lemons']} renderItem={({ item }) => <ListRow title={item} last />} contentContainerStyle={{ paddingTop: 7 }} />
        </Screen>
      </App>,
    )
    const content = getComputedStyle(screen.getByTestId('list').firstElementChild!)
    expect([content.paddingLeft, content.paddingTop, content.paddingBottom]).toEqual(['16px', '7px', '58px'])
  })

  it('warns about parts that don’t go together', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(nothing)
    render(<App><Screen variant="tab" title="Muddled" action={{ label: 'Add', onPress: nothing }} onSettings={nothing} helpTopic="x" /></App>)
    render(<App><Screen variant="pushed" title="Stuck" /></App>)
    const messages = warn.mock.calls.map(([message]) => String(message)).filter((message) => message.includes('The Screen'))
    expect(messages).toHaveLength(3)
    expect(messages.join()).toMatch(/both `action` and `onSettings`.*no `ScreenProvider`.*no Back/s)
  })
})
