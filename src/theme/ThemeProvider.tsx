import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react'
import type { ThemeContextValue, ThemeMode, ResolvedTheme, AccentColor, AccentDial, MaterialSignature, Metal, SurfaceOrigin } from '../types/theme'
import { accentColors, accentMetal } from '../tokens/accents'
import { AppBarSearchProvider } from '../context/AppBarSearchContext'

import './light.css'
import './dark.css'
import './accents.css'
import './dial.css'
import './material.css'
import './global.css'
import { useDeprecation, warnDeprecated } from '../utils/deprecate'

const STORAGE_KEY = 'achery-theme-mode'
const ACCENT_STORAGE_KEY = 'achery-accent'

const ThemeContext = createContext<ThemeContextValue | null>(null)

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function resolveTheme(mode: ThemeMode | string): ResolvedTheme {
  if (mode === 'light' || mode === 'dark') return mode
  return getSystemTheme()
}

function readStoredMode(fallback: ThemeMode): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  } catch {}
  return fallback
}

function readStoredAccent(fallback: AccentColor): AccentColor {
  try {
    const stored = localStorage.getItem(ACCENT_STORAGE_KEY)
    // An unknown stored accent (a renamed entry, another build) is ignored so the default stands
    if (stored && Object.prototype.hasOwnProperty.call(accentColors, stored)) return stored as AccentColor
  } catch {}
  return fallback
}

/** Props for the {@link AcheryProvider} component. */
export interface AcheryProviderProps {
  children: ReactNode
  /**
   * Initial colour-mode preference. Overridden by any persisted localStorage
   * value from a previous session.
   * @default 'system'
   */
  defaultTheme?: ThemeMode
  /**
   * Initial accent colour.
   * @default 'terracotta'
   */
  defaultAccent?: AccentColor
  /**
   * How loudly the accent runs across the working UI.
   * - `'underline'` — accent on links, focus, and active-tab underline only
   * - `'chrome'`    — accent threads the wiring: tabs, ticks, eyebrows, outlines
   * - `'surface'`   — one `.signature-surface` panel floods with accent (default for storefront/game products)
   * @default 'chrome'
   */
  defaultDial?: AccentDial
  /**
   * The project's metal: a decoration-only hairline colour for rules, ornament and the occasion card's trim.
   * Omit it to take the accent's pairing (`accentMetal`: warm accents silver, cool and deep ones gold,
   * verdigris and fern copper).
   */
  metal?: Metal
  /**
   * @deprecated Materials are retired (Dec 2026): use `<Card variant="occasion">` and `metal`.
   *
   * Hero material signature for contained, occasional objects (modals, dialogs, featured cards).
   * - `'none'`    — no material; objects use plain paper/ink
   * - `'leather'` — cordovan + gilt
   * - `'wood'`    — walnut + pewter
   * - `'copper'`  — oxidised copper + patina
   * @default 'none'
   */
  defaultMaterial?: MaterialSignature
  /**
   * Declares the design direction of this app — determines which adaptation
   * ladder governs component behaviour across surfaces.
   *
   * - `'web-first'`    — dense desk layout descended to phone via the disclosure ladder
   * - `'native-first'` — phone layout promoted to desk via the promotion ladder
   * - `'parity'`       — feature set agreed up front; neither ladder dominates
   * - `'native-only'`  — no web twin; Achery touch rules apply in full
   *
   * This prop does not drive CSS directly — `@media (pointer: coarse/fine)` and
   * component variants handle that. It is available via `useTheme().surfaceOrigin`
   * for components and app code that need to know the declared direction.
   *
   * @default 'web-first'
   */
  defaultSurfaceOrigin?: SurfaceOrigin
  /** className applied to the root `[data-achery-root]` div. */
  className?: string
  /** Inline styles applied to the root `[data-achery-root]` div. */
  style?: React.CSSProperties
}

/**
 * Root provider for the Achery design system. Must wrap any part of the tree
 * that uses Achery components.
 *
 * Responsibilities:
 * - Injects theme CSS (light, dark, accents, global reset) as side-effect imports
 * - Persists the colour-mode preference in `localStorage` under `'achery-theme-mode'`
 * - Supports `'system'` mode — resolves to light/dark based on `prefers-color-scheme`
 *   and updates live when the OS setting changes
 * - Renders a `[data-achery-root][data-theme][data-accent]` div that scopes all
 *   CSS custom properties
 * - Mirrors those attributes onto `<html>` so portaled content (Modal, Tooltip,
 *   Toast) inherits the same CSS vars outside the root div
 * - Provides {@link ThemeContext} for {@link useTheme}
 *
 * @example
 * ```tsx
 * import { AcheryProvider } from 'achery-ui'
 *
 * export default function App() {
 *   return (
 *     <AcheryProvider defaultTheme="system" defaultAccent="terracotta">
 *       <YourApp />
 *     </AcheryProvider>
 *   )
 * }
 * ```
 */
export function AcheryProvider({
  children,
  defaultTheme = 'system',
  defaultAccent = 'terracotta',
  defaultDial = 'chrome',
  defaultMaterial = 'none',
  metal: metalProp,
  defaultSurfaceOrigin = 'web-first',
  className,
  style,
}: AcheryProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(() => readStoredMode(defaultTheme))
  const [accent, setAccentState] = useState<AccentColor>(() => readStoredAccent(defaultAccent))
  const [dial, setDialState] = useState<AccentDial>(defaultDial)
  const [material, setMaterialState] = useState<MaterialSignature>(defaultMaterial)
  useDeprecation(defaultMaterial !== 'none', '`defaultMaterial` is deprecated (materials retired Dec 2026): drop it; `metal` follows the accent, or pass `metal`.')
  const [surfaceOrigin] = useState<SurfaceOrigin>(defaultSurfaceOrigin)
  const metal: Metal = metalProp ?? accentMetal[accent] ?? 'silver'
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolveTheme(readStoredMode(defaultTheme)))

  // The `default*` props are INITIAL values only — the persisted / user-set value
  // wins. These effects sync genuine *prop changes* (e.g. Storybook toolbar) but
  // must NOT clobber the stored preference on mount, so they skip the first run.
  const mounted = useRef(false)
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return }
    // 'system' is excluded — an explicit system default shouldn't override a
    // user's stored light/dark choice.
    if (defaultTheme === 'light' || defaultTheme === 'dark') {
      setModeState(defaultTheme)
      setResolvedTheme(resolveTheme(defaultTheme))
    }
    setAccentState(defaultAccent)
    setDialState(defaultDial)
    setMaterialState(defaultMaterial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultTheme, defaultAccent, defaultDial, defaultMaterial])

  const setTheme = useCallback((next: ThemeMode) => {
    setModeState(next)
    setResolvedTheme(resolveTheme(next))
    try { localStorage.setItem(STORAGE_KEY, next) } catch {}
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light')
  }, [resolvedTheme, setTheme])

  const setAccent = useCallback((next: AccentColor) => {
    setAccentState(next)
    try { localStorage.setItem(ACCENT_STORAGE_KEY, next) } catch {}
  }, [])
  const setDial = useCallback((next: AccentDial) => setDialState(next), [])
  const setMaterial = useCallback((next: MaterialSignature) => {
    warnDeprecated('`setMaterial` is deprecated (materials retired Dec 2026): use `metal` and the occasion card.')
    setMaterialState(next)
  }, [])

  // When mode is 'system', subscribe to OS preference changes
  useEffect(() => {
    if (mode !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent) => {
      setResolvedTheme(e.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', handler)
    // Sync immediately in case OS changed since mount
    setResolvedTheme(mq.matches ? 'dark' : 'light')
    return () => mq.removeEventListener('change', handler)
  }, [mode])

  // Mirror theme attrs onto <html> so portaled content (Modal, Tooltip, Toast)
  // inherits CSS vars even though they render outside [data-achery-root].
  useEffect(() => {
    const html = document.documentElement
    html.dataset['theme'] = resolvedTheme
    html.dataset['accent'] = accent
    html.dataset['dial'] = dial
    html.dataset['metal'] = metal
    if (material !== 'none') html.dataset['material'] = material
    else delete html.dataset['material']
    html.dataset['acheryRoot'] = ''
    return () => {
      delete html.dataset['theme']
      delete html.dataset['accent']
      delete html.dataset['dial']
      delete html.dataset['metal']
      delete html.dataset['material']
      delete html.dataset['acheryRoot']
    }
  }, [resolvedTheme, accent, dial, metal, material])

  return (
    <ThemeContext.Provider value={{ mode, theme: resolvedTheme, setTheme, toggleTheme, accent, setAccent, dial, setDial, material, setMaterial, metal, surfaceOrigin }}>
      <AppBarSearchProvider>
        <div
          data-achery-root=""
          data-theme={resolvedTheme}
          data-accent={accent}
          data-dial={dial}
          data-metal={metal}
          {...(material !== 'none' ? { 'data-material': material } : {})}
          className={className}
          style={style}
        >
          {children}
        </div>
      </AppBarSearchProvider>
    </ThemeContext.Provider>
  )
}

/**
 * Hook that returns the current theme state and setters from the nearest
 * {@link AcheryProvider}.
 *
 * @throws If called outside an `<AcheryProvider>`.
 *
 * @example
 * ```tsx
 * function ThemeToggle() {
 *   const { mode, setTheme } = useTheme()
 *   return (
 *     <div style={{ display: 'flex', gap: 8 }}>
 *       {(['light', 'system', 'dark'] as const).map(m => (
 *         <Button key={m} variant={mode === m ? 'accent' : 'secondary'} onClick={() => setTheme(m)}>
 *           {m}
 *         </Button>
 *       ))}
 *     </div>
 *   )
 * }
 * ```
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within <AcheryProvider>')
  return ctx
}

/** Raw React context — use {@link useTheme} in components instead. */
export { ThemeContext }
