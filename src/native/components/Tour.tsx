import { useEffect, useState, type ReactNode } from 'react'
import { View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import type { GlyphName } from '../../types/components'
import { useTheme } from '../theme/ThemeContext'
import { Button } from './Button'
import { Glyph } from './Glyph'
import { Modal } from './Modal'
import { Text } from './Text'

export interface TourCard {
  title: string
  body: string
  /** Glyph above the illustration, in the accent colour. */
  glyph?: GlyphName
  /** A small illustration of the control or idea — a drawing, not a live control. */
  art?: ReactNode
  /** One sentence VoiceOver reads for `art`. Without it, the art is decorative. */
  artLabel?: string
}

export interface TourProps {
  open: boolean
  /** The cards, in order. Five to seven, one idea each. */
  cards: TourCard[]
  /** Skip tour was tapped, on the card at this index (0-based). */
  onSkip: (cardIndex: number) => void
  /** The last card's main button was tapped. */
  onComplete: () => void
  /** Called with the new index each time the card changes. */
  onStepChange?: (cardIndex: number) => void
  labels?: Partial<Record<'skip' | 'back' | 'next' | 'done', string>>
  /** The position line under the title. Default "2 of 6". */
  formatPosition?: (n: number, total: number) => string
}

const DEFAULT_LABELS = { skip: 'Skip tour', back: 'Back', next: 'Next', done: 'Get started' }

/**
 * Tour — a first-run product tour as a short sequence of cards.
 *
 * Achery rules (docs/help-docs-and-tours.md):
 * - Cards, not coach marks: illustrate the control rather than point at it
 * - Explains only; asks for nothing
 * - Position and Skip on every card, Back from the second, a final "Get started"
 * - Not dismissible by the scrim: only its own buttons close it
 * - Opening it always starts at the first card
 *
 * The app decides when it opens and remembers that it was seen.
 */
export const Tour = ({ open, cards, onSkip, onComplete, onStepChange, labels, formatPosition }: TourProps) => {
  const { tokens } = useTheme()
  const [step, setStep] = useState(0)
  const l = { ...DEFAULT_LABELS, ...labels }

  useEffect(() => { if (open) setStep(0) }, [open])

  const go = (next: number) => {
    setStep(next)
    onStepChange?.(next)
  }

  const index = Math.min(step, cards.length - 1)
  const card = cards[index]
  if (!card) return null
  const last = index === cards.length - 1
  const position = (formatPosition ?? ((n, total) => `${n} of ${total}`))(index + 1, cards.length)

  return (
    <Modal
      open={open}
      dismissible={false}
      title={card.title}
      description={position}
      footer={
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sp4 }}>
          <Button variant="ghost" onPress={() => onSkip(index)}>{l.skip}</Button>
          <View style={{ flexDirection: 'row', gap: spacing.sp4 }}>
            {index > 0 && <Button variant="secondary" onPress={() => go(index - 1)}>{l.back}</Button>}
            <Button variant="accent" onPress={() => (last ? onComplete() : go(index + 1))}>
              {last ? l.done : l.next}
            </Button>
          </View>
        </View>
      }
    >
      <View style={{ gap: spacing.sp6 }} testID="tour-card">
        {card.glyph && <Glyph name={card.glyph} size={28} color={tokens.accent} />}
        {card.art && (
          <View
            accessible={!!card.artLabel}
            accessibilityLabel={card.artLabel}
            accessibilityRole={card.artLabel ? 'image' : undefined}
            importantForAccessibility={card.artLabel ? 'yes' : 'no-hide-descendants'}
            accessibilityElementsHidden={!card.artLabel}
          >
            {card.art}
          </View>
        )}
        <Text variant="body" style={{ color: tokens.fg }}>{card.body}</Text>
        {/* Progress at a glance; the position is read out as the dialog's description */}
        <View
          style={{ flexDirection: 'row', gap: spacing.sp3, justifyContent: 'center' }}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          {cards.map((c, i) => (
            <View key={`${i}-${c.title}`} style={{ width: 6, height: 6, backgroundColor: i === index ? tokens.fg : tokens.borderMute }} />
          ))}
        </View>
      </View>
    </Modal>
  )
}
