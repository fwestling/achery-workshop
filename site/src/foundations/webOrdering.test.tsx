// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Field, NotReady, RadioList, ReorderList, ToastProvider, type ReorderGroup, type ReorderListProps } from 'achery-ui'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ROW = 50
/** jsdom lays nothing out, so each line of a list is given a place of its own, one under another. */
const layOut = () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const i = Array.from(document.querySelectorAll('[data-line]')).indexOf(this)
    const top = i < 0 ? 0 : i * ROW
    return { top, bottom: top + ROW, height: ROW, left: 0, right: 300, width: 300, x: 0, y: top, toJSON: () => '' }
  })
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('CSS', { escape: (text: string) => text })
  Element.prototype.scrollIntoView ??= () => {}
  Element.prototype.hasPointerCapture ??= () => false
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const order = () => screen.getAllByRole('button', { name: /^Move / }).map((each) => each.getAttribute('aria-label')!.slice(5)).join('')
const nothing = () => {}

const GROUPS: ReorderGroup[] = [
  { title: 'Morning', items: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] },
  { title: 'Afternoon', items: [{ id: 'c', title: 'C' }, { id: 'd', title: 'D' }] },
]
const List = (props: Partial<ReorderListProps>) => (
  <ToastProvider><ReorderList title="Reorder tasks" groups={GROUPS} onMove={nothing} onDone={nothing} {...props} /></ToastProvider>
)
const choose = async (handle: string, step: string) => {
  fireEvent.keyDown(button(handle), { key: 'Enter' })
  fireEvent.click(await screen.findByRole('menuitem', { name: step }))
}
const pointer = (node: Element, type: 'pointerDown' | 'pointerMove' | 'pointerUp', clientY: number) =>
  fireEvent[type](node, { clientY, button: 0, isPrimary: true, pointerId: 1 })
/** Lines are 50px each: Morning, A, B, Afternoon, C, D. */
const drag = (handle: string, from: number, to: number) => {
  const node = button(handle)
  pointer(node, 'pointerDown', from)
  pointer(node, 'pointerMove', to)
  return node
}

describe('ReorderList', () => {
  it('moves a row from its menu, and gives the group’s new order', async () => {
    const onMove = vi.fn()
    render(<List onMove={onMove} />)
    await choose('Move A', 'Move down')
    expect(order()).toBe('BACD')
    await waitFor(() => expect(onMove).toHaveBeenCalledWith('a', { group: 0, index: 1 }, ['b', 'a']))
    expect(screen.getByRole('status').textContent).toBe('A, 2 of 2')
  })

  it('moves a row into the next group, and keeps focus on its handle', async () => {
    const onMove = vi.fn()
    render(<List onMove={onMove} />)
    await choose('Move B', 'Move down')
    expect(order()).toBe('ABCD')
    expect(within(screen.getAllByRole('list')[1]!).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByRole('status').textContent).toBe('B, 1 of 3 in Afternoon')
    await waitFor(() => expect(onMove).toHaveBeenCalledWith('b', { group: 1, index: 0 }, ['b', 'c', 'd']))
    await waitFor(() => expect(document.activeElement).toBe(button('Move B')))
  })

  it('offers only the moves that would do something', async () => {
    render(<List acrossGroups={false} />)
    fireEvent.keyDown(button('Move A'), { key: 'Enter' })
    expect((await screen.findAllByRole('menuitem')).map((item) => item.textContent)).toEqual(['Move down', 'Move to bottom'])
  })

  it('opens the menu from a press, and not from a drag', async () => {
    layOut()
    render(<List />)
    const node = drag('Move A', 75, 130)
    pointer(node, 'pointerUp', 130)
    fireEvent.click(node)
    expect(order()).toBe('BACD')
    expect(screen.queryByRole('menu')).toBeNull()

    const again = button('Move A')
    pointer(again, 'pointerDown', 130)
    pointer(again, 'pointerMove', 132)
    pointer(again, 'pointerUp', 132)
    expect(screen.queryByRole('menu')).toBeNull()
    fireEvent.click(again)
    expect(await screen.findByRole('menu')).toBeTruthy()
  })

  it('drags a row into another group, or keeps it in its own', async () => {
    layOut()
    const onMove = vi.fn()
    const { rerender } = render(<List onMove={onMove} acrossGroups={false} />)
    pointer(drag('Move A', 75, 280), 'pointerUp', 280)
    await waitFor(() => expect(onMove).toHaveBeenLastCalledWith('a', { group: 0, index: 1 }, ['b', 'a']))
    rerender(<List onMove={onMove} />)
    // B, A, C, D now. C is at 225.
    pointer(drag('Move C', 225, 70), 'pointerUp', 70)
    await waitFor(() => expect(onMove).toHaveBeenLastCalledWith('c', { group: 0, index: 0 }, ['c', 'b', 'a']))
  })

  it('puts a dragged row back on Escape, which closes nothing else', () => {
    layOut()
    const onMove = vi.fn()
    const outer = vi.fn()
    document.addEventListener('keydown', outer)
    render(<List onMove={onMove} />)
    const node = drag('Move A', 75, 130)
    fireEvent.keyDown(node, { key: 'Escape' })
    pointer(node, 'pointerUp', 130)
    document.removeEventListener('keydown', outer)
    expect(order()).toBe('ABCD')
    expect(onMove).not.toHaveBeenCalled()
    expect(outer).not.toHaveBeenCalled()
    expect(document.querySelector<HTMLElement>('[style*="transform"]')).toBeNull()
  })

  it('puts a row back when it can’t be saved, and says so', async () => {
    render(<List onMove={() => Promise.reject(new Error('offline'))} />)
    await choose('Move A', 'Move down')
    expect(await screen.findByText('Couldn’t move “A”. It’s back where it was.')).toBeTruthy()
    expect(order()).toBe('ABCD')
  })

  it('is one section under its own title when there are no groups', () => {
    const onDone = vi.fn()
    render(<List groups={[{ items: GROUPS[0]!.items }]} onDone={onDone} />)
    expect(screen.getAllByRole('heading').map((each) => each.textContent)).toEqual(['Reorder tasks'])
    fireEvent.click(button('Done'))
    expect(onDone).toHaveBeenCalled()
  })

  it('has nothing to move in a group of one that stays in its group', () => {
    render(<List groups={[{ items: [{ id: 'a', title: 'A' }] }]} />)
    expect(button('Move A').hasAttribute('disabled')).toBe(true)
  })
})

describe('RadioList', () => {
  const OPTIONS = [
    { value: 'link', label: 'Anyone with the link' },
    { value: 'named', label: 'People I choose', detail: 'They sign in to open it.', aside: <a href="#who">Who?</a> },
  ]
  const Ask = ({ error }: { error?: string }) => {
    const [value, setValue] = useState<string | null>(null)
    return <Field label="Who can see it" hint="You can change it later." {...(error && { error })}><RadioList options={OPTIONS} value={value} onChange={setValue} /></Field>
  }

  it('takes its question, hint and error from the field', () => {
    render(<Ask error="Choose one." />)
    const group = screen.getByRole('radiogroup', { name: 'Who can see it' })
    expect(group.getAttribute('aria-invalid')).toBe('true')
    const described = group.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent)
    expect(described).toEqual(['Choose one.', 'You can change it later.'])
  })

  it('names each answer by its label alone, and describes it with its detail', () => {
    render(<Ask />)
    const named = screen.getByRole('radio', { name: 'People I choose' })
    expect(document.getElementById(named.getAttribute('aria-describedby')!)?.textContent).toBe('They sign in to open it.')
    fireEvent.click(screen.getByRole('link', { name: 'Who?' }))
    expect((named as HTMLInputElement).checked).toBe(false)
    fireEvent.click(screen.getByText('They sign in to open it.'))
    expect((named as HTMLInputElement).checked).toBe(true)
  })
})

describe('NotReady', () => {
  const offline = () => vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)

  it('loads under the page’s title', () => {
    render(<NotReady title="My lists" what="your lists" onRetry={async () => {}} />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('My lists')
    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy()
  })

  it('says what failed and why, and loads it again', async () => {
    const onRetry = vi.fn(async () => {})
    const { rerender } = render(<NotReady what="your lists" failed onRetry={onRetry} />)
    expect(screen.getByRole('alert').textContent).toContain('Couldn’t load your lists')
    expect(screen.getByRole('alert').textContent).toContain('Something went wrong.')
    rerender(<NotReady what="your lists" failed reason="server" onRetry={onRetry} />)
    expect(screen.getByRole('alert').textContent).toContain('The server isn’t answering.')
    await act(async () => { fireEvent.click(button('Retry')) })
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('says when it’s offline, and waits for the connection before loading again', async () => {
    const connection = offline()
    const onRetry = vi.fn(async () => {})
    render(<NotReady what="your lists" failed reason="server" onRetry={onRetry} />)
    expect(screen.getByRole('alert').textContent).toContain('You’re offline.')
    await act(async () => { fireEvent.click(button('Retry')) })
    expect(onRetry).not.toHaveBeenCalled()
    await waitFor(() => expect(button('Retry')).toBeTruthy())
    connection.mockReturnValue(true)
    await act(async () => { fireEvent(window, new Event('online')) })
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('offers a way back from something that has gone', () => {
    render(<NotReady what="this list" failed onRetry={async () => {}} gone={{ title: 'This list isn’t here any more', hint: 'It was deleted.', back: { label: 'Back to My lists', href: '/lists' } }} />)
    expect(screen.getByRole('link', { name: 'Back to My lists' }).getAttribute('href')).toBe('/lists')
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull()
  })

  it('fits in one section', () => {
    render(<NotReady section what="the comments" failed onRetry={async () => {}} />)
    expect(screen.getByRole('alert').textContent).toContain('Couldn’t load the comments.')
  })
})
