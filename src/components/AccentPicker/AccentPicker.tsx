import * as RadixPopover from '@radix-ui/react-popover'
import { useRef, type KeyboardEvent } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { accentLabel, hueTextVar, hueVar } from '../../theme/hue'
import { pickableAccents } from '../../tokens/accents'
import type { AccentColor } from '../../types/theme'
import { ListRow } from '../ListRow/ListRow'
import * as styles from './AccentPicker.css'

/** Props for the {@link AccentPicker} component. */
export interface AccentPickerProps {
  /** `useTheme().accent`. */
  value: AccentColor
  /** `useTheme().setAccent`, which applies it at once. */
  onChange: (accent: AccentColor) => void
}

const COLUMNS = 4

/**
 * One row of settings that shows the accent, with a button that opens the eleven to choose from. Optional: only for an
 * app that lets people change it. It goes under `ThemeChoice`.
 *
 * Choosing takes effect at once and leaves the colours open, so they can compare. Someone who chose an accent that is no
 * longer offered, such as `rust`, keeps it.
 *
 * @example
 * ```tsx
 * const { accent, setAccent } = useTheme()
 * <AccentPicker value={accent} onChange={setAccent} />
 * ```
 */
export function AccentPicker({ value, onChange }: AccentPickerProps) {
  const groupRef = useRef<HTMLDivElement>(null)
  // olive is moss's old name, and still in the storage of whoever chose it then
  const current: AccentColor = value === 'olive' ? 'moss' : value
  const chosen = pickableAccents.indexOf(current as (typeof pickableAccents)[number])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: COLUMNS, ArrowLeft: -1, ArrowUp: -COLUMNS }[event.key]
    if (!step) return
    event.preventDefault()
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const next = buttons.indexOf(event.target as HTMLButtonElement) + step
    const accent = pickableAccents[next]
    if (!accent) return
    buttons[next]?.focus()
    onChange(accent)
  }

  return (
    <ListRow
      title="Accent"
      control={
        <RadixPopover.Root>
          <RadixPopover.Trigger className={styles.trigger} aria-label={`Accent: ${accentLabel(current)}`}>
            <span className={styles.square} style={{ background: hueVar(current) }} aria-hidden="true" />
            {accentLabel(current)}
            <Glyph name="chevron-down" size={14} aria-hidden="true" />
          </RadixPopover.Trigger>
          <RadixPopover.Portal>
            <RadixPopover.Content
              className={styles.popover}
              align="end"
              sideOffset={6}
              collisionPadding={8}
              aria-label="Accent"
              onOpenAutoFocus={(event) => {
                event.preventDefault()
                groupRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
              }}
            >
              <p className={styles.note}>Used for the main button and what’s selected.</p>
              <div ref={groupRef} role="radiogroup" aria-label="Accent" className={styles.options} onKeyDown={onKeyDown}>
                {pickableAccents.map((accent, i) => (
                  <button
                    key={accent}
                    type="button"
                    role="radio"
                    aria-checked={accent === current}
                    tabIndex={i === Math.max(chosen, 0) ? 0 : -1}
                    className={styles.option}
                    onClick={() => onChange(accent)}
                  >
                    <span className={styles.swatch} style={{ background: hueVar(accent), color: hueTextVar(accent) }}>
                      {accent === current && <Glyph name="tick" size={20} aria-hidden="true" />}
                    </span>
                    {accentLabel(accent)}
                  </button>
                ))}
              </div>
            </RadixPopover.Content>
          </RadixPopover.Portal>
        </RadixPopover.Root>
      }
    />
  )
}
