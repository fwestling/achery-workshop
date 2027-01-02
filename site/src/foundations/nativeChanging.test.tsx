// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useState, type ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AccessibilityInfo, Linking, SectionList } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import {
  ConfirmDialogProvider, DateStepper, ErrorState, ListRow, NativeThemeProvider, OfflineBanner, QuickAdd, ReorderList, Screen,
  ScreenProvider, Section, StatusBanner, SwipeableRow, TimeStepper, ToastProvider, useConfirm, useLeaveGuard, useOffline,
  useToast, useUndoToast, WeekHours, type ActionSheetItem, type ConfirmOptions, type ScreenProviderProps, type ToastOptions,
} from 'achery-ui/native'
import {
  dropRange, moveItem, placeAt, stepsFor, toLines, type ReorderGroup,
} from '../../../src/native/components/reorder'
import { addDays, compareDays, showTime, stepTime } from '../../../src/native/components/dates'

const nothing = () => {}
const insets = { top: 50, right: 0, bottom: 34, left: 0 }
const App = ({ children, ...settings }: Partial<ScreenProviderProps> & { children: ReactNode }) => (
  <SafeAreaInsetsContext.Provider value={insets}>
    <NativeThemeProvider defaultMode="light">
      <ToastProvider>
        <ConfirmDialogProvider>
          <ScreenProvider {...settings}>{children}</ScreenProvider>
        </ConfirmDialogProvider>
      </ToastProvider>
    </NativeThemeProvider>
  </SafeAreaInsetsContext.Provider>
)

let announced: string[] = []
beforeEach(() => {
  vi.useFakeTimers()
  announced = []
  // react-native-web takes the window's size from here, and jsdom has none
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(390)
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(844)
  window.dispatchEvent(new Event('resize'))
  vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  vi.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation((message: string) => { announced.push(message) })
})
afterEach(async () => {
  cleanup()
  // Banners forget a moment after they go
  await vi.advanceTimersByTimeAsync(2000)
  vi.useRealTimers()
  vi.restoreAllMocks()
})
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const names = (role: string) => screen.queryAllByRole(role).map((el) => el.getAttribute('aria-label') ?? el.textContent)

describe('StatusBanner (native)', () => {
  it('is read out once, not on every screen, and again when it comes back', async () => {
    const banner = (key: string, count = 3) => (
      <App><StatusBanner key={key} level="caution" message={`Couldn’t sync. ${count} changes are saved on this phone.`} /></App>
    )
    const { rerender } = render(banner('tasks'))
    rerender(banner('schedule'))
    rerender(banner('schedule', 4))
    expect(announced).toHaveLength(1)
    rerender(<App>{null}</App>)
    await wait(1500)
    rerender(banner('tasks'))
    expect(announced).toHaveLength(2)
  })

  it('opens its details, with the raw error there and not in the banner', async () => {
    const onPress = vi.fn()
    const onCopy = vi.fn()
    render(
      <App onCopy={onCopy}>
        <StatusBanner level="caution" message="Couldn’t sync." action={{ label: 'Retry', onPress }}
          details={{ title: 'Sync stopped', body: 'The server isn’t answering.', facts: [{ label: 'Waiting', value: '3 changes' }], technical: 'POST /sync 503' }} />
      </App>,
    )
    expect(screen.queryByText('POST /sync 503')).toBeNull()
    press('Couldn’t sync.')
    await wait(500)
    expect(screen.getByText('POST /sync 503')).toBeTruthy()
    press('Copy details')
    expect(onCopy).toHaveBeenCalledWith('POST /sync 503')
    fireEvent.click(screen.getAllByRole('button', { name: 'Retry' }).at(-1)!)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('has a link and Close together, and a stop can’t be closed', () => {
    const open = vi.spyOn(Linking, 'openURL').mockResolvedValue(undefined)
    const notice = { message: 'Down on Sunday.', link: { href: 'https://example.com/status' }, onDismiss: nothing }
    const { rerender } = render(<App><StatusBanner level="stop" {...notice} /></App>)
    expect(names('button')).toEqual([])
    rerender(<App><StatusBanner level="caution" {...notice} /></App>)
    expect(names('button')).toEqual(['Dismiss'])
    fireEvent.click(screen.getByRole('link', { name: 'More' }))
    expect(open).toHaveBeenCalledWith('https://example.com/status')
    open.mockRestore()
  })
})

describe('offline support (native)', () => {
  it('shows on a tab root after 5 seconds, worded for the app, and goes with the connection', async () => {
    const app = (online: boolean) => (
      <App online={online} offline="reads" onBack={nothing}><Screen variant="tab" title="Lists" /></App>
    )
    const { rerender } = render(app(false))
    await wait(4900)
    expect(screen.queryByText(/You’re offline/)).toBeNull()
    await wait(200)
    expect(screen.getByText('You’re offline. You can look, but changes need a connection.')).toBeTruthy()
    rerender(app(true))
    await wait(0)
    expect(screen.queryByText(/You’re offline/)).toBeNull()
  })

  it('leaves the banner slot to the app’s own, and isn’t on pushed screens', async () => {
    render(
      <App online={false} offline="edits" onBack={nothing}>
        <Screen variant="tab" title="Lists" banner={<StatusBanner level="stop" message="Update to keep syncing." />} />
        <Screen variant="pushed" title="Christmas" />
      </App>,
    )
    await wait(6000)
    expect(screen.queryByText(/You’re offline/)).toBeNull()
  })

  it('lets a feature do less than the app, never more', async () => {
    render(<App online={false} offline="reads" appName="Hopper"><OfflineBanner support="edits" /><OfflineBanner support="none" /></App>)
    await wait(6000)
    expect(screen.getByText('You’re offline. You can look, but changes need a connection.')).toBeTruthy()
    expect(screen.getByText('You’re offline. Hopper needs a connection.')).toBeTruthy()
  })

  it('says why a change can’t be started, and starts nothing', () => {
    const start = vi.fn()
    const New = () => {
      const { startChange } = useOffline()
      return <ListRow title="New list" onPress={() => startChange('Making a list', start)} />
    }
    const { rerender } = render(<App online={false} offline="reads"><New /></App>)
    press('New list')
    expect(start).not.toHaveBeenCalled()
    expect(screen.getByText('You’re offline. Making a list needs a connection.')).toBeTruthy()
    rerender(<App online={false} offline="edits"><New /></App>)
    press('New list')
    expect(start).toHaveBeenCalledTimes(1)
  })

  it('titles a failed load “You’re offline” in an app that keeps nothing', () => {
    render(
      <App online={false} offline="none" appName="Hopper">
        <ErrorState kind="failed" title="Couldn’t load your lists" hint="Nothing was changed." onRetry={async () => {}} />
      </App>,
    )
    expect(announced).toEqual(['You’re offline. Hopper needs a connection.'])
    expect(screen.queryByText('Couldn’t load your lists')).toBeNull()
  })
})

const Ask = ({ options, onAnswer }: { options: ConfirmOptions; onAnswer: (yes: boolean) => void }) => {
  const confirm = useConfirm()
  return <ListRow title="Ask" onPress={() => void confirm(options).then(onAnswer)} />
}

describe('ConfirmDialog (native)', () => {
  it('stays open, busy, until it has worked', async () => {
    const onAnswer = vi.fn()
    let finish: (value?: unknown) => void = nothing
    render(
      <App><Ask onAnswer={onAnswer} options={{ title: 'Delete “Christmas”?', message: ['All 4 items go.', 'This can’t be undone.'], confirmLabel: 'Delete list', destructive: true, onConfirm: () => new Promise((resolve) => { finish = resolve }) }} /></App>,
    )
    press('Ask')
    await wait(500)
    expect(announced).toContain('Delete “Christmas”? All 4 items go. This can’t be undone.')
    press('Delete list')
    await wait(0)
    expect(screen.getByRole('button', { name: /Delete list/ }).getAttribute('aria-busy')).toBe('true')
    expect(onAnswer).not.toHaveBeenCalled()
    await act(async () => finish())
    await wait(500)
    expect(onAnswer).toHaveBeenCalledWith(true)
    expect(screen.queryByText('All 4 items go.')).toBeNull()
  })

  it('says when it failed, and tries again', async () => {
    const onAnswer = vi.fn()
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined)
    render(<App><Ask onAnswer={onAnswer} options={{ title: 'Delete?', message: 'It goes.', confirmLabel: 'Delete list', destructive: true, onConfirm }} /></App>)
    press('Ask')
    await wait(500)
    press('Delete list')
    await wait(0)
    expect(screen.getByRole('alert').textContent).toBe('Couldn’t delete it. Nothing was deleted.')
    expect(onAnswer).not.toHaveBeenCalled()
    press('Try again')
    await wait(500)
    expect(onConfirm).toHaveBeenCalledTimes(2)
    expect(onAnswer).toHaveBeenCalledWith(true)
  })

  it('still answers at once without onConfirm, with Cancel first', async () => {
    const onAnswer = vi.fn()
    render(<App><Ask onAnswer={onAnswer} options={{ title: 'Sign out?', message: 'You can sign in again.', confirmLabel: 'Sign out' }} /></App>)
    press('Ask')
    await wait(500)
    expect(names('button').slice(-2)).toEqual(['Cancel', 'Sign out'])
    press('Cancel')
    await wait(0)
    expect(onAnswer).toHaveBeenCalledWith(false)
  })
})

describe('useLeaveGuard (native)', () => {
  const Form = ({ onSave, go }: { onSave: () => Promise<unknown>; go: () => void }) => {
    const guard = useLeaveGuard({ changed: true, message: 'You changed the name.', onSave })
    // What usePreventRemove does
    return <ListRow title="Back" value={guard.blocked ? 'blocked' : 'free'} onPress={() => (guard.blocked ? guard.onBlocked({ repeat: go }) : go())} />
  }
  const open = async (onSave: () => Promise<unknown>) => {
    const go = vi.fn()
    render(<App><Form onSave={onSave} go={go} /></App>)
    press('Back, blocked')
    await wait(500)
    return go
  }

  it('offers Save, Discard changes and Keep editing, in that order', async () => {
    const go = await open(async () => {})
    expect(names('button').slice(-3)).toEqual(['Save', 'Discard changes', 'Keep editing'])
    press('Keep editing')
    await wait(500)
    expect(go).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Back, blocked' })).toBeTruthy()
  })

  it('leaves after saving, or without', async () => {
    const save = vi.fn(async () => {})
    const saved = await open(save)
    press('Save')
    await wait(500)
    expect(save).toHaveBeenCalledTimes(1)
    expect(saved).toHaveBeenCalledTimes(1)
    cleanup()
    const discarded = await open(save)
    press('Discard changes')
    await wait(500)
    expect(save).toHaveBeenCalledTimes(1)
    expect(discarded).toHaveBeenCalledTimes(1)
  })

  it('stays when the form can’t be saved as it is, and when saving fails', async () => {
    const invalid = await open(async () => false)
    press('Save')
    await wait(500)
    expect(invalid).not.toHaveBeenCalled()
    cleanup()
    const failed = await open(() => Promise.reject(new Error('offline')))
    press('Save')
    await wait(500)
    expect(screen.getByText('Couldn’t save. What you typed is still here.')).toBeTruthy()
    expect(failed).not.toHaveBeenCalled()
  })
})

const Toasts = ({ each }: { each: ToastOptions[] }) => {
  const { toast } = useToast()
  return <>{each.map((options) => <ListRow key={options.title} title={`Show ${options.title}`} onPress={() => toast(options)} />)}</>
}

describe('toasts (native)', () => {
  it('shows one at a time, for as long as its kind needs', async () => {
    render(<App><Toasts each={[{ title: 'Saved', kind: 'done' }, { title: 'Couldn’t move it.', kind: 'failed' }]} /></App>)
    press('Show Saved')
    expect(screen.queryByRole('button', { name: 'Dismiss' })).toBeNull()
    press('Show Couldn’t move it.')
    expect(screen.queryByText('Saved')).toBeNull()
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeTruthy()
    await wait(7900)
    expect(screen.getByText('Couldn’t move it.')).toBeTruthy()
    await wait(200)
    expect(screen.queryByText('Couldn’t move it.')).toBeNull()
  })

  it('undoes, and says when that failed', async () => {
    const onUndo = vi.fn().mockRejectedValue(new Error('offline'))
    const Delete = () => {
      const undoToast = useUndoToast()
      return <ListRow title="Delete" onPress={() => undoToast({ message: '“Mia’s birthday” deleted', onUndo })} />
    }
    render(<App><Delete /></App>)
    press('Delete')
    press('Undo')
    await wait(0)
    expect(onUndo).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Couldn’t put it back. It’s in the trash.')).toBeTruthy()
    // The first toast's own closing must not take the second with it
    await wait(3000)
    expect(screen.getByText('Couldn’t put it back. It’s in the trash.')).toBeTruthy()
  })
})

/** A mouse drag, which is how react-native-web's responders see a swipe in a browser. */
const drag = (el: Element, from: [number, number], to: [number, number], steps = 6) => {
  const at = (i: number) => ({ clientX: from[0] + ((to[0] - from[0]) * i) / steps, clientY: from[1] + ((to[1] - from[1]) * i) / steps, pageX: from[0] + ((to[0] - from[0]) * i) / steps, pageY: from[1] + ((to[1] - from[1]) * i) / steps, button: 0, buttons: 1 })
  fireEvent.mouseDown(el, at(0))
  for (let i = 1; i <= steps; i++) {
    act(() => { vi.advanceTimersByTime(100) })
    fireEvent.mouseMove(el, at(i))
  }
  act(() => { vi.advanceTimersByTime(300) })
  fireEvent.mouseUp(el, { ...at(steps), buttons: 0 })
}

describe('SwipeableRow (native)', () => {
  const remove = vi.fn()
  const skip = vi.fn()
  const openItem = vi.fn()
  beforeEach(() => { remove.mockClear(); skip.mockClear(); openItem.mockClear() })
  const actions = (undoable: boolean): ActionSheetItem[] => [
    { label: 'Delete', glyph: 'trash', tone: 'danger', undoable, onPress: remove },
    { label: 'Skip today', shortLabel: 'Skip', glyph: 'arrow-right', onPress: skip },
  ]
  const rows = (undoable = true) => (
    <App onBack={nothing}>
      <Screen variant="pushed" title="Tasks">
        <Section title="Today">
          {['Screws', 'Bench'].map((title) => (
            <SwipeableRow key={title} actions={actions(undoable)} swipe={['Delete', 'Skip today']}>
              <ListRow title={title} onPress={openItem} />
            </SwipeableRow>
          ))}
        </Section>
      </Screen>
    </App>
  )
  const row = (name: string) => screen.getByRole('button', { name })

  it('shows its buttons with delete on the edge, hidden from screen readers, and one row at a time', async () => {
    render(rows())
    await wait(0)
    drag(row('Screws'), [300, 10], [180, 10])
    await wait(300)
    expect(screen.getAllByText(/^(Skip|Delete)$/).map((el) => el.textContent)).toEqual(['Skip', 'Delete'])
    expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull()
    expect(openItem).not.toHaveBeenCalled()
    drag(row('Bench'), [300, 70], [180, 70])
    await wait(300)
    expect(screen.getAllByText('Skip')).toHaveLength(1)
    fireEvent.click(screen.getByText('Skip'))
    await wait(300)
    expect(skip).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Skip')).toBeNull()
  })

  it('does the right-hand action on a long swipe only when it can be undone', async () => {
    const { rerender } = render(rows(false))
    await wait(0)
    drag(row('Screws'), [380, 10], [60, 10])
    await wait(300)
    expect(remove).not.toHaveBeenCalled()
    rerender(rows(true))
    drag(row('Bench'), [380, 70], [60, 70])
    await wait(300)
    expect(remove).toHaveBeenCalledTimes(1)
  })

  it('opens on one quick flick', async () => {
    render(rows())
    await wait(0)
    drag(row('Screws'), [300, 10], [180, 10], 1)
    await wait(300)
    expect(screen.getByText('Skip')).toBeTruthy()
  })

  it('doesn’t swipe to the right', async () => {
    render(rows())
    await wait(0)
    drag(row('Screws'), [20, 10], [200, 10])
    await wait(300)
    expect(screen.queryByText('Skip')).toBeNull()
  })

  it('opens the same actions when it is pressed and held', async () => {
    render(rows())
    await wait(0)
    fireEvent.mouseDown(row('Screws'), { button: 0, buttons: 1 })
    await wait(700)
    fireEvent.mouseUp(row('Screws'), { button: 0 })
    await wait(500)
    expect(screen.getByRole('button', { name: 'Skip today' })).toBeTruthy()
    expect(openItem).not.toHaveBeenCalled()
  })
})

const GROUPS: ReorderGroup[] = [
  { title: 'Morning', items: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] },
  { title: 'Afternoon', items: [{ id: 'c', title: 'C' }, { id: 'd', title: 'D' }] },
]
const order = (groups: ReorderGroup[]) => groups.map((group) => group.items.map((item) => item.id).join('')).join('|')

describe('ReorderList (native)', () => {
  it('finds the place a dragged row lands in', () => {
    // Lines: Morning, a, b, Afternoon, c, d
    const lines = toLines(GROUPS)
    const drop = (from: number, at: number) => {
      const line = lines[from]!
      return line.kind === 'item' ? order(moveItem(GROUPS, line.item.id, placeAt(lines, from, at))) : ''
    }
    expect(drop(1, 2)).toBe('ba|cd')
    expect(drop(1, 3)).toBe('b|acd')
    expect(drop(1, 5)).toBe('b|cda')
    expect(drop(5, 1)).toBe('dab|c')
    expect(drop(4, 3)).toBe('abc|d')
    expect(dropRange(lines, 1, true)).toEqual([1, 5])
    expect(dropRange(lines, 4, false)).toEqual([4, 5])
    expect(dropRange(toLines([{ items: GROUPS[0]!.items }]), 1, true)).toEqual([0, 1])
  })

  it('offers only the moves that can be made, and crosses groups at their ends', () => {
    const steps = (id: string, across = true) => stepsFor(GROUPS, id, across).map((step) => [step.label, order(moveItem(GROUPS, id, step.to))])
    expect(steps('a')).toEqual([['Move down', 'ba|cd'], ['Move to bottom', 'ba|cd']])
    expect(steps('c')).toEqual([['Move up', 'abc|d'], ['Move down', 'ab|dc'], ['Move to bottom', 'ab|dc']])
    expect(steps('c', false).map(([label]) => label)).toEqual(['Move down', 'Move to bottom'])
  })

  const handles = () => names('button').filter((name) => name?.startsWith('Move ')).join()

  it('moves from the handle’s sheet, and says where it went', async () => {
    const onMove = vi.fn(async () => {})
    render(<App><ReorderList title="Reorder tasks" groups={GROUPS} onMove={onMove} onDone={nothing} /></App>)
    press('Move C')
    await wait(500)
    press('Move up')
    await wait(500)
    expect(onMove).toHaveBeenCalledWith('c', { group: 0, index: 2 }, ['a', 'b', 'c'])
    expect(announced).toContain('C, 3 of 3 in Morning')
    expect(handles()).toBe('Move A,Move B,Move C,Move D')
  })

  it('moves a row by its handle, however quick the drag', async () => {
    // jsdom has no layout: each line is 50px tall, in order
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(50)
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return this.parentElement ? [...this.parentElement.children].indexOf(this) * 50 : 0
    })
    vi.stubGlobal('ResizeObserver', class {
      constructor(private seen: (entries: { target: Element }[]) => void) {}
      observe(target: Element) { setTimeout(() => this.seen([{ target }]), 0) }
      unobserve() {}
    })
    const onMove = vi.fn(async () => {})
    render(<App><ReorderList title="Reorder tasks" groups={GROUPS} onMove={onMove} onDone={nothing} /></App>)
    await wait(100)
    drag(screen.getByRole('button', { name: 'Move A' }), [20, 75], [20, 130], 1)
    await wait(100)
    expect(onMove).toHaveBeenCalledWith('a', { group: 0, index: 1 }, ['b', 'a'])
    drag(screen.getByRole('button', { name: 'Move A' }), [20, 125], [20, 235])
    await wait(100)
    expect(onMove).toHaveBeenLastCalledWith('a', { group: 1, index: 1 }, ['c', 'a', 'd'])
    vi.unstubAllGlobals()
  })

  it('puts a row back when its move can’t be saved', async () => {
    const onMove = vi.fn(() => new Promise((_resolve, reject) => { setTimeout(() => reject(new Error('offline')), 100) }))
    render(<App><ReorderList title="Reorder tasks" groups={GROUPS} onMove={onMove} onDone={nothing} /></App>)
    press('Move A')
    await wait(500)
    press('Move down')
    await wait(450)
    expect(handles()).toBe('Move B,Move A,Move C,Move D')
    await wait(200)
    expect(handles()).toBe('Move A,Move B,Move C,Move D')
    expect(screen.getByText('Couldn’t move “A”. It’s back where it was.')).toBeTruthy()
  })
})

describe('QuickAdd (native)', () => {
  const Shopping = ({ onAdd }: { onAdd: (text: string) => Promise<{ id: string; to?: string } | { existing: string }> }) => {
    const [items, setItems] = useState(['lemons'])
    return (
      <App onBack={nothing}>
        <Screen
          variant="tab" title="Shopping" body="list" pinned={{ label: 'Start shop', onPress: nothing }}
          top={<QuickAdd placeholder="Add to the list" onAdd={async (text) => {
            const result = await onAdd(text)
            if ('id' in result) setItems((now) => [...now, result.id])
            return result
          }} />}
        >
          <SectionList sections={[{ data: items }]} keyExtractor={(item) => item} renderItem={({ item }) => <ListRow id={item} title={item} testID={item} />} />
        </Screen>
      </App>
    )
  }
  const field = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Add to the list' })
  const type = (text: string) => {
    fireEvent.focus(field())
    fireEvent.change(field(), { target: { value: text } })
  }

  it('has no button until there is something to add, and hides the pinned action meanwhile', async () => {
    render(<Shopping onAdd={async (text) => ({ id: text })} />)
    expect(names('button')).toEqual(['Start shop'])
    type('  ')
    expect(names('button')).toEqual([])
    type('Oat milk')
    expect(names('button')).toEqual(['Add'])
  })

  it('empties for the next one, says where it went, and lights the row for two seconds', async () => {
    render(<Shopping onAdd={async (text) => ({ id: text, to: 'Dairy' })} />)
    type('Oat milk ')
    press('Add')
    await wait(200)
    expect(field().value).toBe('')
    expect(announced).toEqual(['Oat milk added to Dairy'])
    const plain = screen.getByTestId('lemons').style.backgroundColor
    expect(screen.getByTestId('Oat milk').style.backgroundColor).not.toBe(plain)
    await wait(2100)
    expect(screen.getByTestId('Oat milk').style.backgroundColor).toBe(plain)
  })

  it('keeps what was typed when it fails, and when it is already there', async () => {
    const onAdd = vi.fn().mockRejectedValueOnce(new Error('timeout')).mockResolvedValueOnce({ existing: 'lemons' })
    render(<Shopping onAdd={onAdd} />)
    type('Lemons')
    press('Add')
    await wait(0)
    expect(field().value).toBe('Lemons')
    expect(screen.getByText('Couldn’t add it.')).toBeTruthy()
    press('Add')
    await wait(0)
    expect(screen.queryByText('Couldn’t add it.')).toBeNull()
    expect(screen.getByText('Lemons is already on the list.')).toBeTruthy()
  })
})

describe('steppers and week hours (native)', () => {
  it('works out dates and times', () => {
    expect(addDays(new Date(2026, 1, 28), 1).getDate()).toBe(1)
    expect(compareDays(new Date(2026, 0, 1, 23), new Date(2026, 0, 1, 2))).toBe(0)
    expect([stepTime('08:52', 15, -1), stepTime('08:52', 15, 1), stepTime('08:45', 15, 1)]).toEqual(['08:45', '09:00', '09:00'])
    expect([stepTime('23:45', 15, 1), stepTime('00:00', 30, -1)]).toEqual(['00:00', '23:30'])
    expect([showTime('00:05', false), showTime('12:30', false), showTime('08:45', true)]).toEqual(['12:05 am', '12:30 pm', '08:45'])
  })

  it('moves a day, repeats while held, and stops at the last one', async () => {
    const Demo = () => {
      const [date, setDate] = useState(new Date(2025, 5, 23))
      return <DateStepper label="Started" value={date} onChange={setDate} max={new Date(2025, 5, 26)} />
    }
    render(<App><Demo /></App>)
    expect(screen.getByRole('group', { name: 'Started, Monday 23 June 2025' })).toBeTruthy()
    press('Day after')
    expect(screen.getByText('Tue 24 Jun 2025')).toBeTruthy()
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Day after' }), { button: 0, buttons: 1 })
    // In steps, so each repeat sees the day the last one chose
    for (let i = 0; i < 12; i++) await wait(150)
    expect(screen.getByText('Thu 26 Jun 2025')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Day after' }).getAttribute('aria-disabled')).toBe('true')
  })

  it('opens the phone’s picker when the app has one', () => {
    const onChange = vi.fn()
    const Picker: NonNullable<ScreenProviderProps['dateTimePicker']> = ({ onChange: pick }) => (
      <button onClick={() => pick({ type: 'set' }, new Date(2026, 0, 1, 7, 7))}>pick 7:07</button>
    )
    const stepper = <TimeStepper label="Start" value="08:45" onChange={onChange} />
    const calendar = { uses24hourClock: false, firstWeekday: 1 }
    const { rerender } = render(<App calendar={calendar}>{stepper}</App>)
    expect(names('button')).toEqual(['15 minutes earlier', '15 minutes later'])
    rerender(<App calendar={calendar} dateTimePicker={Picker}>{stepper}</App>)
    press('Choose, 8:45 am')
    press('pick 7:07')
    expect(onChange).toHaveBeenCalledWith('07:07')
  })

  it('adds up the week as it is typed, from the phone’s first day', () => {
    const Demo = () => {
      const [hours, setHours] = useState({ mon: 8, tue: 8, wed: 8, thu: 8, fri: 6, sat: 0, sun: 0 })
      return <WeekHours value={hours} onChange={setHours} />
    }
    render(<App calendar={{ uses24hourClock: null, firstWeekday: 1 }}><Demo /></App>)
    expect(names('textbox')[0]).toBe('Sunday, hours')
    const friday = screen.getByRole<HTMLInputElement>('textbox', { name: 'Friday, hours' })
    fireEvent.focus(friday)
    fireEvent.change(friday, { target: { value: '7.' } })
    expect(friday.value).toBe('7.')
    fireEvent.change(friday, { target: { value: '7,5' } })
    expect(screen.getByText('39.5 h a week')).toBeTruthy()
    fireEvent.change(friday, { target: { value: '30' } })
    expect(friday.value).toBe('24')
    fireEvent.change(friday, { target: { value: 'x' } })
    expect(friday.value).toBe('24')
  })
})
