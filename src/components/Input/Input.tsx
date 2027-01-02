import {
  createContext,
  isValidElement,
  useContext,
  useId,
  type AriaAttributes,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
  type SelectHTMLAttributes,
  type ReactNode,
} from 'react'
import { Glyph } from '../../glyphs/Glyph'
import * as styles from './Input.css'

/** Props for the {@link Field} wrapper component. */
export interface FieldProps {
  /** Visible label rendered above the input. */
  label?: string
  /** Helper text shown below the input, and below the error when there is one. */
  hint?: string
  /**
   * What to do about a problem ("Enter a name."), shown between the control and the hint.
   * Achery's own inputs take the danger border from it; an explicit `error` on the control wins.
   */
  error?: string
  children: ReactNode
  className?: string
}

/**
 * Layout wrapper that pairs a label, input control, and hint/error text.
 * Compose with {@link Input}, {@link Textarea}, or {@link Select} as `children`.
 *
 * @example
 * ```tsx
 * <Field label="Name" hint="As it appears on the specimen jar">
 *   <Input placeholder="Iron-gall ink" />
 * </Field>
 *
 * <Field label="Notes" error="Required">
 *   <Textarea rows={4} />
 * </Field>
 * ```
 */
/**
 * What a {@link Field} tells the control inside it: the id its label points at, and the ids of its
 * error and hint. Achery's own controls read it; read it with {@link useFieldControl} in your own.
 */
export interface FieldControl {
  id: string
  describedBy: string | undefined
  invalid: boolean
  /** The id of the label itself, for a control that a `<label>` can't name, such as a group of buttons. */
  labelId?: string | undefined
}

const FieldContext = createContext<FieldControl | null>(null)

/**
 * For custom controls inside a {@link Field}: the props that name it after the field's label and
 * describe it with its error and hint. An explicit `id` or `aria-describedby` on the control wins.
 */
export function useFieldControl(own: { id?: string | undefined; 'aria-describedby'?: string | undefined } = {}) {
  const field = useContext(FieldContext)
  return {
    id: own.id ?? field?.id,
    'aria-describedby': own['aria-describedby'] ?? field?.describedBy,
    ...(field?.invalid ? { 'aria-invalid': true as const } : {}),
  }
}

/** The id of the field's label, if the control is in one that has a label. */
export const useFieldLabel = () => useContext(FieldContext)?.labelId

export function Field({ label, hint, error, children, className }: FieldProps) {
  const generatedId = useId()
  // A control that brings its own id keeps it (useFieldControl lets an explicit id win),
  // so the label has to point at that id rather than the generated one
  const ownId = isValidElement<{ id?: unknown }>(children) && typeof children.props.id === 'string' ? children.props.id : undefined
  const id = ownId ?? generatedId
  const labelId = label ? `${generatedId}-label` : undefined
  const errorId = error ? `${generatedId}-error` : undefined
  const hintId = hint ? `${generatedId}-hint` : undefined
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined
  return (
    <FieldContext.Provider value={{ id, describedBy, invalid: !!error, labelId }}>
      <div className={[styles.fieldRoot, className].filter(Boolean).join(' ')}>
        {label && <label id={labelId} className={styles.label} htmlFor={id}>{label}</label>}
        {children}
        {error && <span id={errorId} className={styles.errorText}>{error}</span>}
        {hint && <span id={hintId} className={styles.hint}>{hint}</span>}
      </div>
    </FieldContext.Provider>
  )
}

export const isInvalid = (value: AriaAttributes['aria-invalid']) => !!value && value !== 'false'

/**
 * Auto-save feedback state for inputs.
 * - `'saving'` — spinning indicator; prevents confusing "done" flash before round-trip completes
 * - `'saved'` — accent-coloured tick; shown briefly after a successful save
 * - `'error'` — danger-coloured cross; save failed
 */
export type InputStatus = 'idle' | 'saving' | 'saved' | 'error'

/** Props for the {@link Input} component. */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Applies the danger border. Inside a {@link Field}, follows its `error` unless given. */
  error?: boolean
  /**
   * Auto-save feedback state. When set to anything other than `'idle'`, a small
   * icon appears at the trailing edge of the input.
   */
  status?: InputStatus
  className?: string
}

/**
 * Single-line text input. Forwards all native `<input>` attributes.
 * Wrap in {@link Field} to add a label and hint/error text.
 *
 * @example
 * ```tsx
 * <Input placeholder="Search recipes…" type="search" />
 * <Input error value={value} onChange={handleChange} />
 * <Input status="saving" value={value} onChange={handleChange} />
 * ```
 */
export function Input({ error, status, className, ...rest }: InputProps) {
  const props = { ...rest, ...useFieldControl(rest) }
  const invalid = error ?? isInvalid(props['aria-invalid'])
  const hasStatus = status && status !== 'idle'
  if (!hasStatus) {
    return (
      <input
        className={[styles.inputBase, invalid && styles.inputError, className].filter(Boolean).join(' ')}
        {...props}
      />
    )
  }
  return (
    <div className={[styles.inputWrapper, className].filter(Boolean).join(' ')}>
      <input
        className={[styles.inputBase, styles.inputWithStatus, invalid && styles.inputError].filter(Boolean).join(' ')}
        {...props}
      />
      <span className={[styles.statusIcon, styles.statusIconVariants[status]].join(' ')} aria-hidden="true">
        <Glyph name={status === 'saving' ? 'spinner' : status === 'saved' ? 'tick' : 'cross'} size={12} />
      </span>
    </div>
  )
}

/** Props for the {@link Textarea} component. */
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Applies the danger border. Inside a {@link Field}, follows its `error` unless given. */
  error?: boolean
  /** Auto-save feedback state. When set to anything other than `'idle'`, a small icon appears at the top-right. */
  status?: InputStatus
  className?: string
}

/**
 * Multi-line text input. Forwards all native `<textarea>` attributes.
 * Wrap in {@link Field} to add a label and hint/error text.
 *
 * @example
 * ```tsx
 * <Field label="Process notes">
 *   <Textarea rows={5} placeholder="Describe proportions and method…" />
 * </Field>
 * ```
 */
export function Textarea({ error, status, className, ...rest }: TextareaProps) {
  const props = { ...rest, ...useFieldControl(rest) }
  const invalid = error ?? isInvalid(props['aria-invalid'])
  const hasStatus = status && status !== 'idle'
  if (!hasStatus) {
    return (
      <textarea
        className={[styles.textarea, invalid && styles.inputError, className].filter(Boolean).join(' ')}
        {...props}
      />
    )
  }
  return (
    <div className={[styles.inputWrapper, className].filter(Boolean).join(' ')}>
      <textarea
        className={[styles.textarea, styles.textareaWithStatus, invalid && styles.inputError].filter(Boolean).join(' ')}
        {...props}
      />
      <span className={[styles.statusIconTextarea, styles.statusIconVariants[status]].join(' ')} aria-hidden="true">
        <Glyph name={status === 'saving' ? 'spinner' : status === 'saved' ? 'tick' : 'cross'} size={12} />
      </span>
    </div>
  )
}

/** Props for the {@link Select} component. */
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Applies the danger border. Inside a {@link Field}, follows its `error` unless given. */
  error?: boolean
  /** Auto-save feedback state. When set to anything other than `'idle'`, a small icon appears at the trailing edge (beside the native chevron). */
  status?: InputStatus
  children: ReactNode
  className?: string
}

/**
 * Native `<select>` dropdown with Achery styling. For complex requirements
 * (searchable, multi-select, grouped options) the Radix Select primitive is
 * available via `TabsPrimitive` export — but for most form use-cases the
 * native select is sufficient and more accessible.
 *
 * @example
 * ```tsx
 * <Field label="Chapter">
 *   <Select>
 *     <option value="">Select a chapter…</option>
 *     <option value="ink">Ink</option>
 *     <option value="pigment">Pigment</option>
 *   </Select>
 * </Field>
 * ```
 */
export function Select({ error, status, children, className, ...rest }: SelectProps) {
  const props = { ...rest, ...useFieldControl(rest) }
  const invalid = error ?? isInvalid(props['aria-invalid'])
  const hasStatus = status && status !== 'idle'
  if (!hasStatus) {
    return (
      <select
        className={[styles.selectInput, invalid && styles.inputError, className].filter(Boolean).join(' ')}
        {...props}
      >
        {children}
      </select>
    )
  }
  return (
    <div className={[styles.inputWrapper, className].filter(Boolean).join(' ')}>
      <select
        className={[styles.selectInput, styles.selectWithStatus, invalid && styles.inputError].filter(Boolean).join(' ')}
        {...props}
      >
        {children}
      </select>
      <span className={[styles.statusIcon, styles.statusIconVariants[status]].join(' ')} aria-hidden="true" style={{ right: '28px' }}>
        <Glyph name={status === 'saving' ? 'spinner' : status === 'saved' ? 'tick' : 'cross'} size={12} />
      </span>
    </div>
  )
}

/** Props for the {@link SearchInput} component. */
export interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  className?: string
}

/**
 * Search input with a built-in compass glyph icon and `type="search"`.
 * Use in headers, toolbars, or filter panels.
 *
 * @example
 * ```tsx
 * <SearchInput placeholder="Search recipes…" value={q} onChange={e => setQ(e.target.value)} />
 * ```
 */
export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className={[styles.searchWrapper, className].filter(Boolean).join(' ')}>
      <Glyph name="compass" size={12} className={styles.searchIcon} aria-hidden="true" />
      <input
        type="search"
        className={styles.searchInput}
        {...props}
        {...useFieldControl(props)}
      />
    </div>
  )
}
