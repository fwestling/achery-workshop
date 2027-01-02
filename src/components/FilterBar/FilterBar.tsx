import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import * as RadixPopover from '@radix-ui/react-popover'
import { useId, useRef, useState } from 'react'
import { Glyph } from '../../glyphs/Glyph'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { hidden, textButton } from '../../internal/parts.css'
import { Sheet } from '../../internal/Sheet'
import { useDelayed } from '../../internal/useDelayed'
import { PHONE } from '../../theme/breakpoints'
import type { GlyphName } from '../../types/components'
import { Button } from '../Button/Button'
import { Menu, type MenuAction, type MenuItem } from '../Menu/Menu'
import * as menuStyles from '../Menu/Menu.css'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl'
import { TypedFields, isTyped, summaryOfTyped, usePending, type DateFilter, type NumberFilter, type Pending, type TextFilter, type TypedFilter } from './TypedFields'
import * as styles from './FilterBar.css'

export type { DateFilter, FilterRange, NumberFilter, TextFilter } from './TypedFields'

/** One filter in a {@link FilterBar}, with a set of answers to choose from. */
export interface Filter {
  /** This kind has none. `text`, `number` and `date` are {@link TextFilter}, {@link NumberFilter} and {@link DateFilter}. */
  type?: undefined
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

/** Any of the filters a {@link FilterBar} takes. */
export type AnyFilter = Filter | TextFilter | NumberFilter | DateFilter

/** Props for the {@link FilterBar} component. */
export interface FilterBarProps {
  /** `onChange` is called 200ms after the last key. */
  search?: { value: string; onChange: (value: string) => void; placeholder: string }
  /**
   * Chosen from `options`, or typed: `type` is `text` for words, or `number` or `date` for a range. The first four are
   * on the bar, and the rest behind "More filters".
   */
  filters?: AnyFilter[]
  /**
   * The order it's in: "Sort: newest", last on the bar and in the sheet on a phone. It isn't a filter, so it doesn't
   * count as one and isn't cleared. A `Table` sorts by its column headers, which go when it turns into rows on a phone:
   * `phoneOnly` shows this only then.
   */
  sort?: { value?: string | undefined; options: { value: string; label: string }[]; onChange: (value: string) => void; phoneOnly?: boolean } | undefined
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

const chosenOf = ({ value }: Filter): string[] => (value === undefined || value === '' ? [] : Array.isArray(value) ? value : [value])
const isOn = (filter: AnyFilter) => (isTyped(filter) ? summaryOfTyped(filter) !== undefined : chosenOf(filter).length > 0)
const summaryOf = (filter: AnyFilter) => {
  if (isTyped(filter)) return summaryOfTyped(filter) ?? 'any'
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
export function FilterBar({ search, filters = [], sort, view, count, selection, onClear, className }: FilterBarProps) {
  const phone = useMediaQuery(PHONE)
  const countRef = useRef<HTMLParagraphElement>(null)
  const { showing, total, noun } = count
  const nounFor = (n: number) => noun[n === 1 ? 0 : 1]
  const filtered = (search !== undefined && search.value !== '') || filters.some(isOn)

  const clear = () => {
    if (onClear) onClear()
    else {
      if (search?.value) search.onChange('')
      for (const filter of filters) if (isOn(filter)) filter.onChange(undefined)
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
            (filters.length > 0 || sort || view) && <FilterSheet filters={filters} sort={sort} view={view} done={`Show ${showing} ${nounFor(showing)}`} />
          ) : (
            <>
              {filters.slice(0, ON_BAR).map((filter) =>
                isTyped(filter) ? <TypedButton key={filter.key} filter={filter} /> : <FilterButton key={filter.key} filter={filter} />)}
              {filters.length > ON_BAR && <MoreFilters filters={filters.slice(ON_BAR)} />}
              {sort && !sort.phoneOnly && <SortButton {...sort} />}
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
  const { text, setText, flush } = useDelayed(value, onChange)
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
        onKeyDown={(e) => { if (e.key === 'Enter') flush() }}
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

/** "Newest" in the menu, and "Sort: newest" on the button. An abbreviation such as "ABV" keeps its capitals. */
const midSentence = (label: string) => (/^\p{Lu}\p{Lu}/u.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1))

const SortButton = ({ value, options, onChange }: NonNullable<FilterBarProps['sort']>) => {
  const chosen = options.find((option) => option.value === value)
  return (
    <RadixMenu.Root>
      <RadixMenu.Trigger className={styles.filter}>
        <span>Sort{chosen && <>: <b className={styles.chosen}>{midSentence(chosen.label)}</b></>}</span>
        <Glyph name="chevron-down" size={14} aria-hidden="true" />
      </RadixMenu.Trigger>
      <RadixMenu.Portal>
        <RadixMenu.Content align="start" sideOffset={6} collisionPadding={8} className={menuStyles.content} aria-label="Sort">
          <RadixMenu.RadioGroup value={value ?? ''} onValueChange={onChange}>
            {options.map((option) => (
              <RadixMenu.RadioItem key={option.value} value={option.value} className={menuStyles.item}>{option.label}<Mark /></RadixMenu.RadioItem>
            ))}
          </RadixMenu.RadioGroup>
        </RadixMenu.Content>
      </RadixMenu.Portal>
    </RadixMenu.Root>
  )
}

/** Fields in a panel under the button. A menu can't hold them: it takes the keys. */
const TypedButton = ({ filter }: { filter: TypedFilter }) => {
  const [open, setOpen] = useState(false)
  const pending = usePending()
  const change = (next: boolean) => {
    if (!next) pending.flush()
    setOpen(next)
  }
  return (
    <RadixPopover.Root open={open} onOpenChange={change}>
      <RadixPopover.Trigger className={styles.filter} data-on={isOn(filter) || undefined}>
        <span>{filter.label}: <b className={styles.chosen}>{summaryOf(filter)}</b></span>
        <Glyph name="chevron-down" size={14} aria-hidden="true" />
      </RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content align="start" sideOffset={6} collisionPadding={8} className={styles.panel} aria-label={filter.label}>
          <TypedFields filter={filter} pending={pending} onDone={() => change(false)} />
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  )
}

const MoreFilters = ({ filters }: { filters: AnyFilter[] }) => {
  const choices = filters.filter((filter) => !isTyped(filter))
  return choices.length === filters.length ? <MoreMenu filters={choices} /> : <MorePanel filters={filters} />
}

const MoreLabel = ({ on }: { on: number }) => (
  <>
    <span>More filters{on > 0 && <> <b className={styles.chosen}>{on}</b></>}</span>
    <Glyph name="chevron-down" size={14} aria-hidden="true" />
  </>
)

/** When any of them is typed, all of them are laid out in one panel, as they are in the sheet on a phone. */
const MorePanel = ({ filters }: { filters: AnyFilter[] }) => {
  const [open, setOpen] = useState(false)
  const pending = usePending()
  const on = filters.filter(isOn).length
  const change = (next: boolean) => {
    if (!next) pending.flush()
    setOpen(next)
  }
  return (
    <RadixPopover.Root open={open} onOpenChange={change}>
      <RadixPopover.Trigger className={styles.filter} data-on={on > 0 || undefined}><MoreLabel on={on} /></RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content align="start" sideOffset={6} collisionPadding={8} className={`${styles.panel} ${styles.morePanel}`} aria-label="More filters">
          <Laid filters={filters} pending={pending} onDone={() => change(false)} />
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  )
}

const MoreMenu = ({ filters }: { filters: Filter[] }) => {
  const on = filters.filter(isOn).length
  return (
    <RadixMenu.Root>
      <RadixMenu.Trigger className={styles.filter} data-on={on > 0 || undefined}>
        <MoreLabel on={on} />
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

/** Every filter laid out under its label. */
const Laid = ({ filters, pending, onDone }: { filters: AnyFilter[]; pending: Pending; onDone: () => void }) =>
  filters.map((filter) => {
    if (isTyped(filter)) return <LaidTyped key={filter.key} filter={filter} pending={pending} onDone={onDone} />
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
  })

const LaidTyped = ({ filter, pending, onDone }: { filter: TypedFilter; pending: Pending; onDone: () => void }) => {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <div id={id} className={styles.chipsLabel}>{filter.label}</div>
      <TypedFields filter={filter} pending={pending} onDone={onDone} />
    </div>
  )
}

const FilterSheet = ({ filters, sort, view, done }: {
  filters: AnyFilter[]
  sort: FilterBarProps['sort']
  view: FilterBarProps['view']
  done: string
}) => {
  const [open, setOpen] = useState(false)
  const pending = usePending()
  const on = filters.filter(isOn).length
  const name = filters.length === 0 && sort ? 'Sort' : 'Filter'
  const change = (next: boolean) => {
    if (!next) pending.flush()
    setOpen(next)
  }
  return (
    <Sheet
      open={open}
      onOpenChange={change}
      title={name === 'Filter' && sort ? 'Filter and sort' : name}
      trigger={
        <button type="button" className={styles.filter} data-on={on > 0 || undefined} aria-label={on > 0 ? `Filter, ${on} on` : undefined}>
          <Glyph name={name === 'Sort' ? 'sort' : 'filter'} size={18} aria-hidden="true" />
          <span>{name}{on > 0 && <b className={styles.chosen}> {on}</b>}</span>
        </button>
      }
      footer={<Button type="button" variant="primary" size="lg" className={styles.done} onClick={() => change(false)}>{done}</Button>}
    >
      <div className={styles.sheet}>
        <Laid filters={filters} pending={pending} onDone={() => change(false)} />
        {sort && <Chips label="Sort" options={sort.options} isOn={(value) => value === sort.value} onPress={(value) => { if (value !== undefined) sort.onChange(value) }} />}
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
