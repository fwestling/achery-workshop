import { useId, useRef, useState } from 'react'
import { InputAccessoryView, Platform, Text, TextInput, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'
import { DAYS } from './dates'
import { LinkButton } from './LinkButton'
import { useScreenSettings } from './ScreenProvider'

const KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const
export type WeekHoursValue = Record<(typeof KEYS)[number], number>

export interface WeekHoursProps {
  value: WeekHoursValue
  onChange: (value: WeekHoursValue) => void
  /** The most for one day. @default 24 */
  max?: number
  error?: string
  testID?: string
}

const round = (hours: number) => Math.round(hours * 100) / 100

/**
 * Seven small number fields, one for each day, with the week's total underneath as they type. Days with no hours fade,
 * so working days stand out. It starts on the phone's first day of the week, from the `ScreenProvider`'s `calendar`.
 *
 * @example
 * ```tsx
 * <WeekHours value={hours} onChange={setHours} />
 * ```
 */
export const WeekHours = ({ value, onChange, max = 24, error, testID }: WeekHoursProps) => {
  const { tokens, font } = useTheme()
  const { calendar } = useScreenSettings()
  // "7." on the way to "7.5", in the field being typed in
  const [draft, setDraft] = useState<{ day: number; text: string }>()
  const fields = useRef<(TextInput | null)[]>([])
  const accessoryId = useId()

  const first = (calendar?.firstWeekday ?? 2) - 1
  const order = KEYS.map((_, i) => (first + i) % 7)
  const total = round(KEYS.reduce((sum, key) => sum + value[key], 0))

  const type = (day: number, typed: string) => {
    const text = typed.replace(',', '.')
    if (!/^\d*\.?\d{0,2}$/.test(text)) return
    const hours = Number(text) || 0
    setDraft({ day, text: hours > max ? String(max) : text })
    onChange({ ...value, [KEYS[day]!]: Math.min(hours, max) })
  }
  const next = (day: number) => {
    const following = order[order.indexOf(day) + 1]
    if (following === undefined) fields.current[day]?.blur()
    else fields.current[following]?.focus()
  }

  return (
    <View testID={testID}>
      <View style={{ flexDirection: 'row', gap: spacing.sp3 }}>
        {order.map((day, i) => {
          const key = KEYS[day]!
          const hours = value[key]
          const typing = draft?.day === day
          const faded = hours === 0 && !typing
          const last = i === order.length - 1
          return (
            <View key={key} style={{ flex: 1, minWidth: 0 }}>
              <Text
                aria-hidden
                accessible={false}
                importantForAccessibility="no"
                maxFontSizeMultiplier={1.3}
                style={{ marginBottom: spacing.sp2, textAlign: 'center', fontSize: 12, color: tokens.fg2, ...font('body', 'semibold') }}
              >
                {DAYS[day]!.slice(0, 3)}
              </Text>
              <TextInput
                ref={(field) => { fields.current[day] = field }}
                value={typing ? draft.text : String(round(hours))}
                onChangeText={(text) => type(day, text)}
                onFocus={() => setDraft({ day, text: String(round(hours)) })}
                onBlur={() => setDraft((now) => (now?.day === day ? undefined : now))}
                selectTextOnFocus
                keyboardType="decimal-pad"
                returnKeyType={last ? 'done' : 'next'}
                submitBehavior={last ? 'blurAndSubmit' : 'submit'}
                onSubmitEditing={() => next(day)}
                {...(Platform.OS === 'ios' && { inputAccessoryViewID: accessoryId })}
                accessibilityLabel={`${DAYS[day]}, hours`}
                accessibilityHint={error}
                maxFontSizeMultiplier={1.3}
                style={{
                  height: 48,
                  padding: 0,
                  textAlign: 'center',
                  fontSize: 16,
                  fontVariant: ['tabular-nums'],
                  color: faded ? tokens.fg3 : tokens.fg,
                  backgroundColor: faded ? 'transparent' : tokens.surface,
                  borderWidth: error ? 2 : 1,
                  borderColor: error ? tokens.danger : faded ? tokens.borderMute : tokens.border,
                  ...font('body', 'medium'),
                }}
              />
            </View>
          )
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sp5, marginTop: spacing.sp2 }}>
        <Text style={{ fontSize: 14, color: tokens.fg2, ...font('body') }}>Hours each day</Text>
        <Text style={{ fontSize: 14, color: tokens.fg2, fontVariant: ['tabular-nums'], ...font('body') }}>{total} h a week</Text>
      </View>
      {error && <Text style={{ marginTop: spacing.sp1, fontSize: 14, color: tokens.danger, ...font('body', 'medium') }}>{error}</Text>}
      {Platform.OS === 'ios' && (
        // The number pad on iOS has no return key
        <InputAccessoryView nativeID={accessoryId} backgroundColor={tokens.bg2}>
          <View style={{ alignItems: 'flex-end', paddingHorizontal: spacing.sp6, borderTopWidth: 1, borderTopColor: tokens.borderMute }}>
            <LinkButton
              strong
              label={draft && order.indexOf(draft.day) < order.length - 1 ? 'Next' : 'Done'}
              onPress={() => { if (draft) next(draft.day) }}
              style={{ alignSelf: 'flex-end', alignItems: 'flex-end' }}
            />
          </View>
        </InputAccessoryView>
      )}
    </View>
  )
}
