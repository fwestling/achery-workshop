// @vitest-environment jsdom
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { AcheryProvider } from 'achery-ui'
import type { ComponentProps } from 'react'

// jsdom has no matchMedia, which the provider reads for 'system', and Node's own localStorage global (unset
// without a flag) hides jsdom's
beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  })
  window.matchMedia = ((query: string) => ({
    matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const html = () => ({ ...document.documentElement.dataset })
const app = (props: Partial<ComponentProps<typeof AcheryProvider>>) => (
  <StrictMode>
    <AcheryProvider defaultTheme="light" defaultAccent="terracotta" {...props}>App</AcheryProvider>
  </StrictMode>
)

describe('AcheryProvider in StrictMode', () => {
  it('keeps the saved theme and accent on load', () => {
    localStorage.setItem('achery-theme-mode', 'dark')
    localStorage.setItem('achery-accent', 'moss')
    render(app({}))
    expect(html()).toMatchObject({ theme: 'dark', accent: 'moss' })
  })

  it('follows a default that changes, leaving the others as the visitor set them', () => {
    localStorage.setItem('achery-theme-mode', 'dark')
    const { rerender } = render(app({}))
    rerender(app({ defaultAccent: 'plum' }))
    expect(html()).toMatchObject({ theme: 'dark', accent: 'plum' })
    rerender(app({ defaultAccent: 'plum', defaultTheme: 'system' }))
    expect(html()).toMatchObject({ theme: 'dark' })
    rerender(app({ defaultAccent: 'plum', defaultTheme: 'light' }))
    expect(html()).toMatchObject({ theme: 'light', accent: 'plum' })
  })
})
