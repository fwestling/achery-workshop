import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { accentColors, accentColorNames, darkTokens, lightTokens, metalColors, metalNames, pickableAccents } from 'achery-ui/tokens'
import { contrast } from './contrast'

// The December 2026 legibility pass, as checks. Contrast is measured on every ground a token sits on; the
// type rules are read straight from the component styles.

const THEMES = { light: lightTokens, dark: darkTokens } as const
const GROUNDS = ['bg', 'bg2', 'bgSunken', 'surface', 'surface2'] as const
const ON_ACCENTS = [
  ['terracotta', 'onTerracotta'], ['rust', 'onRust'], ['ochre', 'onOchre'], ['amber', 'onAmber'],
  ['blush', 'onBlush'], ['moss', 'onMoss'], ['fern', 'onFern'], ['verdigris', 'onVerdigris'],
  ['slate', 'onSlate'], ['woad', 'onWoad'], ['plum', 'onPlum'], ['mauve', 'onMauve'],
] as const

describe('Text tokens', () => {
  for (const [theme, t] of Object.entries(THEMES)) {
    for (const token of ['fg', 'fg2', 'fg3'] as const) {
      it.each(GROUNDS)(`${theme}: ${token} reads at 4.5:1 on %s`, (ground) => {
        expect(contrast(t[token], t[ground])).toBeGreaterThanOrEqual(4.5)
      })
    }

    it.each(GROUNDS)(`${theme}: a control border (border2) is 3:1 on %s`, (ground) => {
      expect(contrast(t.border2, t[ground])).toBeGreaterThanOrEqual(3)
    })

    it(`${theme}: the default accent's text reads at 4.5:1 on it`, () => {
      expect(contrast(t.accentFg, t.accent)).toBeGreaterThanOrEqual(4.5)
    })

    it(`${theme}: danger buttons' onDanger reads at 4.5:1 on dangerFill`, () => {
      expect(contrast(t.onDanger, t.dangerFill)).toBeGreaterThanOrEqual(4.5)
    })

    it(`${theme}: the selected segment (bg on fg) is well over 3:1`, () => {
      expect(contrast(t.bg, t.fg)).toBeGreaterThanOrEqual(4.5)
    })
  }
})

describe('Accent text', () => {
  it.each(accentColorNames)('%s: its text reads at 4.5:1 on its fill in both themes', (name) => {
    const a = accentColors[name]
    expect(contrast(a.fg, a.main)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(a.fgDark, a.light)).toBeGreaterThanOrEqual(4.5)
  })

  for (const [theme, t] of Object.entries(THEMES)) {
    it.each(ON_ACCENTS)(`${theme}: on-%s matches the accent table`, (family, token) => {
      const a = accentColors[family]
      expect(t[token]).toBe(theme === 'light' ? a.fg : a.fgDark)
    })
  }
})

describe('pickableAccents', () => {
  it('offers eleven accents, each a different colour, without rust, copper or olive', () => {
    expect(pickableAccents).toHaveLength(11)
    expect(new Set(pickableAccents.map((a) => accentColors[a].main)).size).toBe(11)
    for (const left of ['rust', 'copper', 'olive']) expect(pickableAccents).not.toContain(left)
  })
})

describe('Metals', () => {
  // Decoration only, but a hairline still has to be seen: 3:1 on the page in each theme
  it.each(metalNames)('%s reads at 3:1 on bg in both themes', (metal) => {
    expect(contrast(metalColors[metal].light, lightTokens.bg)).toBeGreaterThanOrEqual(3)
    expect(contrast(metalColors[metal].dark, darkTokens.bg)).toBeGreaterThanOrEqual(3)
  })
})

// --- Type rules, read from the web component styles ---

const srcDir = fileURLToPath(new URL('../../../src', import.meta.url))

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = `${dir}/${name}`
    return statSync(path).isDirectory() ? walk(path) : [path]
  })

const styleFiles = walk(`${srcDir}/components`)
  .concat(walk(`${srcDir}/theme`))
  .filter((f) => f.endsWith('.css.ts'))

describe('Type rules', () => {
  it.each(styleFiles.map((f) => [f.slice(srcDir.length + 1), f]))('%s sets no text below 12px', (_, file) => {
    const sizes = [...readFileSync(file, 'utf8').matchAll(/fontSize:\s*'?(\d+(?:\.\d+)?)(?:px)?'?/g)].map((m) =>
      Number(m[1]),
    )
    expect(sizes.filter((n) => n < 12)).toEqual([])
  })

  // fgMute is decoration only (rules, dividers, empty-state ornament): text and placeholders take fg3
  it.each(styleFiles.map((f) => [f.slice(srcDir.length + 1), f]))('%s sets no text in fgMute', (_, file) => {
    expect(readFileSync(file, 'utf8')).not.toMatch(/\bcolor:\s*vars\.color\.fgMute\b/)
  })

  it.each(['Text.tsx', 'Tabs.tsx', 'Input.tsx'])('native %s sets no text in fgMute', (file) => {
    const code = readFileSync(`${srcDir}/native/components/${file}`, 'utf8')
    expect(code).not.toMatch(/(?:muted|isActive)\s*\?\s*tokens\.fgMute|:\s*tokens\.fgMute\b|placeholderTextColor=\{tokens\.fgMute\}/)
  })

  // Uppercase is for eyebrows, table headers and status pills: never a button, tab, segmented control or menu
  it.each(['Button/Button.css.ts', 'Tabs/Tabs.css.ts', 'SegmentedControl/SegmentedControl.css.ts', 'Menu/Menu.css.ts'])(
    '%s never uppercases its label',
    (file) => {
      expect(readFileSync(`${srcDir}/components/${file}`, 'utf8')).not.toMatch(/uppercase/)
    },
  )
})
