// @vitest-environment jsdom

import { readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cleanup, render, screen } from '@testing-library/react'
import { CardGrid, SidePanel, useIsDesktop } from 'achery-ui'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BELOW_DESKTOP } from '../../../src/theme/breakpoints'
import { fits, rem } from '../../../src/theme/rem'

// Text follows the size a person sets in their browser, which a font size in px ignores. So do the widths of what holds
// text, and the breakpoints.

const src = resolve(dirname(fileURLToPath(import.meta.url)), '../../../src')
const styles = (readdirSync(src, { recursive: true }) as string[])
  .filter((file) => file.endsWith('.css.ts') && !file.startsWith('native'))
  .map((file) => ({ file, text: readFileSync(`${src}/${file}`, 'utf8') }))

/** Initials inside a square of a fixed size. */
const IN_A_SQUARE: Record<string, number> = {
  'components/AppBar/AppBar.css.ts': 1,
  'components/AppShell/AppShell.css.ts': 1,
  'components/Avatar/Avatar.css.ts': 3,
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('text size', () => {
  it('has no font size in px, except in a fixed square', () => {
    const found = Object.fromEntries(
      styles.map(({ file, text }) => [file, text.match(/fontSize: *(['"`][\d.]+px|[\d.]+[,\s}])/g)?.length ?? 0] as const).filter(([, count]) => count > 0),
    )
    expect(found).toEqual(IN_A_SQUARE)
  })

  it('has no breakpoint in px', () => {
    expect(styles.filter(({ text }) => /\((min|max)-width: *[\d.]+px/.test(text)).map(({ file }) => file)).toEqual([])
    expect(readFileSync(`${src}/theme/breakpoints.ts`, 'utf8')).not.toMatch(/width: \$\{[^}]*\}px/)
  })

  it('leaves the size on <html> to the person: every rem is worked out from it', () => {
    const global = styles.find(({ file }) => file === 'theme/global.css.ts')!.text
    for (const [rule] of global.matchAll(/globalStyle\('[^']*\[data-achery-root\]'[\s\S]*?\n\}\)/g)) expect(rule).not.toMatch(/fontSize/)
    expect(global).toMatch(/:where\(:not\(html\)\)/)
  })

  it('writes the design’s px as rem, and lets a control grow past its height', () => {
    expect(rem(14)).toBe('0.875rem')
    expect(rem('13px')).toBe('0.8125rem')
    expect(fits(36, 22)).toBe('max(36px, 1.375rem)')
  })

  it('sizes panels and cards with the text, and photos without', () => {
    render(<SidePanel title="Details" width={400}>Body</SidePanel>)
    expect(screen.getByText('Body').closest('aside')!.style.width).toBe('25rem')
    const least = (ui: React.ReactElement) => (render(ui).container.firstElementChild as HTMLElement).style.getPropertyValue('--achery-card-min')
    expect(least(<CardGrid minWidth={240}>a</CardGrid>)).toBe('15rem')
    expect(least(<CardGrid photos minWidth={140}>a</CardGrid>)).toBe('140px')
  })

  it('changes `useIsDesktop` where the sidebar changes', () => {
    const asked: string[] = []
    vi.stubGlobal('matchMedia', (query: string) => { asked.push(query); return { matches: true, addEventListener() {}, removeEventListener() {} } })
    const Probe = () => <>{useIsDesktop() ? 'desktop' : 'phone'}</>
    render(<Probe />)
    expect(asked[0]).toBe('(min-width: 48em)')
    expect(Number(/([\d.]+)em/.exec(BELOW_DESKTOP)![1])).toBeLessThan(48)
  })
})
