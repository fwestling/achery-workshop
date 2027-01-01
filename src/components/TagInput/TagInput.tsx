import { useState, type KeyboardEvent } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import * as styles from './TagInput.css'
import { useFieldControl } from '../Input/Input'
import { addTags, splitTags } from '../../tags/splitTags'

/** Default tag normalisation: trim, lowercase, collapse internal whitespace.
 *  Matches typical server-side tag normalisation (and the native TagInput). */
const defaultNormalize = (raw: string) => raw.trim().toLowerCase().replace(/\s+/g, ' ')

/** Props for the {@link TagInput} component. */
export interface TagInputProps {
  /** Selected tags (controlled). */
  value: string[]
  onChange: (tags: string[]) => void
  /** Autocomplete suggestions shown as the user types, in the order given. */
  suggestions?: string[]
  /**
   * With nothing typed and the field focused, offer the first suggestions (up to six, skipping tags already added), so
   * a tag from a short list is one tap. Typing still narrows them. Order `suggestions` by
   * relevance: both lists keep it. @default false (suggestions appear once you type)
   */
  showSuggestionsWhenEmpty?: boolean
  placeholder?: string
  /** Disable adding/removing. */
  disabled?: boolean
  /**
   * Normalise each tag before adding. @default lowercase + trimmed + collapsed
   * whitespace (matches the native `TagInput` and typical server normalisation).
   */
  normalize?: (raw: string) => string
  /**
   * Characters that confirm the tag being typed, as Enter does; pasted text splits at each one.
   * Pass `[',', ' ']` for single-word tags, as the native `TagInput` does by default. @default [] (Enter only)
   */
  separators?: string[]
  className?: string
  'aria-label'?: string
}

const MAX_SUGGESTIONS = 6
const NO_SEPARATORS: string[] = []

/**
 * Chips-in-input for editing a list of short string tags: type a value and press
 * Enter (or one of `separators`) to add it as a chip, click × (or Backspace on an empty input) to remove.
 * Autocompletes from `suggestions`; with `showSuggestionsWhenEmpty`, offers them on focus before
 * anything is typed. The web counterpart of the native `TagInput`;
 * hard-edged to match the workshop aesthetic, chips use the active accent.
 *
 * @example
 * ```tsx
 * const [tags, setTags] = useState<string[]>(['fiction', 'draft'])
 * <TagInput value={tags} onChange={setTags} suggestions={known} placeholder="Add a tag…" />
 * ```
 */
export function TagInput({
  value,
  onChange,
  suggestions = [],
  showSuggestionsWhenEmpty = false,
  placeholder,
  disabled = false,
  normalize = defaultNormalize,
  separators = NO_SEPARATORS,
  className,
  'aria-label': ariaLabel,
}: TagInputProps) {
  // Named by a surrounding Field's label (unless given an aria-label)
  const field = useFieldControl()
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)

  const addAll = (raws: string[]) => {
    const next = addTags(value, raws, normalize)
    if (next.length !== value.length) onChange(next)
  }
  const add = (raw: string) => {
    addAll([raw])
    setDraft('')
  }

  // A separator confirms what's before it, wherever it is: typed at the end or in pasted text
  const onDraftChange = (text: string) => {
    const { confirmed, rest } = splitTags(text, separators)
    if (confirmed.length) addAll(confirmed)
    setDraft(rest)
  }

  const removeAt = (index: number) => onChange(value.filter((_, i) => i !== index))

  // The list is a dropdown, so before typing it shows only while the field is focused
  const query = draft.trim() ? normalize(draft) : null
  const matches =
    query !== null || (showSuggestionsWhenEmpty && focused && !disabled)
      ? suggestions
          .filter((s) => (query === null || s.includes(query)) && !value.includes(s))
          .slice(0, MAX_SUGGESTIONS)
      : []

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      add(draft)
    } else if (e.key === 'Backspace' && !draft && value.length) {
      removeAt(value.length - 1)
    }
  }

  return (
    <div className={[styles.wrap, className].filter(Boolean).join(' ')}>
      <div className={[styles.field, field['aria-invalid'] && styles.fieldError].filter(Boolean).join(' ')}>
        {value.map((tag, i) => (
          <span key={`${tag}-${i}`} className={styles.chip}>
            {tag}
            {!disabled && (
              <button
                type="button"
                className={styles.remove}
                aria-label={`Remove ${tag}`}
                onClick={() => removeAt(i)}
              >
                <Glyph name="close" size={11} />
              </button>
            )}
          </span>
        ))}
        <input
          className={styles.input}
          value={draft}
          disabled={disabled}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            add(draft)
          }}
          placeholder={value.length ? '' : placeholder}
          aria-label={ariaLabel}
          {...field}
        />
      </div>

      {matches.length > 0 && (
        <div className={styles.suggestions}>
          {matches.map((s) => (
            <button
              key={s}
              type="button"
              className={styles.suggestion}
              // Use mousedown so it fires before the input's blur closes the list.
              onMouseDown={(e) => {
                e.preventDefault()
                add(s)
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
