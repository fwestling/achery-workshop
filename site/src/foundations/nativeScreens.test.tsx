// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useState, type ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { AccessibilityInfo } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import {
  AccentPicker, ConsentPrompt, DeleteAccount, DetailSummary, ListRow, NativeThemeProvider, Screen, ScreenProvider, Section,
  SegmentedControl, SignInScreen, ThemeChoice, ToastProvider, type DeleteAccountProps, type ScreenProviderProps, type SignInScreenProps,
} from 'achery-ui/native'
import { accentColors, pickableAccents, type AccentColor } from 'achery-ui/tokens'
import type { ThemeMode } from '../../../src/types/theme'

const nothing = () => {}
const insets = { top: 50, right: 0, bottom: 34, left: 0 }
const App = ({ children, accent, ...settings }: Partial<ScreenProviderProps> & { children: ReactNode; accent?: AccentColor }) => (
  <SafeAreaInsetsContext.Provider value={insets}>
    <NativeThemeProvider defaultMode="light" {...(accent && { defaultAccent: accent })}>
      <ToastProvider>
        <ScreenProvider onBack={nothing} {...settings}>{children}</ScreenProvider>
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
  await vi.advanceTimersByTimeAsync(2000)
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const press = (name: string | RegExp) => fireEvent.click(button(name))
const names = (role: string) => screen.queryAllByRole(role).map((el) => el.getAttribute('aria-label') ?? el.textContent)
const chosen = () => screen.getAllByRole('radio').filter((el) => el.getAttribute('aria-checked') === 'true').map((el) => el.getAttribute('aria-label') ?? el.textContent)

describe('ThemeChoice (native)', () => {
  it('is a radio group named Theme, in the same order everywhere', () => {
    const Demo = () => {
      const [mode, setMode] = useState<ThemeMode>('system')
      return <ThemeChoice value={mode} onChange={setMode} />
    }
    render(<App><Demo /></App>)
    expect(names('radiogroup')).toEqual(['Theme'])
    expect(names('radio')).toEqual(['Light', 'System', 'Dark'])
    expect(chosen()).toEqual(['System'])
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    expect(chosen()).toEqual(['Dark'])
  })

  it('leaves a SegmentedControl without a label as tabs', () => {
    render(<App><SegmentedControl options={[{ value: 'a', label: 'Week' }, { value: 'b', label: 'Month' }]} value="a" onChange={nothing} /></App>)
    expect(names('tab')).toEqual(['Week', 'Month'])
    expect(names('radio')).toEqual([])
  })
})

describe('AccentPicker (native)', () => {
  const Demo = ({ start, onChange = nothing }: { start: AccentColor; onChange?: (accent: AccentColor) => void }) => {
    const [accent, setAccent] = useState(start)
    return <AccentPicker value={accent} onChange={(next) => { setAccent(next); onChange(next) }} />
  }

  it('offers the eleven by name, applies a choice at once and stays open', async () => {
    const onChange = vi.fn()
    render(<App><Demo start="fern" onChange={onChange} /></App>)
    press(/Accent.*Fern/)
    await wait(500)
    expect(screen.getAllByRole('radio')).toHaveLength(pickableAccents.length)
    expect(names('radio')).not.toContain('Rust')
    expect(chosen()).toEqual(['Fern'])
    fireEvent.click(screen.getByRole('radio', { name: 'Plum' }))
    expect(onChange).toHaveBeenCalledWith('plum')
    await wait(500)
    expect(chosen()).toEqual(['Plum'])
  })

  it('keeps an accent that is no longer offered, and reads olive as moss', async () => {
    const { unmount } = render(<App><Demo start="rust" /></App>)
    press(/Accent.*Rust/)
    await wait(500)
    expect(chosen()).toEqual([])
    unmount()
    render(<App><Demo start="olive" /></App>)
    press(/Accent.*Moss/)
    await wait(500)
    expect(chosen()).toEqual(['Moss'])
  })
})

describe('ConsentPrompt (native)', () => {
  const ask = (onChoose: (share: boolean) => void) =>
    render(<App><ConsentPrompt appName="Linkage" covers="the pages you open" neverSent="Your lists are never sent." onChoose={onChoose} /></App>)

  it('has two answers and no way to close it without one', async () => {
    const onChoose = vi.fn()
    ask(onChoose)
    await wait(500)
    expect(names('button')).toEqual(['Don’t share', 'Share'])
    expect(screen.getByText('It helps improve Linkage, and covers the pages you open.')).toBeTruthy()
    press('Share')
    fireEvent.keyUp(document, { key: 'Escape' })
    await wait(500)
    expect(onChoose.mock.calls).toEqual([[true]])
  })

  it('takes Back as Don’t share', async () => {
    const onChoose = vi.fn()
    ask(onChoose)
    await wait(500)
    fireEvent.keyUp(document, { key: 'Escape' })
    await wait(500)
    expect(onChoose.mock.calls).toEqual([[false]])
  })
})

describe('DeleteAccount (native)', () => {
  const show = (props: Partial<DeleteAccountProps> = {}, settings: Partial<ScreenProviderProps> = {}) => {
    const onDelete = vi.fn(async () => {})
    render(<App {...settings}><DeleteAccount goes={['Your 6 lists']} stays={['Your Achery sign-in']} onDelete={onDelete} {...props} /></App>)
    return onDelete
  }
  const type = (text: string) => fireEvent.change(screen.getByRole('textbox'), { target: { value: text } })

  it('says what is missing instead of greying the button out, and takes any capitals', async () => {
    const onDelete = show()
    expect(button('Delete account').getAttribute('aria-disabled')).not.toBe('true')
    press('Delete account')
    await wait(0)
    expect(onDelete).not.toHaveBeenCalled()
    expect(screen.getByText('Type DELETE to confirm.')).toBeTruthy()
    type(' Delete ')
    expect(screen.queryByText('Type DELETE to confirm.')).toBeNull()
    press('Delete account')
    await wait(0)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('deletes once however often it is pressed, and can be tried again after failing', async () => {
    let fail = (_: Error) => {}
    const onDelete = vi.fn(() => new Promise<void>((_, reject) => { fail = reject }))
    show({ onDelete })
    type('DELETE')
    press('Delete account')
    press('Delete account')
    await wait(0)
    expect(onDelete).toHaveBeenCalledTimes(1)
    fail(new Error('503'))
    await wait(500)
    expect(screen.getByText('Couldn’t delete your account. Nothing was deleted.')).toBeTruthy()
    expect(screen.queryByText(/503/)).toBeNull()
    press('Try again')
    await wait(0)
    expect(onDelete).toHaveBeenCalledTimes(2)
  })

  it('explains itself without a connection, even in an app that keeps changes for later', async () => {
    const onDelete = show({}, { online: false, offline: 'edits' })
    type('DELETE')
    press('Delete account')
    await wait(500)
    expect(onDelete).not.toHaveBeenCalled()
    expect(screen.getByText('You’re offline. Deleting your account needs a connection.')).toBeTruthy()
  })

  it('has no way to delete while someone has to take over first', () => {
    const onPress = vi.fn()
    show({ blocked: { reason: 'You run the Okafor household.', action: { label: 'Choose who runs it', onPress } } })
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Delete account' })).toBeNull()
    press('Choose who runs it')
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('offers a copy only when the app can make one, and says when that fails', async () => {
    show()
    expect(screen.queryByText('Before you go')).toBeNull()
    cleanup()
    show({ onExport: () => Promise.reject(new Error('disk')), exportDetail: 'Lists, as a CSV file' })
    expect(screen.getByText('Lists, as a CSV file')).toBeTruthy()
    press(/Download a copy/)
    await wait(0)
    expect(screen.getByText('Couldn’t make a copy. Try again in a moment.')).toBeTruthy()
  })
})

describe('SignInScreen (native)', () => {
  const show = (props: Partial<SignInScreenProps> = {}, settings: Parameters<typeof App>[0] | object = {}) =>
    render(<App {...settings}><SignInScreen glyph="gift" name="Linkage" pitch="Wishlists." onSignIn={async () => 'done'} {...props} /></App>)

  it('says nothing when the sign-in page is closed', async () => {
    let close = (_: 'cancelled') => {}
    show({ onSignIn: () => new Promise((resolve) => { close = resolve }) })
    press('Sign in')
    await wait(0)
    expect(button('Waiting for sign-in…')).toBeTruthy()
    close('cancelled')
    await wait(0)
    expect(names('button')).toEqual(['Sign in'])
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('stays busy once it is done, until the app opens', async () => {
    show()
    press('Sign in')
    await wait(1000)
    expect(button('Waiting for sign-in…')).toBeTruthy()
  })

  it('forgets an attempt that was cancelled here, however it ends', async () => {
    let fail = (_: Error) => {}
    const onCancel = vi.fn()
    show({ onCancel, onSignIn: () => new Promise((_, reject) => { fail = reject }) })
    press('Sign in')
    await wait(0)
    press('Cancel')
    expect(onCancel).toHaveBeenCalledTimes(1)
    fail(new Error('late'))
    await wait(500)
    expect(names('button')).toEqual(['Sign in'])
    expect(screen.queryByText(/Couldn’t sign in/)).toBeNull()
  })

  it('says why it failed, without the raw error', async () => {
    show({ onSignIn: () => Promise.reject(new Error('503')), failedMessage: 'Couldn’t sign in. The server isn’t answering.' })
    press('Sign in')
    await wait(500)
    expect(screen.getByText('Couldn’t sign in. The server isn’t answering.')).toBeTruthy()
    expect(screen.queryByText(/503/)).toBeNull()
    expect(names('button')).toEqual(['Try again'])
  })

  it('doesn’t open the sign-in page without a connection', async () => {
    const onSignIn = vi.fn(async () => 'done' as const)
    show({ onSignIn }, { online: false })
    press('Sign in')
    await wait(500)
    expect(onSignIn).not.toHaveBeenCalled()
    expect(screen.getByText(/You’re offline, and signing in needs a connection/)).toBeTruthy()
  })

  it('is ink in a rust app, because solid red means delete', () => {
    const colour = () => getComputedStyle(button('Sign in')).backgroundColor
    const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`
    show({}, { accent: 'plum' })
    expect(colour()).toContain(rgb(accentColors.plum.main).slice(4, -1))
    cleanup()
    show({}, { accent: 'rust' })
    expect(colour()).not.toContain(rgb(accentColors.rust.main).slice(4, -1))
  })
})

describe('DetailSummary (native)', () => {
  it('joins its facts, and adds nothing for what is missing', () => {
    render(<App><DetailSummary status={{ label: 'Shared' }} facts={['24 December', '4 items']} /></App>)
    expect(screen.getByText('24 December · 4 items')).toBeTruthy()
    expect(names('button')).toEqual([])
    expect(names('heading')).toEqual([])
  })

  it('offers Show more only when text was cut', async () => {
    // react-native-web measures with this, and jsdom lays nothing out: clamped text is four lines, the rest six
    const observers: { callback: ResizeObserverCallback; el: Element }[] = []
    vi.stubGlobal('ResizeObserver', class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(el: Element) { observers.push({ callback: this.callback, el }) }
      unobserve() {}
      disconnect() {}
    })
    let full = 144
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return this.style.webkitLineClamp || this.style.getPropertyValue('-webkit-line-clamp') ? Math.min(96, full) : full
    })
    const layOut = async () => {
      observers.splice(0).forEach(({ callback, el }) => act(() => callback([{ target: el } as ResizeObserverEntry], {} as ResizeObserver)))
      await wait(50)
    }
    render(<App><DetailSummary facts={[]} text="Long." /></App>)
    await layOut()
    expect(names('button').concat(names('link'))).toEqual(['Show more'])
    fireEvent.click(screen.getByText('Show more'))
    await wait(0)
    expect(screen.queryByText('Show more')).toBeNull()
    cleanup()
    full = 48
    render(<App><DetailSummary facts={[]} text="Short." /></App>)
    await layOut()
    expect(screen.queryByText('Show more')).toBeNull()
  })

  it('opens its picture full screen, and closes it', async () => {
    render(<App><DetailSummary image={{ uri: 'fern.png' }} title="Ferns" facts={[]} /></App>)
    fireEvent.click(screen.getByLabelText('Picture of Ferns'))
    await wait(500)
    press('Close picture')
    await wait(500)
    expect(screen.queryByRole('button', { name: 'Close picture' })).toBeNull()
  })
})

describe('what the new parts changed in the old ones', () => {
  it('gives a pinned delete button the trash glyph, and no other', () => {
    const glyphs = () => within(button('Go')).queryAllByRole('img', { hidden: true }).length + button('Go').querySelectorAll('svg').length
    render(<App><Screen variant="pushed" title="A" pinned={{ label: 'Go', onPress: nothing }} /></App>)
    expect(glyphs()).toBe(0)
    cleanup()
    render(<App><Screen variant="pushed" title="A" pinned={{ label: 'Go', onPress: nothing, tone: 'danger' }} /></App>)
    expect(glyphs()).toBeGreaterThan(0)
  })

  it('hands a ListRow’s ref to whoever asks', () => {
    const ref = { current: null }
    render(<App><Section title="A"><ListRow ref={ref} title="Row" onPress={nothing} /></Section></App>)
    expect(ref.current).toBe(button('Row'))
  })
})
