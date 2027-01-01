import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { useEffect, useId, useRef, useState } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { hidden, textButton } from '../../internal/parts.css'
import { Sheet } from '../../internal/Sheet'
import { PHONE } from '../../theme/breakpoints'
import type { GlyphName } from '../../types/components'
import { Button } from '../Button/Button'
import { Menu, type MenuAction, type MenuItem } from '../Menu/Menu'
import * as menuStyles from '../Menu/Menu.css'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl'
import * as styles from './FilterBar.css'

/** One filter in a {@link FilterBar}. */
export interface Filter {
  key: string
  /** What it filters by, which its button always says: "Kind". */
  label: string
  options: { value: string; label: string }[]
  /** What is chosen: `undefined` for any. An array with `multiple`. */
  value?: string | string[] | undefined
  /** More than one can be chosen. */
  multiple?: boolean
  onChange: (value?: string | string[]) => void
}

/** Props for the {@link FilterBar} component. */
export interface FilterBarProps {
  /** `onChange` is called 200ms after the last key. */
  search?: { value: string; onChange: (value: string) => void; placeholder: string }
  /** The first four are on the bar, and the rest behind "More filters". */
  filters?: Filter[]
  /** How the list is shown, such as rows or cards. */
  view?: { value: string; options: { value: string; label: string; glyph: GlyphName }[]; onChange: (value: string) => void }
  /** How many are showing, which is read out as it changes. `noun` is `['location', 'locations']`. */
  count: { showing: number; total: number; noun: [one: string, many: string] }
  /** While rows are selected: what can be done with them, in place of the search and filters. */
  selection?: { count: number; actions: MenuItem[]; onClear: () => void } | undefined
  /**
   * Clears the search and every filter at once. Pass it when they live in the address, where clearing them one by one
   * would change it several times. Without it, each one's `onChange` is called.
   */
  onClear?: () => void
  className?: string
}

const ON_BAR = 4
const ON_SELECTION = 3
const SEARCH_WAIT_MS = 200

const chosenOf = ({ value }: Filter): string[] => (value === undefined || value === '' ? [] : Array.isArray(value) ? value : [value])
const summaryOf = (filter: Filter) => {
  const [first, ...rest] = chosenOf(filter)
  if (first === undefined) return 'any'
  const label = filter.options.find((option) => option.value === first)?.label ?? first
  return rest.length > 0 ? `${label} +${rest.length}` : label
}
const choose = (filter: Filter, value: string | undefined) => {
  if (!filter.multiple || value === undefined) return filter.onChange(value)
  const was = chosenOf(filter)
  const next = was.includes(value) ? was.filter((each) => each !== value) : [...was, value]
  filter.onChange(next.length > 0 ? next : undefined)
}

/**
 * One row directly above a list for finding things in it: search, then filters, then how the list is shown. Everything
 * applies at once. Underneath, a line says how many are showing.
 *
 * Keep the filters in the page's address, so that Back, reload and a shared link all keep them. With about twenty
 * things or fewer, leave the bar out.
 *
 * Below 600px it is the search and one "Filter" button, which opens a sheet of choices.
 *
 * @example
 * ```tsx
 * <FilterBar
 *   search={{ value: q, onChange: setQ, placeholder: 'Search locations' }}
 *   filters={[{ key: 'kind', label: 'Kind', options: kinds, value: kind, onChange: setKind }]}
 *   count={{ showing: 2, total: 5, noun: ['location', 'locations'] }}
 * />
 * ```
 */
export function FilterBar({ search, filters = [], view, count, selection, onClear, className }: FilterBarProps) {
  const phone = useMediaQuery(PHONE)
  const countRef = useRef<HTMLParagraphElement>(null)
  const { showing, total, noun } = count
  const nounFor = (n: number) => noun[n === 1 ? 0 : 1]
  const filtered = (search !== undefined && search.value !== '') || filters.some((filter) => chosenOf(filter).length > 0)

  const clear = () => {
    if (onClear) onClear()
    else {
      if (search?.value) search.onChange('')
      for (const filter of filters) if (chosenOf(filter).length > 0) filter.onChange(undefined)
    }
    // Its own button is about to go
    countRef.current?.focus()
  }

  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      {selection && selection.count > 0 ? (
        <SelectionBar {...selection} phone={phone} />
      ) : (
        <div className={styles.bar} role="search" aria-label={`Find ${noun[1]}`}>
          {search && <Search {...search} />}
          {phone ? (
            (filters.length > 0 || view) && <FilterSheet filters={filters} view={view} done={`Show ${showing} ${nounFor(showing)}`} />
          ) : (
            <>
              {filters.slice(0, ON_BAR).map((filter) => <FilterButton key={filter.key} filter={filter} />)}
              {filters.length > ON_BAR && <MoreFilters filters={filters.slice(ON_BAR)} />}
              {view && <View {...view} />}
            </>
          )}
        </div>
      )}
      <p ref={countRef} tabIndex={-1} className={styles.count}>
        <span role="status">{filtered ? `${showing} of ${total} ${nounFor(total)}` : `${total} ${nounFor(total)}`}</span>
        {filtered && <button type="button" className={`${textButton} ${styles.clear}`} onClick={clear}>Clear filters</button>}
      </p>
    </div>
  )
}

const Search = ({ value, onChange, placeholder }: NonNullable<FilterBarProps['search']>) => {
  const [text, setText] = useState(value)
  const latest = useRef(onChange)
  useEffect(() => { latest.current = onChange })
  // What this last sent, so a value that comes back late isn't taken for a change from outside
  const sent = useRef(value)
  useEffect(() => {
    if (value === sent.current) return
    sent.current = value
    setText(value)
  }, [value])

  const send = (next: string) => {
    if (next === sent.current) return
    sent.current = next
    latest.current(next)
  }
  useEffect(() => {
    if (text === sent.current) return
    const timer = setTimeout(() => send(text), SEARCH_WAIT_MS)
    return () => clearTimeout(timer)
  }, [text])

  return (
    <label className={styles.search}>
      <Glyph name="search" size={16} aria-hidden="true" />
      <input
        type="search"
        className={styles.searchInput}
        aria-label={placeholder}
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') send(text) }}
      />
    </label>
  )
}

const View = ({ value, options, onChange }: NonNullable<FilterBarProps['view']>) => (
  <SegmentedControl
    label="View"
    className={styles.view}
    value={value}
    onChange={(next) => { if (next) onChange(next) }}
    options={options.map((option) => ({
      value: option.value,
      label: <><Glyph name={option.glyph} size={18} aria-hidden="true" /><span className={hidden}>{option.label}</span></>,
    }))}
  />
)

const FilterButton = ({ filter }: { filter: Filter }) => (
  <RadixMenu.Root>
    <RadixMenu.Trigger className={styles.filter} data-on={chosenOf(filter).length > 0 || undefined}>
      <span>{filter.label}: <b className={styles.chosen}>{summaryOf(filter)}</b></span>
      <Glyph name="chevron-down" size={14} aria-hidden="true" />
    </RadixMenu.Trigger>
    <RadixMenu.Portal>
      <RadixMenu.Content align="start" sideOffset={6} collisionPadding={8} className={menuStyles.content} aria-label={filter.label}>
        <Choices filter={filter} />
      </RadixMenu.Content>
    </RadixMenu.Portal>
  </RadixMenu.Root>
)

const MoreFilters = ({ filters }: { filters: Filter[] }) => {
  const on = filters.filter((filter) => chosenOf(filter).length > 0).length
  return (
    <RadixMenu.Root>
      <RadixMenu.Trigger className={styles.filter} data-on={on > 0 || undefined}>
        <span>More filters{on > 0 && <b className={styles.chosen}> {on}</b>}</span>
        <Glyph name="chevron-down" size={14} aria-hidden="true" />
      </RadixMenu.Trigger>
      <RadixMenu.Portal>
        <RadixMenu.Content align="start" sideOffset={6} collisionPadding={8} className={menuStyles.content}>
          {filters.map((filter) => (
            <RadixMenu.Sub key={filter.key}>
              <RadixMenu.SubTrigger className={menuStyles.item}>
                <span>{filter.label}: {summaryOf(filter)}</span>
                <Glyph name="chevron-right" size={14} className={styles.mark} aria-hidden="true" />
              </RadixMenu.SubTrigger>
              <RadixMenu.Portal>
                <RadixMenu.SubContent sideOffset={2} collisionPadding={8} className={menuStyles.content}>
                  <Choices filter={filter} />
                </RadixMenu.SubContent>
              </RadixMenu.Portal>
            </RadixMenu.Sub>
          ))}
        </RadixMenu.Content>
      </RadixMenu.Portal>
    </RadixMenu.Root>
  )
}

const Mark = () => (
  <RadixMenu.ItemIndicator className={styles.mark}><Glyph name="tick" size={16} aria-hidden="true" /></RadixMenu.ItemIndicator>
)

const Choices = ({ filter }: { filter: Filter }) => {
  const chosen = chosenOf(filter)
  if (filter.multiple) {
    return filter.options.map((option) => (
      <RadixMenu.CheckboxItem
        key={option.value}
        className={menuStyles.item}
        checked={chosen.includes(option.value)}
        // Stays open, to choose another
        onSelect={(event) => { event.preventDefault(); choose(filter, option.value) }}
      >
        {option.label}<Mark />
      </RadixMenu.CheckboxItem>
    ))
  }
  return (
    <RadixMenu.RadioGroup value={chosen[0] ?? ''} onValueChange={(value) => choose(filter, value || undefined)}>
      {[{ value: '', label: 'Any' }, ...filter.options].map((option) => (
        <RadixMenu.RadioItem key={option.value} value={option.value} className={menuStyles.item}>
          {option.label}<Mark />
        </RadixMenu.RadioItem>
      ))}
    </RadixMenu.RadioGroup>
  )
}

const FilterSheet = ({ filters, view, done }: { filters: Filter[]; view: FilterBarProps['view']; done: string }) => {
  const [open, setOpen] = useState(false)
  const on = filters.filter((filter) => chosenOf(filter).length > 0).length
  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      title="Filter"
      trigger={
        <button type="button" className={styles.filter} data-on={on > 0 || undefined} aria-label={on > 0 ? `Filter, ${on} on` : undefined}>
          <Glyph name="filter" size={18} aria-hidden="true" />
          <span>Filter{on > 0 && <b className={styles.chosen}> {on}</b>}</span>
        </button>
      }
      footer={<Button type="button" variant="primary" size="lg" className={styles.done} onClick={() => setOpen(false)}>{done}</Button>}
    >
      <div className={styles.sheet}>
        {filters.map((filter) => {
          const chosen = chosenOf(filter)
          return (
            <Chips
              key={filter.key}
              label={filter.label}
              options={[{ value: undefined, label: 'Any' }, ...filter.options]}
              isOn={(value) => (value === undefined ? chosen.length === 0 : chosen.includes(value))}
              onPress={(value) => choose(filter, value)}
            />
          )
        })}
        {view && <Chips label="View" options={view.options} isOn={(value) => value === view.value} onPress={(value) => { if (value) view.onChange(value) }} />}
      </div>
    </Sheet>
  )
}

const Chips = ({ label, options, isOn, onPress }: {
  label: string
  options: { value: string | undefined; label: string }[]
  isOn: (value: string | undefined) => boolean
  onPress: (value: string | undefined) => void
}) => {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <div id={id} className={styles.chipsLabel}>{label}</div>
      <div className={styles.chips}>
        {options.map((option) => (
          <button key={option.label} type="button" className={styles.chip} aria-pressed={isOn(option.value)} onClick={() => onPress(option.value)}>
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

const SelectionBar = ({ count, actions, onClear, phone }: NonNullable<FilterBarProps['selection']> & { phone: boolean }) => {
  const single = actions.filter((action): action is MenuAction => 'onPress' in action)
  // Grouped ones, and any that don't fit, are in a menu
  const shown = phone || single.length < actions.length ? [] : single.slice(0, ON_SELECTION)
  const rest = actions.slice(shown.length)
  return (
    <div className={styles.bar} role="group" aria-label={`${count} selected`}>
      <b role="status" className={styles.selected}>{count} selected</b>
      {shown.map((action) => (
        <Button
          key={action.label}
          type="button"
          variant="outline"
          className={[styles.action, action.tone === 'danger' ? styles.actionDanger : undefined].filter(Boolean).join(' ')}
          disabled={action.disabled !== undefined}
          title={action.disabled}
          onClick={action.onPress}
        >
          {action.label}
        </Button>
      ))}
      {rest.length > 0 && (
        <Menu
          title={`${count} selected`}
          align="start"
          items={rest}
          trigger={
            shown.length > 0
              ? <Button type="button" variant="outline" glyph="more" aria-label="More actions" />
              : <Button type="button" variant="outline">Actions</Button>
          }
        />
      )}
      <button type="button" className={`${textButton} ${styles.clearSelection}`} onClick={onClear}>Clear</button>
    </div>
  )
}
