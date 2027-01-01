import { useRef, useState } from 'react'
import { Pressable, Text, useWindowDimensions, View } from 'react-native'
import { accentColors, pickableAccents, spacing, type AccentColor } from 'achery-ui/tokens'
import { focusScreenReader } from '../hooks/announce'
import { useTheme } from '../theme/ThemeContext'
import { BottomSheet } from './BottomSheet'
import { Glyph } from './Glyph'
import { ListRow } from './ListRow'
import { SHEET_CLOSE_MS } from './sheetTiming'

export interface AccentPickerProps {
  /** `useTheme().accent`. */
  value: AccentColor
  /** `useTheme().setAccent`, which applies it at once. */
  onChange: (accent: AccentColor) => void
  /** No hairline: the last row in a block. A `Section` sets it. */
  last?: boolean
}

const nameOf = (accent: AccentColor) => accent.charAt(0).toUpperCase() + accent.slice(1)

/**
 * One row in Settings that shows the accent, and opens a sheet of the eleven to choose from. Optional: only for an
 * app that lets people change it. It goes under `ThemeChoice`.
 *
 * Choosing takes effect at once and leaves the sheet open, so they can compare. Someone who chose an accent that is
 * no longer offered, such as `rust`, keeps it.
 *
 * @example
 * ```tsx
 * const { mode, setTheme, accent, setAccent } = useTheme()
 * <Section title="Appearance">
 *   <ThemeChoice value={mode} onChange={setTheme} />
 *   <AccentPicker value={accent} onChange={setAccent} />
 * </Section>
 * ```
 */
export const AccentPicker = ({ value, onChange, last = false }: AccentPickerProps) => {
  const { tokens, font } = useTheme()
  const { fontScale } = useWindowDimensions()
  const [open, setOpen] = useState(false)
  const rowRef = useRef<View>(null)
  // olive is moss's old name, and still in the storage of whoever chose it then
  const current: AccentColor = value === 'olive' ? 'moss' : value
  // Four to a row, until "Terracotta" in larger text needs the room
  const columns = fontScale > 1.9 ? 2 : fontScale > 1.3 ? 3 : 4

  const close = () => {
    setOpen(false)
    setTimeout(() => focusScreenReader(rowRef.current), SHEET_CLOSE_MS)
  }

  return (
    <>
      <ListRow
        ref={rowRef}
        title="Accent"
        value={nameOf(current)}
        swatch={current}
        trailing="chevron"
        onPress={() => setOpen(true)}
        last={last}
      />
      <BottomSheet open={open} onClose={close} title="Accent" titleStyle="heading" showClose>
        <Text style={{ paddingHorizontal: spacing.sp6, marginBottom: spacing.sp4, fontSize: 16, color: tokens.fg2, ...font('body') }}>
          Used for the main button and what’s selected.
        </Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Accent"
          style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sp2, paddingHorizontal: spacing.sp5, paddingBottom: spacing.sp4 }}
        >
          {pickableAccents.map((accent) => (
            <AccentOption
              key={accent}
              accent={accent}
              chosen={accent === current}
              width={`${100 / columns}%`}
              onPress={() => onChange(accent)}
            />
          ))}
        </View>
      </BottomSheet>
    </>
  )
}

const AccentOption = ({ accent, chosen, width, onPress }: {
  accent: AccentColor
  chosen: boolean
  width: `${number}%`
  onPress: () => void
}) => {
  const { tokens, dark, font } = useTheme()
  const colors = accentColors[accent]
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={nameOf(accent)}
      accessibilityState={{ checked: chosen }}
      // React Native reads either, react-native-web (the docs site) only this
      aria-checked={chosen}
      style={({ pressed }) => ({ width, alignItems: 'center', gap: spacing.sp2, paddingVertical: spacing.sp2, opacity: pressed ? 0.7 : 1 })}
    >
      {/* The outline is always there, so choosing doesn't move anything */}
      <View style={{ padding: 2, borderWidth: 2, borderColor: chosen ? tokens.fg : 'transparent' }}>
        <View
          style={{
            width: 48,
            height: 48,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: tokens.border,
            backgroundColor: colors[dark ? 'light' : 'main'],
          }}
        >
          {chosen && <Glyph name="tick" size={22} color={dark ? colors.fgDark : colors.fg} />}
        </View>
      </View>
      <Text style={{ fontSize: 13, textAlign: 'center', color: tokens.fg, ...font('body', chosen ? 'semibold' : 'medium') }}>
        {nameOf(accent)}
      </Text>
    </Pressable>
  )
}
