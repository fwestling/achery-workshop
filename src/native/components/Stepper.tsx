import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Platform, Pressable, Text, View } from 'react-native'
import { spacing } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'
import { BottomSheet } from './BottomSheet'
import { Button } from './Button'
import { Field, useFieldControl, useFieldInvalid } from './Input'
import { useScreenSettings } from './ScreenProvider'

const HOLD_MS = 400
const REPEAT_MS = 120

interface StepperProps {
  label: string
  /** As it's drawn: "Mon 23 Jun 2025". */
  value: string
  /** As it's read out: "Monday 23 June 2025". */
  spoken: string
  /** Takes a step. Leave one out when it would go too far. */
  onBack: (() => void) | undefined
  onForward: (() => void) | undefined
  back: { label: string; content: (color: string) => ReactNode }
  forward: { label: string; content: (color: string) => ReactNode }
  hint?: string | undefined
  error?: string | undefined
  testID?: string | undefined
  /** What the phone's picker starts from, and what it gives back. Without `picked`, the value can't be pressed. */
  picker: { mode: 'date' | 'time'; date: Date; min?: Date | undefined; max?: Date | undefined; onPick: (date: Date) => void }
}

/** The joined control behind `DateStepper` and `TimeStepper`. */
export const Stepper = ({ label, hint, error, testID, ...control }: StepperProps) => (
  <View testID={testID}>
    <Field label={label} {...(hint && { hint })} {...(error && { error })}>
      <StepperControl label={label} {...control} />
    </Field>
  </View>
)

const StepperControl = ({ label, value, spoken, onBack, onForward, back, forward, picker }: Omit<StepperProps, 'hint' | 'error' | 'testID'>) => {
  const { tokens, font } = useTheme()
  const { dateTimePicker } = useScreenSettings()
  const field = useFieldControl()
  const invalid = useFieldInvalid()
  const [picking, setPicking] = useState(false)
  const openPicker = dateTimePicker ? () => setPicking(true) : undefined
  const edge = { borderWidth: invalid ? 2 : 1, borderColor: invalid ? tokens.danger : tokens.border }

  const middle = (
    <Text numberOfLines={1} adjustsFontSizeToFit style={{ textAlign: 'center', fontSize: 18, color: tokens.fg, ...font('display', 'bold') }}>
      {value}
    </Text>
  )
  const middleStyle = { flex: 1, minWidth: 0, justifyContent: 'center', paddingHorizontal: spacing.sp4, backgroundColor: tokens.surface } as const

  return (
    <>
    <View
      // One control that is swiped up and down. A browser has no such gesture, so there the buttons are read instead
      {...(Platform.OS === 'web'
        ? { role: 'group' as const, 'aria-label': `${label}, ${spoken}` }
        : {
            accessible: true,
            accessibilityRole: 'adjustable' as const,
            ...field,
            accessibilityValue: { text: spoken },
            accessibilityActions: [
              { name: 'increment', label: forward.label },
              { name: 'decrement', label: back.label },
              ...(openPicker ? [{ name: 'activate', label: 'Choose' }] : []),
            ],
            onAccessibilityAction: ({ nativeEvent }: { nativeEvent: { actionName: string } }) => {
              if (nativeEvent.actionName === 'increment') onForward?.()
              if (nativeEvent.actionName === 'decrement') onBack?.()
              if (nativeEvent.actionName === 'activate') openPicker?.()
            },
          })}
      style={{ flexDirection: 'row', alignItems: 'stretch', minHeight: 48, ...edge }}
    >
      <StepButton label={back.label} onStep={onBack} side="left">{back.content}</StepButton>
      {openPicker ? (
        <Pressable onPress={openPicker} accessibilityRole="button" accessibilityLabel={`Choose, ${spoken}`} style={middleStyle}>{middle}</Pressable>
      ) : (
        <View style={middleStyle}>{middle}</View>
      )}
      <StepButton label={forward.label} onStep={onForward} side="right">{forward.content}</StepButton>
    </View>
    {picking && <PhonePicker label={label} {...picker} onClose={() => setPicking(false)} />}
    </>
  )
}

interface StepButtonProps {
  label: string
  onStep: (() => void) | undefined
  side: 'left' | 'right'
  children: (color: string) => ReactNode
}

/** A press takes one step, and holding repeats. */
const StepButton = ({ label, onStep, side, children }: StepButtonProps) => {
  const { tokens } = useTheme()
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const latest = useRef(onStep)
  useEffect(() => { latest.current = onStep }, [onStep])
  const stop = () => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
  }
  useEffect(() => stop, [])
  return (
    <Pressable
      onPress={onStep}
      disabled={!onStep}
      delayLongPress={HOLD_MS}
      onLongPress={() => {
        stop()
        timer.current = setInterval(() => (latest.current ? latest.current() : stop()), REPEAT_MS)
      }}
      onPressOut={stop}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={!onStep}
      style={({ pressed }) => ({
        width: 56,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed ? tokens.bg2 : tokens.surface2,
        borderColor: tokens.border,
        ...(side === 'left' ? { borderRightWidth: 1 } : { borderLeftWidth: 1 }),
      })}
    >
      {children(onStep ? tokens.fg : tokens.fg3)}
    </Pressable>
  )
}

/** Android's picker is a dialog of its own. The one on iOS is a view, so it goes in a sheet with a button. */
const PhonePicker = ({ label, mode, date, min, max, onPick, onClose }: StepperProps['picker'] & { label: string; onClose: () => void }) => {
  const { dark } = useTheme()
  const { dateTimePicker: Picker } = useScreenSettings()
  const is24Hour = useIs24Hour()
  const [draft, setDraft] = useState(date)
  if (!Picker) return null
  const shared = {
    mode,
    is24Hour,
    ...(min && { minimumDate: min }),
    ...(max && { maximumDate: max }),
    themeVariant: dark ? ('dark' as const) : ('light' as const),
  }
  if (Platform.OS !== 'ios') {
    return (
      <Picker
        {...shared}
        value={date}
        display="default"
        onChange={(event, picked) => {
          onClose()
          if (event.type === 'set' && picked) onPick(picked)
        }}
      />
    )
  }
  return (
    <BottomSheet open onClose={onClose} title={label} titleStyle="heading">
      <View style={{ paddingHorizontal: spacing.sp6, paddingBottom: spacing.sp5, gap: spacing.sp5 }}>
        <Picker
          {...shared}
          value={draft}
          display={mode === 'date' ? 'inline' : 'spinner'}
          onChange={(_event, picked) => { if (picked) setDraft(picked) }}
        />
        <Button variant="primary" onPress={() => { onClose(); onPick(draft) }}>Done</Button>
      </View>
    </BottomSheet>
  )
}

/** The phone's setting, or without one what its language usually uses. */
export const useIs24Hour = (): boolean => {
  const { calendar } = useScreenSettings()
  return calendar?.uses24hourClock ?? new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 === false
}
