import { createContext, useContext, type Ref } from 'react'
import { View, TextInput, Text, type TextInputProps, type ViewStyle } from 'react-native'
import { spacing, type SemanticTokens } from 'achery-ui/tokens'
import { useTheme } from '../theme/ThemeContext'

export interface FieldProps {
  label?: string
  hint?: string
  error?: string
  children: React.ReactNode
  style?: ViewStyle
}

/**
 * What a {@link Field} tells the control inside it: the label that names it, the error and hint
 * that describe it, and whether it has an error. Achery's own controls read it; read it with {@link useFieldControl} in your own.
 */
export interface FieldControl {
  label: string | undefined
  /** The error, then the hint. */
  note: string | undefined
  /** Whether the field has an error, so the control shows a danger border. */
  invalid: boolean
}

const FieldContext = createContext<FieldControl | null>(null)

/**
 * For custom controls inside a {@link Field}: the props that name it after the field's label and
 * give its error and hint as the screen-reader hint (React Native has no `aria-describedby`). An
 * explicit `accessibilityLabel` or `accessibilityHint` on the control wins.
 */
export function useFieldControl(own: { accessibilityLabel?: string | undefined; accessibilityHint?: string | undefined } = {}) {
  const field = useContext(FieldContext)
  return {
    accessibilityLabel: own.accessibilityLabel ?? field?.label,
    accessibilityHint: own.accessibilityHint ?? field?.note,
  }
}

/** Whether the surrounding {@link Field} has an error. */
export const useFieldInvalid = () => useContext(FieldContext)?.invalid ?? false

/**
 * A label, the control, then an error and a hint below it. The control inside is named after the
 * label for screen readers (VoiceOver otherwise reads a text field by its placeholder or value).
 */
export function Field({ label, hint, error, children, style }: FieldProps) {
  const { tokens, font } = useTheme()
  return (
    <FieldContext.Provider value={{ label, note: [error, hint].filter(Boolean).join(' ') || undefined, invalid: !!error }}>
    <View style={[{ gap: spacing.sp2 }, style]}>
      {label && (
        <Text style={{ color: tokens.fg, fontSize: 14, ...font('body', 'semibold'), marginBottom: spacing.sp1 }}>
          {label}
        </Text>
      )}
      {children}
      {error && (
        <Text style={{ color: tokens.danger, fontSize: 14, ...font('body', 'medium') }}>{error}</Text>
      )}
      {hint && (
        <Text style={{ color: tokens.fg2, fontSize: 14, ...font('body') }}>{hint}</Text>
      )}
    </View>
    </FieldContext.Provider>
  )
}

// The danger border is half a point wider, and the padding gives it back so the text doesn't move
const fieldBorder = (invalid: boolean, tokens: SemanticTokens) => ({
  borderWidth: invalid ? 2 : 1.5,
  borderColor: invalid ? tokens.danger : tokens.border,
  paddingVertical: spacing.sp3 - (invalid ? 0.5 : 0),
  paddingHorizontal: spacing.sp5 - (invalid ? 0.5 : 0),
})

export interface InputProps extends TextInputProps {
  /** Shows the danger border. Inside a {@link Field}, follows its `error` unless given. */
  error?: boolean
  /** To focus it, such as from a `FormError`'s "Show first". */
  ref?: Ref<TextInput>
}

export function Input({ error, style, ...props }: InputProps) {
  const { tokens, font } = useTheme()
  const field = useFieldControl(props)
  const fieldInvalid = useFieldInvalid()
  const invalid = error ?? fieldInvalid
  return (
    <TextInput
      style={[
        {
          backgroundColor: tokens.bg,
          ...fieldBorder(invalid, tokens),
          color: tokens.fg,
          fontSize: 16,
          ...font('body'),
        },
        style,
      ]}
      placeholderTextColor={tokens.fg3}
      {...props}
      {...field}
    />
  )
}

export interface TextareaProps extends TextInputProps {
  /** Shows the danger border. Inside a {@link Field}, follows its `error` unless given. */
  error?: boolean
  /** To focus it, such as from a `FormError`'s "Show first". */
  ref?: Ref<TextInput>
  /** Approximate number of visible lines. @default 4 */
  rows?: number
}

/**
 * Multi-line text input. Passes `multiline` and `textAlignVertical="top"` to
 * the underlying `TextInput`. Wrap in {@link Field} for a label.
 *
 * @example
 * ```tsx
 * <Field label="Notes">
 *   <Textarea rows={5} placeholder="Notes, checklists, anything…" />
 * </Field>
 * ```
 */
export function Textarea({ error, rows = 4, style, ...props }: TextareaProps) {
  const { tokens, font } = useTheme()
  const field = useFieldControl(props)
  const fieldInvalid = useFieldInvalid()
  const invalid = error ?? fieldInvalid
  return (
    <TextInput
      multiline
      textAlignVertical="top"
      style={[
        {
          backgroundColor: tokens.bg,
          ...fieldBorder(invalid, tokens),
          color: tokens.fg,
          fontSize: 16,
          ...font('body'),
          minHeight: rows * 24,
        },
        style,
      ]}
      placeholderTextColor={tokens.fg3}
      {...props}
      {...field}
    />
  )
}
