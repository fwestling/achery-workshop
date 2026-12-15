import { describe, expect, it } from 'vitest'
import { lightTokens } from 'achery-ui/tokens'
import { checks, SEMANTIC_GROUPS, shownSemanticKeys } from './colourRoles'

// The metals' raw steps (gold, silverDeep…) are shown on the Metals page instead
const METAL_STEP = /^(gold|silver)/

describe('semantic colour page', () => {
  it('shows every semantic token achery-ui defines', () => {
    const missing = Object.keys(lightTokens).filter((k) => !METAL_STEP.test(k) && !shownSemanticKeys.includes(k))
    expect(missing).toEqual([])
  })

  it('reports fg on bg as AAA in both themes', () => {
    const fg = SEMANTIC_GROUPS.flatMap((g) => g.tokens).find((t) => t.key === 'fg')!
    for (const theme of ['light', 'dark'] as const) {
      const onBg = checks('fg', fg.role, theme).find((c) => c.against === 'on bg')!
      expect(onBg.rating).toBe('AAA')
    }
  })
})
