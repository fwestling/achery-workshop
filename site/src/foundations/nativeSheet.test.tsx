// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { AccessibilityInfo, Animated } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { BottomSheet, NativeThemeProvider, resolveFont, SheetRow, Text } from 'achery-ui/native'
import { palette } from 'achery-ui/tokens'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`

describe('SheetRow (native)', () => {
  it('reads as one button, with its detail and value', () => {
    render(<SheetRow label="Sort by" detail="For this list" value="Name" glyph="edit" onPress={() => {}} />)
    const row = screen.getByRole('button')
    expect(row.textContent).toBe('Sort byFor this listName')
    expect(row.hasAttribute('aria-checked')).toBe(false)
  })

  it('reads as a radio button, chosen or not, when checked is given', () => {
    render(
      <>
        <SheetRow label="Name" checked onPress={() => {}} />
        <SheetRow label="Date" checked={false} onPress={() => {}} />
      </>,
    )
    expect(screen.getByRole('radio', { name: 'Name' }).getAttribute('aria-checked')).toBe('true')
    expect(screen.getByRole('radio', { name: 'Date' }).getAttribute('aria-checked')).toBe('false')
  })
})

describe('BottomSheet (native)', () => {
  const insets = { top: 0, right: 0, bottom: 0, left: 0 }
  const sheet = (open: boolean) => (
    <SafeAreaProvider initialMetrics={{ insets, frame: { x: 0, y: 0, width: 400, height: 800 } }}>
      <NativeThemeProvider defaultMode="dark">
        <BottomSheet open={open} onClose={() => {}} title="Recipe"><SheetRow label="Edit" onPress={() => {}} /></BottomSheet>
      </NativeThemeProvider>
    </SafeAreaProvider>
  )
  // The library subscribes once, when the first component asks
  let setReduceMotion: (on: boolean) => void = () => {}
  const openSheet = async (reduceMotion: boolean) => {
    // jsdom has no matchMedia, and without it react-native-web answers true
    vi.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
    vi.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((_: string, handler: (on: boolean) => void) => {
      setReduceMotion = handler
      return { remove: () => {} }
    }) as unknown as typeof AccessibilityInfo.addEventListener)
    const { rerender } = render(sheet(false))
    await act(async () => setReduceMotion(reduceMotion))
    // Under test react-native-web finishes animations at once, so whether one started is what tells the two apart
    const animated = vi.spyOn(Animated, 'parallel')
    await act(async () => rerender(sheet(true)))
    const scrim = [...document.querySelectorAll<HTMLElement>('[style*="opacity"]')].find(
      (el) => getComputedStyle(el).backgroundColor === rgb(palette.inkDeep),
    )
    return { animated: animated.mock.calls.length > 0, scrim: scrim?.style.opacity }
  }

  it('slides in over ink-deep at 60%, in dark too', async () => {
    expect(await openSheet(false)).toEqual({ animated: true, scrim: '0.6' })
  })

  it('appears in place with Reduce Motion', async () => {
    expect(await openSheet(true)).toEqual({ animated: false, scrim: '0.6' })
  })
})

describe('resolveFont (native)', () => {
  it('warns once, naming a weight missing from fonts', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const fonts = { body: { regular: 'SpaceGrotesk_400Regular' } }
    expect(resolveFont(fonts, 'body', 'regular')).toEqual({ fontFamily: 'SpaceGrotesk_400Regular' })
    expect(warn).not.toHaveBeenCalled()
    resolveFont(fonts, 'body', 'semibold')
    resolveFont(fonts, 'body', 'semibold')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]![0]).toContain('body.semibold')
  })

  it('says nothing when the app gives no fonts', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<NativeThemeProvider><Text variant="display">Title</Text></NativeThemeProvider>)
    expect(warn.mock.calls.filter(([m]) => String(m).includes('NativeThemeProvider'))).toEqual([])
  })
})
