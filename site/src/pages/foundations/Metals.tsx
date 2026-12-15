import { Body, Button, Card } from 'achery-ui'
import { accentColorNames, accentMetal, metalColors, metalNames, type AccentColor, type Metal } from 'achery-ui/tokens'
import { PageIntro } from '../../components/Prose'
import { Chip } from '../../components/Swatch'
import { ThemeScope } from '../../components/ThemeScope'

// Copper is an accent only for old stored preferences (deprecated), so it isn't listed as a pairing
const pairedWith = (metal: Metal): AccentColor[] =>
  accentColorNames.filter((a) => accentMetal[a] === metal && a !== 'copper' && a !== 'olive')

export const Metals = () => (
  <>
    <PageIntro title="Metals">
      <p>
        A project has one metal: gold, silver or copper. It is decoration only, for hairlines, rules,
        ornament and the occasion card's trim. Never text, fills, control borders or focus rings: none of
        them hold the contrast those need.
      </p>
      <p>
        The metal follows the accent unless you set it: <code>{'<AcheryProvider metal="…">'}</code> (or{' '}
        <code>NativeThemeProvider</code>). It reaches CSS as <code>--achery-color-metal</code> and native as{' '}
        <code>tokens.metal</code>: the deep step on paper, the base step in dark mode. Previews follow the
        site's light/dark setting.
      </p>
    </PageIntro>

    {metalNames.map((metal) => (
      <section key={metal} aria-labelledby={`metal-${metal}`}>
        <h2 id={`metal-${metal}`}>
          {metal[0]!.toUpperCase() + metal.slice(1)}{' '}
          <span className="h-aside">with {pairedWith(metal).join(', ')}</span>
        </h2>
        <div className="metal-row">
          <ThemeScope accent={pairedWith(metal)[0] ?? 'terracotta'} metal={metal} className="metal-row__preview">
            <Card
              variant="occasion"
              title="Close the month"
              footer={
                <Button size="sm" variant="accent">
                  Seal the ledger
                </Button>
              }
            >
              <Body>File this month's entries to the archive.</Body>
            </Card>
          </ThemeScope>
          <ul className="palette-grid palette-grid--compact">
            {(['light', 'dark'] as const).map((mode) => (
              <li key={mode} className="palette-card">
                <Chip colour={metalColors[metal][mode]} size="lg" />
                <div className="palette-card__text">
                  <code className="palette-card__name">{mode === 'light' ? 'On paper' : 'Dark mode'}</code>
                  <code className="palette-card__hex">{metalColors[metal][mode]}</code>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    ))}
  </>
)
