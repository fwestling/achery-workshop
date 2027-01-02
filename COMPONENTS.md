# achery-ui — Component Inventory

Use this as context when analysing other projects for migration opportunities.

**Install:** `pnpm add achery-ui` · **CSS:** `import 'achery-ui/style.css'` (includes the brand fonts) · **Requires:** React 19+

---

## Theme

```tsx
import { AcheryProvider, useTheme } from 'achery-ui'

<AcheryProvider defaultTheme="light" defaultAccent="terracotta">
  {/* app */}
</AcheryProvider>

const { theme, toggleTheme, accent, setAccent, metal } = useTheme()
```

`defaultTheme`: `'light' | 'dark' | 'system'`  
`defaultAccent`: `'terracotta' | 'moss' | 'plum' | 'ochre' | 'rust' | 'copper' | 'slate' | 'woad' | 'verdigris' | 'mauve' | 'amber' | 'fern' | 'blush' | 'olive'` (`olive` is a legacy alias of `moss`; `copper` is deprecated as an accent, since copper is now a metal). Each accent sets `accentFg` to its `on<Accent>` token, 4.5:1 or more in both themes  
`defaultDial`: `'underline' | 'chrome' | 'surface'` — how loudly the accent runs (default `'chrome'`)  
`metal`: `'gold' | 'silver' | 'copper'` — the project's decoration-only hairline colour (`vars.color.metal`, `--achery-color-metal`), written to `data-metal`. Omit it to take the accent's pairing (`accentMetal`: terracotta, ochre, amber, blush, copper → silver; slate, woad, plum, mauve, moss, rust → gold; verdigris, fern → copper). Rules, ornament and the occasion card's trim only: never text, fills, control borders or focus rings  
`defaultSurfaceOrigin`: `'web-first' | 'native-first' | 'parity' | 'native-only'` — adaptation ladder direction (default `'web-first'`)

---

## Components

### AppBar
Top-of-page bar with brand, search, theme/accent controls, avatar, custom actions.

```tsx
<AppBar
  brandName="My App"           // string
  brandSub="subtitle"          // string
  brandLogo={<img … />}        // ReactNode — replaces the default hex mark (~20×20)
  showSearch                   // boolean (default true)
  searchPlaceholder="…"        // string
  isDark={theme === 'dark'}    // boolean
  onToggleTheme={toggleTheme}  // () => void — shows toggle if present
  accent={accent}              // AccentColor — shows picker if present (offers `pickableAccents`)
  onAccentChange={setAccent}   // (AccentColor) => void
  avatarInitials="AB"          // string — shows <Avatar> at trailing edge
  brandHref="/"                // string — makes the brand a link; `renderLink` takes a router's
  leading={<Node />}           // ReactNode — after the brand, such as a project switcher
  trailing={<Node />}          // ReactNode — the far right; the plain search field is then off unless `showSearch`
  onSearchOpen={() => {}}      // () => void — search is a button that opens it, in place of a field
  menuOpen={menuOpen}          // boolean — whether the navigation drawer is open, for screen readers
  onNewClick={() => {}}        // () => void — shows "New" button if present
  actions={<Node />}           // ReactNode — custom slot
  onMenuClick={() => {}}       // () => void — shows hamburger at leading edge
  onSearch={(q) => {}}         // (query: string) => void — fires on Enter in search
  onSearchFocus={() => {}}     // () => void — fires when search input focuses
/>
```

For a whole app, use `AppShell`, which puts this and `Sidebar` together.

---

### Badge
Inline label for status, category, or metadata.

```tsx
<Badge
  tone="saved"      // 'saved' | 'drafting' | 'stopped' | 'archived' | 'neutral' (default)
                    // | 'success' | 'warn' | 'danger' | 'info'
  variant="outline" // 'outline' (default) | 'solid' | 'pill' | 'plain' (a square and a sentence-case word, for a status in a table)
  dot               // boolean — status dot
  hue="plum"        // AccentColor — colours the dot with an accent instead of the tone
>
  Published
</Badge>
```

The tone is carried by the border and dot; the label is `fg2`, so it reads at 4.5:1 or better on any ground in either theme (no tone colour does as 10px text everywhere). A solid badge fills with the tone and sets its label in a colour chosen per theme to pass on it. The colours come from `badgeTones` in `achery-ui/tokens`, shared with the native Badge and StatusDot.

---

### Button
Primary interactive element.

```tsx
<Button
  variant="primary"   // 'primary' | 'secondary' (default) | 'outline' | 'accent' | 'ghost' | 'danger'
  size="md"           // 'sm' 28px | 'md' 36px (default) | 'lg' 44px; every size is 44px on coarse pointers
  glyph="book"        // GlyphName — optional icon
  glyphPosition="start" // 'start' (default) | 'end'
  kbd="⌘S"           // string — keyboard shortcut hint (display only)
  onClick={…}
>
  Save
</Button>

// Labels are sentence case, 13px / 600 / 0.01em (14px on lg and on coarse pointers); never uppercase.
// secondary (the default) is filled: surface2 with a border2 edge.
// outline is transparent; its border takes the accent under the chrome and surface dials, border2 under underline.
// ghost is for icon and toolbar buttons only: transparent at rest, filled and edged on hover and focus.
// A glyph with no label renders a square icon button: give it an aria-label.
<Button variant="ghost" glyph="cross" aria-label="Close" />
// danger: `dangerFill` (the same deep red in both themes) with `onDanger` text and a `border` edge
// href renders an <a> styled as a button — use for navigation
<Button variant="accent" size="lg" href="/signup">Start a list</Button>

// Style another element (e.g. a router Link) as a button
<Link to="/lists" className={buttonClassName({ variant: 'accent', size: 'md' })}>My lists</Link>
```

---

### Card
Container surface for grouping content.

```tsx
<Card
  variant="stamp"    // 'flat' (default) | 'stamp' (hard shadow) | 'stampLg' | 'occasion'
  padding="md"       // 'none' | 'sm' | 'md' (default) | 'lg'
  header={<Node />}  // ReactNode — rendered above content with border
  marginalia="fern"  // GlyphName — decorative corner glyph
  marginaliaSize={80}// number px (default 80)
>
  content
</Card>

// The occasion card: for a bounded, infrequent moment (a confirmation, a receipt, one featured card).
// An accent band with accentFg text over a metal hairline, a surface body, an optional footer over a metal rule.
<Card variant="occasion" title="Batch sealed" footer={<Button variant="accent">Print labels</Button>}>
  <Body>Twelve jars sealed.</Body>
</Card>
```

`title` (occasion only): the band's slab title; takes the place of `header` there. `footer` (occasion only): a row over a metal rule.

---

### Eyebrow
Uppercase section label with optional count.

```tsx
<Eyebrow count={12} after={<Node />}>Recipes</Eyebrow>
```

Under the `chrome` and `surface` dials, a short accent rule sits before the label; under `underline`, it doesn't. The label itself is always `fg2`.

---

### Form inputs
Layout wrapper + four input primitives. Compose `Field` with any input child.

```tsx
import { Field, Input, Textarea, Select, SearchInput } from 'achery-ui'

<Field label="Name" hint="e.g. Iron-Gall" error="Enter a name.">
  <Input value={…} onChange={…} />
</Field>

<Field label="Notes">
  <Textarea rows={4} />
</Field>

<Field label="Status">
  <Select value={…} onChange={…}>
    <option value="a">A</option>
  </Select>
</Field>

<SearchInput placeholder="Search…" value={…} onChange={…} />
```

Labels are sentence case, shown as you write them. An `error` sits above the hint, which stays, and gives
the control inside a danger border; `error` on the control itself overrides that. Say what to do: "Enter a name."

A `Field`'s label names the control inside it and its error and hint describe it — automatic for
`Input`, `Textarea`, `Select`, `SearchInput`, `TagInput`, `DatePicker`, `Combobox`, `SingleCombobox`, `ColourInput`,
`GlyphPicker`, `RadioList` and `SegmentedControl`. Put one control in each. A control given its own `id` keeps it, and the label
points at that id. A custom control spreads `useFieldControl()`:

```tsx
const MyControl = () => <input {...useFieldControl()} />
<Field label="Colour" hint="Hex"><MyControl /></Field>
```

---

### TagInput
Chips-in-input for a list of short string tags. Web counterpart of the native `TagInput`.
Enter to add (or a character in `separators`), Backspace or × to remove; autocompletes from `suggestions`.
Chips use the active accent.

```tsx
import { TagInput } from 'achery-ui'

const [tags, setTags] = useState<string[]>(['fiction', 'draft'])

<TagInput
  value={tags}
  onChange={setTags}
  suggestions={['fiction', 'fantasy', 'draft']}
  placeholder="Add a tag…"
/>
```

| Prop | Type | Notes |
|---|---|---|
| `value` | `string[]` | Selected tags (controlled) |
| `onChange` | `(tags: string[]) => void` | |
| `suggestions` | `string[]` | Optional autocomplete list |
| `normalize` | `(raw: string) => string` | Default: lowercase + trim + collapse whitespace |
| `separators` | `string[]` | Characters that confirm a tag, as Enter does; pasted text splits at each. Default `[]` (Enter only, so phrases work). Pass `[',', ' ']` for single-word tags, the native default |
| `placeholder` | `string` | Shown when empty |
| `disabled` | `boolean` | |

---

### Glyph
Single SVG icon from the 405-glyph set. Inherits `currentColor`.

```tsx
<Glyph
  name="fern"   // GlyphName (required)
  size={16}     // number px (default 16)
  title="Fern"  // string — accessible label; omit for decorative
/>
```

**GlyphName values** — browse and search them all at [workshop.achery.dev/glyphs](https://workshop.achery.dev/glyphs). In code: `GlyphCategories` (by category, the set `GlyphPicker` offers), `searchGlyphs(query, names)` and `glyphLabel(name)`.

**Renamed glyphs** — `mark` and `wordmark` are deprecated names for `hex-arrow` and `hex-arrow-lockup`. They still render, but neither drawing is the Achery logo. `RenamedGlyphs` maps old names to new; `currentGlyphName(name)` follows it (use it to migrate stored glyph names).

**Unknown names** render an empty box of the requested size rather than throwing.

---

### Marginalia
Decorative botanical/alchemical glyph for corner ornamentation. `aria-hidden`, positioned absolutely — parent needs `position: relative`.

```tsx
<Marginalia
  glyph="fern"   // GlyphName (default 'fern')
  size={120}     // number px (default 120)
  opacity={0.4}  // number 0–1 (default 0.4)
  accent         // boolean — use accent colour
/>
```

---

### Modal
A dialog for one short job that doesn't need a page of its own: making something with four fields or fewer, or changing one thing. For a question use `useConfirm`, and for anything longer a page. Portaled to `document.body`.

```tsx
<Modal
  open={open} onOpenChange={setOpen} title="New location"
  submitLabel="Add location"
  dirty={name !== ''}
  onSubmit={async () => { await add(name); setOpen(false) }}
>
  <Field label="Name"><Input value={name} onChange={…} /></Field>
</Modal>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open`, `onOpenChange` | `boolean`, `(open) => void` | — | Controlled. Or pass `trigger` (and `defaultOpen`) |
| `title`, `description` | `ReactNode` | — | The title names the job as its button does |
| `size` | `'sm' \| 'md' \| 'lg' \| 'full'` | `'sm'` | 440px, 600px, 760px (a table or a picture), or the whole window with no border |
| `footer` | `ReactNode` | — | The buttons, at the right: Cancel (`outline`), then the action (`primary`) |
| `onSubmit` | `(FormEvent) => unknown` | — | Makes the dialog a form. Return a promise and it waits for it |
| `submitLabel` | `string` | — | The form's action. Draws the footer: Cancel, then this |
| `dirty` | `boolean` | `false` | Something was typed, so closing asks first |
| `error` | `string` | — | Why it wasn't saved, in the footer. A rejected `onSubmit` says "Couldn’t save. What you typed is still here." by itself |
| `dismissible` | `boolean` | `true` | `false`: no close button, and pressing outside does nothing. Escape still asks to close |
| `showClose` | `boolean` | `dismissible` | `false` when Cancel is the way out |
| `role` | `'dialog' \| 'alertdialog'` | `'dialog'` | `alertdialog` interrupts to ask for a decision |
| `aria-describedby` | `string` | — | The id of body text that describes it, when there's no `description` |

- The title and footer stay put, and the body scrolls when the window is short. (`scrollable` does nothing now, and is deprecated.)
- Below 600px it's a sheet across the bottom of the window, with 44px buttons. An `alertdialog` stays in the middle, and `full` fills the window.
- Focus starts in the first field, or wherever `autoFocus` is. Closing gives it back to the trigger or, for a controlled Modal, to whatever had it when the dialog opened.

With `onSubmit`, Enter in a field submits. In a text area Enter adds a line, and Ctrl Enter or ⌘ Enter submits. `preventDefault` is called for you, and the dialog stays open until you close it. Pressing outside a form does nothing. While the promise is pending the dialog can't be changed, submitted again or closed.

With a `footer` of your own, a button in a form submits unless it says otherwise, so mark each one. That Cancel also closes without asking, whatever `dirty` says:

```tsx
footer={<>
  <Button type="button" variant="outline" onClick={close}>Cancel</Button>
  <Button type="submit" variant="primary">Add location</Button>
</>}
```

---

### Sidebar
Vertical navigation with labelled groups.

```tsx
import { Sidebar, type NavGroupDef } from 'achery-ui'

const groups: NavGroupDef[] = [
  {
    label: 'Library',
    items: [
      { id: '/recipes', label: 'All Recipes', glyph: 'scroll', count: 8 },
      { id: '/archive', label: 'Archived',    href: '/archive' },
    ],
  },
]

<Sidebar
  groups={groups}
  activeId={currentPath}           // string
  onItemClick={id => navigate(id)}
  footer={<Node />}
  collapsed={isCollapsed}          // boolean — icon-only mode (52px)
  onCollapsedChange={setCollapsed} // (boolean) => void — shows the collapse toggle (desktop mode only)
  mobileOpen={menuOpen}            // boolean — passing it (even false) switches to fixed overlay mode
  onMobileOpenChange={setMenuOpen} // (boolean) => void — backdrop click and Escape fire this
/>
```

Items render as `<a>` when `href` is set, otherwise `<button>`.

**Overlay mode** (`mobileOpen` passed): pass it only on narrow viewports, with `useIsDesktop()` (see Hooks).
While open, Escape closes it, focus moves to the active item, and focus returns where it was (usually the
menu button) on close. While closed the panel is `inert`, so its links are out of the tab order.
Tab stays inside it, and choosing a link closes it. `mobileTitle` names it at the top, with a close button, and
`mobileHeader` is a place under that for a project switcher.
`mobileBreakpoint` is deprecated and has no effect.

`settings` takes one item to keep at the foot, under a hairline. `children` replaces `groups`, for a tree of pages.
`aria-label` names the navigation.

`NavItemDef` props: `id`, `label`, `glyph?`, `icon?`, `iconColor?`, `href?`, `count?`, `countTone?: 'accent' | 'neutral'`  
`countTone='accent'` renders the count badge in the current accent colour.  
`icon` — a custom leading `ReactNode` (monogram, avatar, bespoke mark) rendered in place of `glyph`; takes precedence over it. Keep it ~14–18px square.  
`iconColor` — tints the leading `glyph` via `currentColor` (any CSS colour). Ignored when a custom `icon` is supplied — colour that yourself.

---

### Table
Three or more facts about each item, compared down columns. With one or two facts, use `ListRow`s.

```tsx
import { Table, type ColumnDef } from 'achery-ui'

const columns: ColumnDef<Row>[] = [
  { key: 'name',  label: 'Name',  sortable: true },
  { key: 'qty',   label: 'Qty',   mono: true, width: '80px' },
  { key: 'badge', label: 'Status', render: row => <Badge>{row.status}</Badge> },
]

<Table
  columns={columns}
  data={rows}                      // T[] | undefined — undefined while loading
  rowKey={r => r.id}
  rowHref={r => `/items/${r.id}`}  // (row) => string — the first cell is a link, and pressing the row follows it
  rowActions={r => [{ label: 'Rename', glyph: 'pencil', onPress: () => {} }]} // (row) => MenuItem[] — a menu behind `more`
  rowLabel={r => r.name}           // (row) => string — what a row is called to screen readers (default: the first column)
  selectedKeys={selected}          // string[] — controlled selection
  onSelectedKeysChange={setSelected} // (keys) => void — adds checkboxes, and one in the header for all of them
  onRowClick={(key, row) => {}}    // row click handler, mouse only: use rowHref for a row that opens something
  defaultSortKey="name"            // uncontrolled initial sort
  defaultSortDir="asc"             // 'asc' | 'desc' | null — uncontrolled initial direction
  sortKey={sortKey}                // controlled sort column
  sortDir={sortDir}                // 'asc' | 'desc' | null
  onSortChange={(key, dir) => {}}
  dense                            // 13px text in 32px rows, for long reference tables (default: 14px in 40px)
  toolbar={<SearchInput … />}      // ReactNode — rendered above table with bottom border
  emptyState={<EmptyState … />}    // ReactNode — shown when data is empty, under the header
  error={failed && <ErrorState … />} // ReactNode — in place of the rows when they couldn't be loaded
  pageIndex={page}                 // number (0-based) — enables pagination row
  pageSize={25}                    // number — rows per page
  totalRows={total}                // number — total across all pages
  onPageChange={setPage}           // (page: number) => void
/>
```

`ColumnDef`: `key`, `label`, `render?`, `sortable?`, `mono?`, `width?`, `align?: 'end'` for numbers, `priority?: 1 | 2 | 3`.

A sortable header is a button. Sorting goes up, down, then off, and with a `defaultSortKey` and `defaultSortDir` only up and down, so there is always a visible order.

**Below 600px**, when any column has a `priority`, each row becomes a `ListRow`: `1` is its title, `2` its detail (the first two), and the rest are left out. With no priorities the table scrolls sideways, which is only right when columns are compared with each other.

`rowHref` uses a router's link inside an `AppShell` with `renderLink`, or takes its own `renderLink`.

---

### Tabs
Accessible tab navigation, built on Radix Tabs.

```tsx
import { Tabs, type TabItem } from 'achery-ui'

const items: TabItem[] = [
  { value: 'overview',     label: 'Overview',     content: <Overview /> },
  { value: 'ingredients',  label: 'Ingredients',  content: <Ingredients />, disabled: false },
]

<Tabs
  items={items}
  defaultValue="overview"      // uncontrolled
  value={tab}                  // controlled
  onValueChange={setTab}
/>
```

Also exports `TabsPrimitive` (raw Radix) for custom layouts.

---

### Toast
Imperative notification system, portaled to `document.body`.

```tsx
// Wrap tree once (inside AcheryProvider)
import { ToastProvider, useToast } from 'achery-ui'
<ToastProvider>{children}</ToastProvider>

// Anywhere in the tree
const { toast } = useToast()
toast({ title: 'Saved.' })
toast({ title: '“Oil the bench” added to tomorrow', action: { label: 'Open', onPress: openTomorrow } })
toast({ title: 'Couldn’t turn off sharing. It’s still on.', kind: 'failed' })
```

| Option | Notes |
|---|---|
| `title`, `description?` | One line says most things |
| `kind` | `failed` stays 8 seconds |
| `action` | `{ label, onPress }` is a link at the end of the line. Pressing it closes the toast, once its promise settles, and the toast stays 6 seconds. An element goes under the text instead, and doesn't close it |
| `duration` | 4000 unless the above say otherwise. `0` keeps it until it's dismissed |

It waits while it's pointed at or has the focus, and then has its whole time again.

`useUndoToast()` is for anything that is kept for a while: do it at once, and don't ask first.

```tsx
const undoToast = useUndoToast()
await trash(item.id)
undoToast({ message: `“${item.name}” deleted`, onUndo: () => restore(item.id) })
```

If `onUndo` rejects, it says "Couldn’t put it back. It’s in the trash." (`failedMessage`). Never offer Undo for something that can't be put back: ask first, with `useConfirm`.

---

### Toggle
Binary on/off switch: a square track, hollow when off and filled with the accent when on.

```tsx
<Toggle
  pressed={isDark}              // boolean — controlled
  onPressedChange={toggleTheme} // (boolean) => void
  label="Dark mode"             // ReactNode — visible label; also names the switch (aria-labelledby)
  aria-label="Toggle dark mode" // required if no visible label; overrides `label` as the name
  disabled={false}
/>
```

---

### Tooltip
Contextual label on hover/focus, portaled to avoid clipping.

```tsx
<Tooltip
  content="Archive this recipe" // ReactNode
  side="top"                    // 'top' (default) | 'right' | 'bottom' | 'left'
  delayDuration={400}           // ms (default 400)
>
  <Button>…</Button>  {/* must be a focusable element */}
</Tooltip>
```

---

### Typography
Four typographic components.

```tsx
import { Display, Heading, Body, Mono } from 'achery-ui'

<Display as="h1">Pull quote</Display>           // display serif, polymorphic

<Heading level={2}>Section title</Heading>       // h1–h5, level 1 default

<Body variant="lead">Intro paragraph</Body>      // 'base'(14px) | 'lead'(16px) | 'small'(12px)

<Mono variant="small" as="code">0x1F4A9</Mono>  // 'base'(12px) | 'small'(11px), polymorphic
```

---

## Tokens (React Native safe)

```tsx
import { palette, spacing, fontFamilies, fontSizes, shadows, radius,
         duration, easing, accentColors, pickableAccents, accentMetal, metalColors, typeStyles,
         lightTokens, darkTokens, chartColors, badgeTones } from 'achery-ui/tokens'
```

Legibility rules (December 2026): no rendered text below 12px (`fontSizes.xs` is 12px). `typeStyles.control` (13px / 600 / 0.01em, sentence case, 14px on coarse pointers) is every button, tab, segmented-control and menu label. `typeStyles.eyebrow` (12px / 600 / 0.06em, uppercase) is the only uppercase style: eyebrows, table headers, status pills, form labels. `fgMute` is for decoration and 24px+ text only; `fg3` is the smallest text colour (4.5:1 or more on every ground).

**Text size.** Text on the web follows the size a person sets in their browser. Sizes here are in px at the browser's default, 16px; the styles are in `rem`. Dialogs, menus, panels and page widths grow with the text, and the breakpoints are in `em`, so large text gets the narrower layout, as zooming does. Borders, spacing, glyphs and the initials in an `Avatar` don't change. In an app:

- Write font sizes in `rem`: `font-size: 0.875rem` is 14px. One in px stays as it is while the text around it grows
- Don't set `font-size` on `html`. Everything is worked out from it. `AcheryProvider` sets the base size (14px, 16px for touch) on its own element and on `body`
- Write width queries in `em`, or use `useIsDesktop`, so that they change along with the library's
- `fontSizes` and `typeStyles` are still in px, because phones read them

`lightTokens` / `darkTokens` also carry the twelve `on<Accent>` tokens (`onTerracotta`, `onRust`, … `onMauve`: text on that family's fill) and `metal`. `accentColors[name].fg` / `.fgDark` are the same values. `metalColors[metal].light` / `.dark` give each metal's colour per theme.

`pickableAccents` is the eleven accents to offer in a picker, in order. `accentColorNames` lists every accent that renders, adding `rust` (it reads as danger), `copper` (a metal) and `olive` (moss's old name): use it to check a stored choice, not to build a picker.

`dangerFill` and `onDanger` are a danger button's fill and text, the same deep red in both themes. Give the fill a `border` edge. `danger` itself is for error text and marks; it turns coral in dark.

Zero DOM, zero React — safe for React Native or any non-browser context.

`chartColors.light` / `chartColors.dark` hold the chart palette (also on the web theme as `vars.chart.series1…6` and `vars.chart.ordinal1…5`):

- `series` — six categorical colours: achery's hues stepped up to chart chroma, in a fixed order. They're validated for colour-blind separation of adjacent slots and for 3:1 contrast against each mode's surface.
- `ordinal` — a five-step slate ramp. It runs light→dark in light mode and dark→light in dark mode, so "more" always stands out.

Text never wears these colours.

`badgeTones.light` / `badgeTones.dark` hold each Badge tone's `edge` (border and dot), `fill` and `onFill` (a solid badge's background and label).

---

## Checkbox

```tsx
import { Checkbox } from 'achery-ui'

<Checkbox label="Accept terms" />
<Checkbox checked={done} onChange={setDone} label="Mark done" />
<Checkbox checked="indeterminate" onChange={handleAll} label="Select all" />
<Checkbox checked disabled label="Locked" />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `checked` | `boolean \| 'indeterminate'` | — | Controlled state |
| `defaultChecked` | `boolean \| 'indeterminate'` | — | Uncontrolled initial state |
| `onChange` | `(v: boolean \| 'indeterminate') => void` | — | |
| `disabled` | `boolean` | — | |
| `label` | `ReactNode` | — | Rendered as associated `<label>` |
| `aria-label` | `string` | — | Use when no visible label |
| `id` | `string` | auto | Auto-generated when `label` is set |
| `className` | `string` | — | |

A ticked box fills with the accent under the `chrome` and `surface` dials, and with ink under `underline`.

---

## Menu

What can be done to one thing, behind a button. Below 600px it opens as a sheet, so the same list works in both.

```tsx
import { Menu } from 'achery-ui'

<Menu
  title="Kell crossing"
  trigger={<Button variant="ghost" glyph="more" aria-label="More actions for Kell crossing" />}
  items={[
    { label: 'Rename', glyph: 'pencil', onPress: rename },
    { label: 'Move…', glyph: 'arrow-right', disabled: 'There’s nowhere else to move it', onPress: move },
    { label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: remove },
  ]}
/>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `trigger` | `ReactNode` | — | One button |
| `items` | `(MenuItem \| MenuItemDef \| MenuSeparator)[]` | — | |
| `title` | `string` | `'Actions'` | The sheet's title: what the actions are for |
| `header` | `ReactNode` | — | Above the items, such as who is signed in |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` | Preferred open side |
| `align` | `'start' \| 'center' \| 'end'` | `'end'` | Alignment to trigger |
| `renderLink` | `LinkComponent` | the shell's | For items with an `href` |
| `open`, `onOpenChange` | `boolean`, `(open) => void` | its own | For a trigger that decides for itself when to open it |
| `className` | `string` | — | Applied to content panel |

**`MenuItem`** is a `MenuAction`, or a `MenuGroup` of them: `{ group: string, items: MenuAction[] }`.

**`MenuAction`:** `label`, `onPress` or `href`, `glyph?`, `shortcut?`, `tone?: 'danger'`, `disabled?: string`. `disabled` is the reason, shown under the label, and the item can still be reached so that it can be read. `shortcut` is only shown: the app binds it. Dots after a label mean something will be asked first.

Anything that opens a page takes an `href` in place of `onPress`, and is a real link that can open in a new tab.

Put the `danger` item last: a hairline goes before it, and between groups, by itself. In the sheet, an action runs after the sheet has closed, so that what it opens gets the focus.

The older `MenuItemDef` (`id`, `label`, `onSelect`, `glyph?`, `disabled?`, `danger?`) and `MenuSeparator` (`{ type: 'separator', id }`) still work.

---

## DatePicker

```tsx
import { DatePicker } from 'achery-ui'

<DatePicker value={date} onChange={(e) => setDate(e.target.value)} />
<DatePicker value={date} min="2026-01-01" max="2026-12-31" onChange={...} />

// With Field wrapper
<Field label="Scheduled date" {...(errors.date && { error: errors.date })}>
  <DatePicker value={date} onChange={...} />
</Field>
```

```tsx
// datetime-local
<DatePicker type="datetime-local" value={dt} onChange={(e) => setDt(e.target.value)} />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `type` | `'date' \| 'datetime-local'` | `'date'` | Input type |
| `value` | `string` | — | ISO date (`YYYY-MM-DD`) or datetime (`YYYY-MM-DDTHH:mm`) |
| `onChange` | `ChangeEventHandler<HTMLInputElement>` | — | |
| `min` | `string` | — | ISO date/datetime string |
| `max` | `string` | — | ISO date/datetime string |
| `disabled` | `boolean` | — | |
| `error` | `boolean` | the `Field`'s | Applies danger border |
| `placeholder` | `string` | — | |

Extends all native `<input>` attributes (except `type`).

---

## Combobox

```tsx
import { Combobox } from 'achery-ui'

// Fixed options
<Combobox
  value={tags}
  onChange={setTags}
  options={['computer', 'outside', 'quick-win']}
  placeholder="Add tags…"
/>

// Free-text + suggestions
<Combobox
  value={contextTags}
  onChange={setContextTags}
  options={knownTags}
  allowCustom
  placeholder="Add context tags…"
/>

// With Field wrapper
<Field label="Context">
  <Combobox value={selected} onChange={setSelected} options={opts} allowCustom />
</Field>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string[]` | — | Controlled selected values |
| `onChange` | `(v: string[]) => void` | — | |
| `options` | `string[]` | `[]` | Suggested values shown in dropdown |
| `allowCustom` | `boolean` | `false` | Let user type values not in `options` |
| `placeholder` | `string` | — | Shown when no values selected |
| `disabled` | `boolean` | — | |
| `error` | `boolean` | the `Field`'s | Applies danger border |
| `className` | `string` | — | |

**Keyboard:** ↑↓ navigate options, Enter/comma confirm, Backspace removes last chip, Escape closes.

---

## SingleCombobox

Single-select variant of `Combobox`. Selected value is shown directly in the input (no chips). Backspace/Delete when empty clears the selection.

```tsx
import { SingleCombobox } from 'achery-ui'

<SingleCombobox
  value={category}
  onChange={setCategory}
  options={['Subscriptions', 'Utilities', 'Groceries']}
  placeholder="Select a category…"
/>

// Free-text allowed
<SingleCombobox value={val} onChange={setVal} options={opts} allowCustom />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string \| null` | — | Controlled selected value |
| `onChange` | `(v: string \| null) => void` | — | |
| `options` | `string[]` | `[]` | Suggested values |
| `allowCustom` | `boolean` | `false` | Accept typed values not in options |
| `placeholder` | `string` | — | |
| `disabled` | `boolean` | — | |
| `error` | `boolean` | the `Field`'s | Applies danger border |
| `className` | `string` | — | |

**Keyboard:** ↑↓ navigate, Enter selects, Backspace/Delete clears, Escape closes.

---

## Avatar

Circular initials avatar.

```tsx
import { Avatar } from 'achery-ui'

<Avatar initials="FW" />
<Avatar initials="FW" size="lg" tone="moss" />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `initials` | `string` | — | Up to 2 chars, uppercased automatically |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 24 / 32 / 40 px |
| `tone` | `'moss' \| 'neutral'` | `'neutral'` | `neutral` = bg2 fill; `moss` = green fill |
| `className` | `string` | — | |

---

## LetterStamp

Hard-edged square stamp displaying a single letter or glyph. Used inside `EntityPill`.

```tsx
import { LetterStamp } from 'achery-ui'

<LetterStamp letter="A" tone="moss" size={28} />
<LetterStamp glyph="flask" tone="rust" size={36} />
<LetterStamp letter="X" colour="#2a5c8a" size={28} />  // hex escape hatch
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `letter` | `string` | — | Single char, uppercased. Mutually exclusive with `glyph` |
| `glyph` | `GlyphName` | — | Glyph rendered centred. Mutually exclusive with `letter` |
| `size` | `14 \| 20 \| 28 \| 36 \| 48` | `28` | Stamp dimension in px |
| `tone` | `'moss' \| 'rust' \| 'ochre' \| 'plum' \| 'copper' \| 'neutral'` | `'neutral'` | Fill colour pair |
| `colour` | `string` | — | Raw hex — overrides `tone` background |
| `className` | `string` | — | |

---

## EntityPill

Compact entity identifier — `LetterStamp` + label (`variant="chip"`, the default), or an inline mention inside prose (`variant="mention"`). Renders as `<button>`, `<a>`, or `<span>`.

```tsx
// A mention: the label stays fg at weight 500, in the surrounding size; the accent is a 2px underline over a
// 10% tint (18% on hover). Never colour the label with the accent.
<p>Fed by <EntityPill variant="mention" label="Tarn Water" href="/p/tarn" /> in spring.</p>
// A mention whose target doesn't exist yet: dashed underline, fg2 text
<EntityPill variant="mention" label="Harrow Fell" href="/new" missing />
// An optional 0.9em leading glyph
<EntityPill variant="mention" label="Kell" glyph="file" href="/p/kell" />
```

```tsx
import { EntityPill } from 'achery-ui'

<EntityPill label="Acme Corp" letter="A" tone="moss" />
<EntityPill label="Open" glyph="flask" tone="rust" href="/entities/1" />
<EntityPill label="Click me" letter="C" tone="ochre" onClick={handleClick} />
<EntityPill label="Small" letter="S" tone="neutral" size="sm" />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `'chip' \| 'mention'` | `'chip'` | `mention` reads only `label`, `glyph`, `missing`, `href`/`onClick`, `className`, `style` |
| `missing` | `boolean` | `false` | `mention` only: the target doesn't exist yet |
| `label` | `string` | — | Visible text |
| `letter` | `string` | — | Single char for stamp. Mutually exclusive with `glyph` |
| `glyph` | `GlyphName` | — | Glyph for stamp. Mutually exclusive with `letter` |
| `tone` | `'moss' \| 'rust' \| 'ochre' \| 'plum' \| 'copper' \| 'neutral'` | `'neutral'` | Stamp fill + border colour |
| `colour` | `string` | — | Hex escape hatch for stamp background |
| `size` | `'sm' \| 'md'` | `'md'` | `sm` = 22px height; `md` = 28px |
| `onClick` | `() => void` | — | Makes pill a `<button>` |
| `href` | `string` | — | Makes pill an `<a>` |
| `className` | `string` | — | |

---

## Sparkline

Inline SVG sparkline chart. Pure SVG, no dependencies, SSR-safe.

```tsx
import { Sparkline } from 'achery-ui'

<Sparkline data={[1, 3, 2, 5, 4, 6]} tone="positive" />
<Sparkline data={values} tone="negative" width={120} height={36} />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `data` | `number[]` | — | Data points. Fewer than 2 renders empty |
| `width` | `number` | `80` | SVG width in px |
| `height` | `number` | `28` | SVG height in px |
| `tone` | `'positive' \| 'negative' \| 'neutral'` | `'neutral'` | Line colour: success / danger / accent |
| `className` | `string` | — | |

---

## BarChart

Bar and stacked-bar chart. HTML/CSS (no chart dependency), themed by the chart tokens, light and dark.

```tsx
import { BarChart } from 'achery-ui'

// Rows, an ordered series, each bar linking to the list it counts
<BarChart
  label="Entities by status"
  orientation="horizontal"
  scale="ordinal"
  series={['Stub', 'Draft', 'Complete']}
  data={[
    { label: 'NPCs', values: [12, 9, 4], href: '/w/npc?status=stub' },
    { label: 'Locations', values: [3, 8, 14], href: '/w/location' },
  ]}
/>

// Columns over time, one series
<BarChart label="Hours per day" series={['Hours']} data={days} formatValue={(v) => `${v}h`} />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | — | Required. Names the chart for assistive technology and captions its table |
| `data` | `BarChartDatum[]` | — | `{ label, values: number[], href?, onSelect? }` — one value per series (missing, negative or not a number count as 0, everywhere); `href` makes the bar a link, `onSelect` a button |
| `series` | `string[]` | — | In a fixed order — colours follow it, so keep it stable as filters change. ≥ 2 stack, with a legend |
| `scale` | `'categorical' \| 'ordinal'` | `'categorical'` | Categorical for identity (≤ 6 series); ordinal for ordered series, one hue light→dark (≤ 5) |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Columns with a value axis, or rows with labels at the left |
| `height` | `number` | `180` | Plot height (vertical) |
| `showValues` | `boolean` | horizontal: `true`, vertical: `false` | Each bar's total at its tip |
| `formatValue` | `(v: number) => string` | `formatCompact` | 1,284 · 12.9K · 4.2M |

- Bars are at most 24px thick, from one baseline, with a 4px rounded end; stacked segments are separated by a 2px gap.
- The axis tops out at a clean number. Ticks are whole when every value is, and fractional ticks show their own precision (0.25, not 0.3).
- Column labels are thinned to fit the measured width, never cropped.
- Hovering or focusing a bar shows every series' value.
- A visually hidden table carries the same numbers.
- More series than the palette holds throws: fold the rest into "Other".

`formatCompact(n, decimals = 1)` is exported too: 1,284 · 12.9K · 4.2M, rounding before it picks a unit (999,999 → 1M).

---

## KpiTile

KPI summary tile — eyebrow label, large value, optional delta badge, optional sparkline.

```tsx
import { KpiTile } from 'achery-ui'

<KpiTile
  label="Total Income"
  value="$4,200"
  delta="+$340 vs last month"
  deltaTone="positive"
  sparkData={[3200, 3500, 3800, 4200]}
  href="/income"
/>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | — | Eyebrow text above value |
| `value` | `string` | — | Pre-formatted value string |
| `delta` | `string` | — | Delta label shown as a Badge |
| `deltaTone` | `'positive' \| 'negative' \| 'neutral'` | `'neutral'` | Badge and Sparkline colour |
| `sparkData` | `number[]` | — | Passed to Sparkline |
| `href` | `string` | — | Opens a page: the tile is a real link, through `renderLink` or the shell's |
| `onClick` | `() => void` | — | Makes the tile a `<button>`. Use `href` for anything that opens a page |
| `className` | `string` | — | |

---

## StatePill

Subscription state indicator wrapping `Badge`.

```tsx
import { StatePill } from 'achery-ui'
import type { SubscriptionState } from 'achery-ui'

<StatePill state="drift-up" />
<StatePill state="stable" />
```

| State | Badge tone | Label |
|-------|-----------|-------|
| `stable` | neutral | Stable |
| `drift-up` | stopped | Drift up |
| `drift-down` | saved | Drift down |
| `new-price` | drafting | New price |
| `renewing` | drafting | Renewing soon |

| Prop | Type | Default |
|---|---|---|
| `state` | `SubscriptionState` | — |
| `className` | `string` | — |

---

## TypeTag

Monospace transaction type tag with colour-coded border and background.

```tsx
import { TypeTag } from 'achery-ui'
import type { TransactionType } from 'achery-ui'

<TypeTag type="basic" />
<TypeTag type="exceptional" />
```

| Type | Text colour | Background |
|------|------------|-----------|
| `basic` | `fg3` | transparent |
| `internal` | `fg3` | transparent |
| `exceptional` | `danger` | danger at 8% |
| `fee` | `warn` | warn at 8% |

| Prop | Type | Default |
|---|---|---|
| `type` | `'basic' \| 'internal' \| 'exceptional' \| 'fee'` | — |
| `className` | `string` | — |

---

## DetailRail

Slide-in contextual detail panel. Appears from the right on desktop; slides up as a bottom sheet on mobile (≤640px). Useful for showing detail alongside a list or table without navigating away. Its header is the SidePanel header: a slab title and a close button labelled "Close <title>"; Escape closes it. For a panel that sits beside the content rather than over it, use `SidePanel`.

```tsx
import { DetailRail } from 'achery-ui'

<DetailRail
  open={!!selected}
  onClose={() => setSelected(null)}
  title="Transaction detail"
  footer={<Button variant="primary" size="sm">Save</Button>}
>
  <Field label="Amount"><Input value={selected?.amount} /></Field>
</DetailRail>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` | — | required |
| `onClose` | `() => void` | — | required |
| `title` | `string` | — | required |
| `eyebrow` | `string` | — | **Deprecated**, not shown: put the context in the title or body |
| `children` | `ReactNode` | — | Body content |
| `footer` | `ReactNode` | — | Sticky footer, typically action buttons |
| `width` | `number` | `360` | Desktop width in px |
| `className` | `string` | — | |

---

## SidePanel

The container for every detail rail and side panel, with one header: a slab title (16px, sentence case) and a close icon button labelled "Close <title>". There is no eyebrow-plus-× variant and no "Close" text button. Escape closes it, and closing gives focus back to what had it when the panel opened (usually the toolbar button). It's a layout element: place it beside the content in a flex row and render it while open. From 900px it sits beside the content, from 600px it is over it with the content still usable, and below that it fills the window. In an `AppShell`, pass it as `panel`.

```tsx
import { SidePanel } from 'achery-ui'

<div style={{ display: 'flex' }}>
  <main style={{ flex: 1 }}>…</main>
  {panel === 'history' && (
    <SidePanel title="History" onClose={() => setPanel(null)}>…</SidePanel>
  )}
</div>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | — | required; names the panel (`aria-labelledby`) and its close button |
| `onClose` | `() => void` | — | Close button and Escape; omit for a panel that can't close |
| `onPrevious`, `onNext` | `() => void` | — | Step through the list it was opened from. Leave one out at the end of the list |
| `footer` | `ReactNode` | — | A row of actions under a hairline |
| `width` | `number` | `320` | px, from 600px up. It grows with the browser's text size |
| `side` | `'left' \| 'right'` | `'right'` | Its border is on the inner edge |
| `flush` | `boolean` | `false` | Drop the body's 16px padding |

Also accepts `aside` attributes.

---

## Toolbar

The header strip of a document view, 48px tall: the breadcrumb on the left; on the right a panel switcher (a segmented control of toggle buttons), a rule, and the actions. It spans the document column only.

```tsx
import { Toolbar, MenuChevron } from 'achery-ui'

<Toolbar
  breadcrumb={[{ label: 'Atlas', href: '/v/atlas' }, { label: 'Hydrology', href: '/v/atlas/hydrology' }, { label: 'Rivers' }]}
  panels={[{ id: 'reference', label: 'Reference' }, { id: 'history', label: 'History' }, { id: 'properties', label: 'Properties' }]}
  openPanel={panel}
  onPanelChange={setPanel}       // a panel's id, or null when the open panel is pressed again
  actions={<Button size="sm">Share <MenuChevron /></Button>}
  renderLink={Link}              // your router's link, for breadcrumb steps with href
/>
```

- **Panel switcher:** pressing a panel opens it (`aria-pressed`, filled with `fg`); pressing the open panel closes it.
- **Overflow:** below 720px of toolbar width (`TOOLBAR_NARROW_WIDTH`) only the open panel stays in the switcher; the others move into a "More" menu, in priority order. At 1100px with a 240px sidebar and a 320px panel open the toolbar is about 540px, so it uses this form.
- **Breadcrumb:** the last step is the current page (`aria-current="page"`) and is kept. In the narrow form the earlier steps fold into one "…" menu button ("Earlier pages"); in the wide form they truncate first. It never sits under the controls.
- **Phones:** under 480px of toolbar width (`TOOLBAR_COMPACT_WIDTH`) the breadcrumb takes its own row and the controls the next.
- **Actions:** ordinary buttons (filled default). A button that opens a menu carries a trailing chevron: `<MenuChevron />`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `breadcrumb` | `{ label: string; href?: string; onClick?: () => void }[]` | `[]` | Outermost first |
| `panels` | `{ id: string; label: string; glyph?: GlyphName }[]` | `[]` | Priority order |
| `openPanel` | `string \| null` | `null` | |
| `onPanelChange` | `(id: string \| null) => void` | — | |
| `actions` | `ReactNode` | — | After the rule |
| `renderLink` | `ComponentType<{ href; className?; children }>` | `<a>` | |
| `className` | `string` | — | |

---

## Tree

A navigation tree of pages (the design system's Sidebar tree): an ARIA `tree` of `TreeRow`s. Rows are 32px with 13px text, indented 16px per level; chevrons and actions are 24 × 24px targets with 8px between them; all 44px on coarse pointers. Put it in a 240px sidebar column.

```tsx
import { Tree, TreeRow } from 'achery-ui'

<Tree aria-label="Pages">
  <TreeRow
    label="Rivers"
    depth={0}
    glyph="file"
    expanded={open}                 // undefined for a leaf: a spacer, no chevron
    onExpandedChange={setOpen}
    selected={page === 'rivers'}
    onSelect={() => go('rivers')}
    action={{ glyph: 'plus', label: 'Add page inside Rivers', onClick: addChild }}
    menu={[
      { id: 'rename', label: 'Rename', onSelect: rename },
      { id: 'move', label: 'Move', onSelect: move },
      { type: 'separator', id: 'sep' },
      { id: 'delete', label: 'Delete', danger: true, onSelect: remove },
    ]}
    rowProps={{ draggable: true, onDragStart, onDrop }}   // drag and drop, drop-indicator styles
  >
    <TreeRow label="Kell" depth={1} onSelect={…} />
  </TreeRow>
</Tree>
```

- **Actions:** at most one inline, constructive action (Add inside) plus a "More actions" menu holding Rename, Move and Delete. Delete is never an inline button. Actions show on hover, on focus within the row and on the selected row; always on coarse pointers.
- **Selected row:** `surface2` fill, weight 600, a 3px accent bar on the left, glyphs and icons in `fg`. Hover and focus: `bg2`.
- **Keyboard:** the selected row is the tree's one tab stop. Up/Down move between visible rows, Home/End jump, Right expands (or moves to the first child), Left collapses (or moves to the parent), Enter or Space opens.
- **Rename in place:** `label` is a node, so pass a field while renaming.

| `TreeRow` prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | — | required |
| `name` | `string` | `label` if a string | Spoken name; also names the chevron and actions |
| `depth` | `number` | — | required; 0 for the top level |
| `glyph` / `icon` | `GlyphName` / `ReactNode` | — | 16px leading mark |
| `expanded` | `boolean` | — | Leave undefined for a leaf |
| `onExpandedChange` | `(expanded: boolean) => void` | — | |
| `selected` | `boolean` | `false` | The open page |
| `onSelect` | `() => void` | — | Click or Enter |
| `action` | `{ glyph; label; onClick }` | — | One inline action |
| `menu` | `(MenuItemDef \| MenuSeparator)[]` | — | "More actions" |
| `rowProps` | `HTMLAttributes<HTMLDivElement>` | — | Spread on the visible row; `className` is added |
| `children` | `ReactNode` | — | Child rows, shown while expanded |

---

## ColourInput

Hex colour picker: a native `<input type="color">` swatch paired with a text field for direct hex entry. Normalises 3-digit shorthand (`#abc` → `#aabbcc`) on blur. Wrap in `Field` for a label.

```tsx
import { ColourInput, Field } from 'achery-ui'

<Field label="Category colour">
  <ColourInput value={colour} onChange={setColour} />
</Field>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` | `'#000000'` | Hex colour string |
| `onChange` | `(value: string) => void` | — | |
| `error` | `boolean` | the `Field`'s | Applies danger border |
| `placeholder` | `string` | `'000000'` | Text field placeholder |
| `disabled` | `boolean` | `false` | |
| `className` | `string` | — | |

---

## RadioList

One answer from a few, each on its own line. For answers that are too long or too many for a `SegmentedControl`, or that need a line of explanation. With more than about seven, use a `Select` or a `SingleCombobox`. Put it in a `Field` for its question, hint and error.

```tsx
<Field label="Who can see this list" error={error}>
  <RadioList value={audience} onChange={setAudience} options={[
    { value: 'link', label: 'Anyone with the link' },
    { value: 'named', label: 'People I choose', detail: 'They sign in to open it.' },
  ]} />
</Field>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` | `RadioOption[]` | — | required; `{ value, label, detail?, aside?, disabled? }`. `aside` is beside the answer and isn't part of what's pressed: a link to look at it, or its price |
| `value` | `string \| null` | — | required; `null` until something is chosen |
| `onChange` | `(value: string) => void` | — | required |
| `disabled` | `boolean` | `false` | |
| `aria-label` | `string` | — | The question, outside a `Field` |

They are the browser's own radio buttons, so the arrow keys move between them. The whole line can be pressed, and is 44px tall on coarse pointers.

---

## SegmentedControl

Inline button group where exactly one option is active. Use for mutually exclusive view modes, filter toggles, or quick status selection.

```tsx
import { SegmentedControl } from 'achery-ui'

<SegmentedControl
  options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
  value={period}
  onChange={setPeriod}
/>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` | `SegmentOption[]` | — | `{ value: string; label: ReactNode }[]` |
| `value` | `string` | — | required |
| `onChange` | `(value: string) => void` | — | required |
| `label` | `string` | — | Names a choice that always has an answer: a radio group to screen readers, moved through with the arrow keys |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 32px minimum (`lg` 40px); 44px on coarse pointers |
| `disabled` | `boolean` | `false` | |
| `className` | `string` | — | |

Labels are sentence case (the control type style). The selected segment fills with `fg` and takes `bg` text.

Also available as a native component via `achery-ui/native`.

---

## ConfirmDialog

A short question that has to be answered before something can happen: a delete that can't be undone or affects other people, or leaving unsaved changes. If it can be put back, do it and show a toast with Undo. Mount `ConfirmDialogProvider` once, then `await confirm({...})` anywhere below it: `true` on confirm, `false` on cancel, Escape or pressing outside. The same options as the native one.

```tsx
import { ConfirmDialogProvider, useConfirm } from 'achery-ui'

<ConfirmDialogProvider>
  <App />
</ConfirmDialogProvider>

const confirm = useConfirm()
const deleted = await confirm({
  title: 'Delete “Christmas”?',
  message: ['All 4 items go, and Mia and Theo can’t see it any more.', 'This can’t be undone.'],
  confirmLabel: 'Delete list',
  destructive: true,
  onConfirm: () => deleteList(id),
})
if (deleted) navigate('/lists')
```

| Option | Type | Default | Notes |
|---|---|---|---|
| `message` | `ReactNode` | — | Required. What goes, what stays, then "This can’t be undone." A list of strings is a paragraph each |
| `title` | `ReactNode` | — | The question, naming the thing |
| `confirmLabel` | `string` | `'Confirm'` | The verb and the thing |
| `cancelLabel` | `string` | `'Cancel'` | |
| `confirmVariant` | `'primary' \| 'accent' \| 'secondary' \| 'ghost'` | `'primary'` | Ignored when `destructive` |
| `destructive` | `boolean` | `false` | The confirm button is `danger`, with the `trash` glyph |
| `onConfirm` | `() => Promise<unknown>` | — | Does it with the dialog open and busy. If it rejects, the dialog stays, says so, and offers "Try again" |
| `failedMessage` | `string \| (error) => string` | "Couldn’t delete it. Nothing was deleted." when `destructive`, else "That didn’t work." | |
| `alternative` | `{ label, onPress, tone? }` | — | A third way out, such as "Discard changes". The three are stacked, and `confirm` resolves `false` |

Focus starts on Cancel. It's an `alertdialog`, and the message describes it, so a screen reader announces it with the title when it opens. `useConfirm()` throws outside a `ConfirmDialogProvider`.

---

## useLeaveGuard

Asks before someone leaves a form with unsaved changes: Save, Discard changes or Keep editing. With nothing changed they just leave. Closing or reloading the tab shows the browser's own warning. It asks; the router does the stopping. Needs a `ConfirmDialogProvider`.

```tsx
const guard = useLeaveGuard({ changed, message: 'You changed the name and the usual start.', onSave: save })

// TanStack Router. The guard has its own warning for closing the tab, so turn the router's off.
useBlocker({ shouldBlockFn: async () => !(await guard.mayLeave()), enableBeforeUnload: false })

// Anything else that would lose the changes, such as opening another item in the same page
if (await guard.mayLeave()) select(next)
```

| Option | Type | Notes |
|---|---|---|
| `changed` | `boolean \| (() => boolean)` | There is something to lose. A function is asked at the moment of leaving, for an answer kept in a ref or a store |
| `message` | `string` | What changed |
| `onSave` | `() => Promise<unknown>` | Resolve `false` when a field needs fixing, and they stay on the form. If it rejects, the dialog stays and says so |
| `onStay` | `() => void` | They chose to keep editing |

| Returns | Notes |
|---|---|
| `mayLeave()` | Resolves `true` when it's fine to go. Asks if it has to |
| `leave(go)` | Goes without asking, for saving or deleting and then navigating at once: `guard.leave(() => navigate({ to: '/jobs' }))` |

---

## GlyphPicker

A trigger button that opens a searchable popover of every glyph in `GlyphCategories`, grouped by category. Search uses `searchGlyphs`.

```tsx
import { GlyphPicker } from 'achery-ui'

<GlyphPicker value={glyph} onChange={setGlyph} />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `GlyphName` | — | `undefined` for none |
| `onChange` | `(name: GlyphName \| undefined) => void` | — | Picking the selected glyph again clears it |
| `placeholder` | `string` | `'Pick a glyph…'` | Also the trigger's accessible name when empty, after the label of its `Field` |
| `clearable` | `boolean` | `true` | Shows a clear button in the trigger when a value is set |
| `disabled` | `boolean` | — | |
| `className` | `string` | — | |

---

## ProgressBar

A determinate bar from 0 to 100, with `role="progressbar"` and its value exposed.

```tsx
import { ProgressBar } from 'achery-ui'

<ProgressBar value={62} tone="accent" />
<ProgressBar value={0} loading />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number` | — | Required. Clamped to 0–100 |
| `size` | `'sm' \| 'md'` | `'md'` | Track height |
| `tone` | `'neutral' \| 'accent'` | `'neutral'` | Fill colour |
| `loading` | `boolean` | `false` | Renders a `Skeleton` the height of the track instead |
| `aria-label` | `string` | — | What is progressing ("Upload"). A progress bar needs a name: give it this… |
| `aria-labelledby` | `string` | — | …or the id of visible text that names it |
| `className` | `string` | — | |

---

## Skeleton

Placeholder for content that's loading: one or more lines, or a block. Hidden from assistive technology (`aria-hidden`), so announce loading some other way.

```tsx
import { Skeleton } from 'achery-ui'

<Skeleton lines={3} width={['100%', '90%', '60%']} />
<Skeleton block height="120px" />
<Skeleton width="32px" style={{ height: '32px', borderRadius: '50%' }} />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `lines` | `number` | `1` | Stacked with a small gap |
| `width` | `string \| string[]` | `'100%'` | One width for every line, or one per line |
| `block` | `boolean` | `false` | A tall rectangle instead of lines |
| `height` | `string` | — | Block height; ignored without `block` |
| `style` | `CSSProperties` | — | Shape overrides |
| `className` | `string` | — | |

With reduced motion on, the blocks hold still.

---

## AppShell

The frame for every page of a web app: top bar, navigation, a place for a banner, the content column and the bar for unsaved changes. It owns the layout, the breakpoints and the drawer, so a page gives it content, picks a width and adds no page padding of its own. Below 900px the navigation is a drawer.

```tsx
import { AppShell } from 'achery-ui'

<AppShell
  app={{ name: 'Atlas', glyph: 'compass' }}
  nav={[{ label: 'World', items: [{ label: 'Locations', glyph: 'map', href: '/locations' }] }]}
  settings={{ label: 'Settings', glyph: 'gear', href: '/settings' }}
  current={pathname}
  account={{ name: user.name, email: user.email, onSignOut: signOut }}
  renderLink={RouterLink}
>
  <PageHeader title="Locations" />
  …
</AppShell>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `'sidebar' \| 'top' \| 'document'` | `'sidebar'` | `top` has the links in the top bar, for five destinations or fewer. `document` has the `tree` down the left, and content without padding |
| `app` | `{ name, glyph, href? }` | — | required; links to `href`, or the first page in `nav` |
| `nav` | `{ label?, items: NavItem[] }[]` | — | required; `NavItem` is `{ label, href, glyph?, count? }` |
| `settings` | `NavItem` | — | required; at the foot of the sidebar |
| `current` | `string` | — | required; the path that's open. Its link is marked, or the link of the page it sits inside |
| `account` | `{ name, email, onSignOut }` or `{ onSignIn }` | — | required; the initials at the right, or a "Sign in" button when signed out |
| `tree` | `ReactNode` | — | With `document`: the tree of pages, in place of `nav` |
| `switcher` | `ReactNode` | — | Chooses the project or family. In the drawer below 900px |
| `onSearch`, `searchLabel` | `() => void`, `string` | — | Opens search across the app. So does Ctrl K, or ⌘K on Apple devices |
| `onHelp` | `() => void` | — | |
| `banner` | `ReactNode` | — | One `StatusBanner`, under the top bar |
| `width` | `'text' \| 'page' \| 'wide' \| 'full'` | `'page'` | 720px, 960px, 1280px, or all of it |
| `flush` | `boolean` | `true` for `document`, else `false` | No padding, for a page that draws to the edges |
| `pinned` | `SaveBarProps` | — | The bar for unsaved changes, while there are any |
| `panel` | `ReactNode` | — | A `SidePanel`, while one is open |
| `hideable` | `boolean` | `false` | Lets people hide the sidebar. It's remembered in this browser |
| `renderLink` | `LinkComponent` | `<a>` | A router's link, which everything inside that opens a page uses too. It must pass on every prop it's given |

The window scrolls, and the bars stay put. "Skip to content" is the first thing Tab reaches.

With a router, the shell is in a layout and the page is inside it. The page sets `width`, `flush`, `pinned` and `panel` with `usePageFrame`, over the shell's own props, and they go when the page does:

```tsx
const ProjectSettings = () => {
  usePageFrame({ width: 'text', pinned: changed ? { onSave: save, onDiscard: reset } : undefined })
  return <PageHeader title="Settings" />
}
```

Call it on every render, so that Save saves the newest draft. Several can be open at once, such as a page and a form on it: each says only what it needs, and the innermost wins. Outside an `AppShell` it does nothing. The shell draws the `panel`, so it can't use a context that the page itself provides.

---

## PageHeader

The top of every page: its title, what it belongs to, and what can be done here.

```tsx
<PageHeader
  title="Harrowgate"
  back={{ label: 'Locations', href: '/locations' }}
  subtitle="Town in Eastmarch"
  action={{ label: 'Edit', href: '/locations/harrowgate/edit' }}
  more={[{ label: 'Delete…', glyph: 'trash', tone: 'danger', onPress: remove }]}
/>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | — | required; the page's only `h1`. It wraps, and is never cut off |
| `back` | `{ label, href }` | — | Only for a page inside another, by the parent's name |
| `subtitle` | `string` | — | One line |
| `badge` | `{ label, hue? }` | — | One |
| `action` | `{ label, glyph?, onPress }` or `{ label, glyph?, href }` | — | The main thing to do, in the accent. With `href` it's a link, for anything that opens a page |
| `secondary` | `{ label, onPress }[]` or `{ label, href }[]` | — | Up to two. Below 600px two actions are shown, and the rest move into `more` |
| `more` | `MenuItem[]` | — | Everything else, in a menu |
| `renderLink` | `LinkComponent` | the shell's | For `back`, the actions and `more` |

---

## FilterBar

One row above a list for finding things in it: search, then filters, then how the list is shown. Everything applies at once, and a line underneath says how many are showing. With about twenty things or fewer, leave it out.

```tsx
<FilterBar
  search={{ value: q, onChange: setQ, placeholder: 'Search locations' }}
  filters={[{ key: 'kind', label: 'Kind', options: kinds, value: kind, onChange: setKind }]}
  count={{ showing: 2, total: 5, noun: ['location', 'locations'] }}
/>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `count` | `{ showing, total, noun: [one, many] }` | — | required; read out as it changes |
| `search` | `{ value, onChange, placeholder }` | — | `onChange` comes 200ms after the last key |
| `filters` | `AnyFilter[]` | `[]` | See below. Any past the fourth are behind "More filters" |
| `sort` | `{ value?, options, onChange, phoneOnly? }` | — | "Sort: newest", last on the bar. It isn't a filter: it doesn't count as one and isn't cleared |
| `view` | `{ value, options, onChange }` | — | Rows or cards; each option has a `label` and a `glyph` |
| `selection` | `{ count, actions: MenuItem[], onClear }` | — | While rows are selected, takes the filters' place |
| `onClear` | `() => void` | — | Clears everything in one go, for filters kept in the address |

A filter is chosen from a set of answers, or typed:

| `type` | `value` | Notes |
|---|---|---|
| none | `string`, or `string[]` with `multiple` | `{ key, label, options, value?, multiple?, onChange }` |
| `'text'` | `string` | "Contains" |
| `'number'` | `{ from?: number, to?: number }` | `format` says how the button shows a number, such as `$50` |
| `'date'` | `{ from?: 'YYYY-MM-DD', to?: 'YYYY-MM-DD' }` | `format` too, if not the browser's way |

```tsx
filters={[
  { type: 'text', key: 'to', label: 'Paid to', value: to, onChange: setTo },
  { type: 'number', key: 'amount', label: 'Amount', value: amount, onChange: setAmount, format: (n) => `$${n}` },
  { type: 'date', key: 'on', label: 'Date', value: on, onChange: setOn },
]}
```

Both ends of a range are included, and either can be left out. `onChange` comes 200ms after the last key, or when the panel closes, and with `undefined` once it's empty. A range the wrong way round says so and is still sent: nothing matches it.

A `Table` sorts by its column headers, but they go when it turns into rows on a phone. Give the bar the same sorting with `phoneOnly`:

```tsx
<FilterBar sort={{ phoneOnly: true, value: sort, onChange: setSort, options: [{ value: 'name', label: 'Name' }, { value: 'words', label: 'Most words' }] }} … />
<Table sortKey={sort} sortDir={sort === 'words' ? 'desc' : 'asc'} onSortChange={…} … />
```

Keep the filters in the page's address, so that Back, reload and a shared link keep them. Below 600px the filters and the view are in a sheet behind one button.

---

## CardGrid

`ListCard`s in columns, for about twenty things or fewer that each have a picture, a status or a date. One column below 600px. With `photos` it holds `PhotoTile`s.

```tsx
<CardGrid>
  {lists.map((list) => <ListCard key={list.id} title={list.name} href={`/lists/${list.id}`} />)}
</CardGrid>

<CardGrid photos minWidth={140}>
  {photos.map((photo) => <PhotoTile key={photo.id} src={photo.src} name={photo.title} href={`/photos/${photo.id}`} />)}
</CardGrid>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `minWidth` | `number` | `210` | The narrowest a column gets, in px. Cards grow with the browser's text size, and photos don't |
| `photos` | `boolean` | `false` | 4px between tiles, and as many as fit on a phone too |

**`PhotoTile`:** `src`, `name` and `href` are required. `name` is what screen readers say. `onSelectedChange` adds a checkbox that shows on hover, with `selected`; pass `selecting` while any tile is selected, which keeps every checkbox showing.

---

## ListCard

A stamped card for one item. The title is a link that covers the card.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title`, `href` | `string` | — | required |
| `detail` | `string` | — | One line |
| `image` | `string` | — | A picture's address |
| `facts` | `(string \| { badge, hue? })[]` | — | Up to three, along the foot |
| `more` | `MenuItem[]` | — | The only other control on the card |
| `renderLink` | `LinkComponent` | the shell's | |

---

## ListRow

One row of a list or of settings: a title, a line under it, and one thing on the right.

```tsx
<ListRow title="Christmas" detail="24 December · 8 items" href="/lists/christmas" />
<ListRow title="Share usage and crash data" control={<Toggle aria-label="Share usage and crash data" … />} />
<ListRow title="Delete account…" tone="danger" onPress={askToDelete} />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | — | required |
| `detail` | `ReactNode` | — | Under the title |
| `leading` | `ReactNode` | — | A `Checkbox`, a 20px `Glyph` or a 48px picture |
| `value` | `ReactNode` | — | On the right |
| `control` | `ReactNode` | — | A setting's control, on the right |
| `stacked` | `boolean` | `false` | The control goes under the title on a phone, as wide as the page. `more` stays beside the title |
| `href` | `string` | — | Opens a page: the title is a link that covers the row, with a chevron |
| `onPress` | `() => void` | — | Does something. Use `href` for a page |
| `more` | `MenuItem[]` | — | In place of the chevron |
| `selected` | `boolean` | `false` | |
| `tone` | `'default' \| 'danger'` | `'default'` | `danger` is for settings only |
| `renderLink` | `LinkComponent` | the shell's | |

### RowList

For rows that come from a component of your own. Screen readers announce a list and how many there are, and there is a line between the rows however deep each one is. Put nothing else in it.

```tsx
<Section title="Items">
  <RowList>{items.map((item) => <ItemRow key={item.id} item={item} />)}</RowList>
</Section>
```

`ListRow`s put straight into a `Section` don't need it.

---

## ReorderList

A list whose rows can be put in a different order. Show it in place of the list's own `Section`s while someone is changing the order: the same rows with a handle on each, and Done in the header.

```tsx
ordering ? (
  <ReorderList title="Gifts" groups={[{ items: gifts }]} onMove={(_id, _to, ids) => saveOrder(ids)} onDone={() => setOrdering(false)} />
) : (
  <Section title="Gifts" action={{ label: 'Change order', onPress: () => setOrdering(true) }}>…</Section>
)
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | — | required; the heading when there are no groups, and the list's name to screen readers |
| `groups` | `{ title?, items: { id, title, detail? }[] }[]` | — | required; each is a section. Give a single group no title when the list has none |
| `acrossGroups` | `boolean` | `true` | Whether a row can move into another group, which changes its group |
| `onMove` | `(id, to: { group, index }, ids) => Promise \| void` | — | required; saves one move. `index` is its place once it has left where it was, and `ids` is that whole group in its new order |
| `onDone` | `() => void` | — | required |

Nobody has to drag: pressing a handle, or Enter on it, offers Move up, Move down, Move to top and Move to bottom. Each move is saved as it lands; if `onMove` rejects, the row goes back and a toast says so. Needs a `ToastProvider`. The phone version in `achery-ui/native` takes the same props, and is a whole screen.

Keep Move up and Move down in each row's own menu too, if they are there already.

---

## Section

A titled block of a page: a small-caps label with a hairline running to the edge. It divides a page into subjects, in place of a bordered card for each group. With nothing but `ListRow`s put straight into it, screen readers announce a list and how many there are.

```tsx
<Section title="People" caption="They can see the list." action={{ label: 'Invite', onPress: invite }}>…</Section>
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | — | required; in sentence case |
| `caption` | `string` | — | One sentence |
| `count` | `number` | — | After the hairline |
| `action` | `{ label, onPress }` or `{ label, href }` | — | One text action, after the hairline. With `href` it's a link, for anything that opens a page. Not with `count` |
| `renderLink` | `LinkComponent` | the shell's | For `action` |

---

## EmptyState

What a list shows when it has no rows. Nothing yet and nothing matching are different, and a failed load is neither: that is `ErrorState`.

```tsx
<EmptyState kind="firstRun" glyph="map" title="No locations yet" hint="Add one and it shows up here." action={{ label: 'New location', onPress: add }} />
<EmptyState kind="filtered" query={q} hint="Searched all 31 recipes." onClear={clear} />
```

`firstRun` takes `glyph`, `title`, `hint`, `action` and `onTour`. Give the `action` an `href` in place of `onPress` when it opens a page. `filtered` takes `query`, `hint` and `onClear`.

---

## ErrorState

What a page, list or section shows when its content couldn't be loaded. It retries by itself when the connection comes back.

```tsx
<ErrorState kind="failed" title="Couldn’t load your recipes" hint="The server isn’t answering. Nothing was changed." detail={error.message} onRetry={refetch} />
<ErrorState kind="gone" title="This recipe isn’t here any more" hint="It was deleted, or it’s no longer shared with you." back={{ label: 'Back to recipes', href: '/recipes' }} />
<ErrorState kind="section" title="Couldn’t load the comments." onRetry={refetch} />
```

`onRetry` returns a promise: its button waits for it, and stays where it is. `detail` is the technical message, behind a button.

---

## NotReady

What a page shows while it has nothing to show: its shape as it loads, why it couldn't be loaded, or that the thing it's about has gone. Return it in place of the page until the data is there. A `Table` has its own `loading` and `error`.

```tsx
if (!query.data) return <NotReady title="My lists" what="your lists" failed={query.isError} onRetry={query.refetch} />

<Section title="Comments">
  {comments ? <Comments … /> : <NotReady section what="the comments" failed={failed} onRetry={reload} />}
</Section>
```

| Prop | Type | Notes |
|---|---|---|
| `what` | `string` | required; what is loading, as in "Couldn’t load your lists" |
| `failed` | `boolean` | It couldn't be loaded. Until then it's taken to be loading |
| `onRetry` | `() => Promise` | required. Offline it isn't called until the connection is back |
| `detail` | `string` | The technical message, behind a button |
| `title` | `string` | The page's title, when it's known before its data |
| `reason` | `'offline' \| 'server'` | `server` when nothing answered or the answer was a 5xx. Left out, it says only that something went wrong. A browser that is offline says so by itself |
| `gone` | `{ title, hint, back }` | Once you know it was deleted or isn't shared, such as on a 404. `back` takes an `href` or `onPress` |
| `section` | `true` | For one `Section`. It takes only `what`, `failed`, `detail` and `onRetry` |
| `renderLink` | `LinkComponent` | For `back`; the shell's otherwise |

It knows nothing about how the app loads things, so each app maps its own queries onto these once. With React Query, a request that can't start offline has `fetchStatus: 'paused'` and no error, and counts as `failed`.

---

## StatusBanner

One line under the top bar about a condition that is still going on, such as being offline. It goes in `AppShell`'s `banner`, one at a time. For the result of something just done use a toast.

```tsx
<AppShell banner={syncFailed && (
  <StatusBanner level="caution" message="Couldn’t sync. 3 changes are saved in this browser."
    action={{ label: 'Retry', onPress: sync, busy: syncing }} />
)}>…</AppShell>
```

| Prop | Type | Notes |
|---|---|---|
| `level` | `'stop' \| 'caution' \| 'note'` | required; can't carry on until they act, something isn't working, or worth knowing |
| `message` | `string` | required; what is going on and what happened to their data. Two lines at most, and never a raw error |
| `action` | `{ label, onPress, busy? }` | Retry, Sign in or Update |
| `link` | `{ href, label? }` | A page that says more, for an administrator's notice. Opens in a new tab. `label` is "More" |
| `onDismiss` | `() => void` | Hides an administrator's notice for good. Not with an `action`, and a `stop` never closes |
| `details` | `{ title, body, facts?, technical? }` | What pressing the text opens. `technical` is the raw error, with a Copy button |

When several apply, show the first of: update required, signed out, offline, sync failed, sync paused, a feature that is off, a notice from the administrator. Wait 5 seconds before saying someone is offline. Each is read out once, not on every page; `stop` interrupts.

For an administrator's notice from `achery-control`, `info` is `note`, `warn` is `caution` and `critical` is `stop`. Remember which were closed by the notice's `id`:

```tsx
<StatusBanner level={LEVELS[banner.level]} message={banner.text}
  link={banner.url ? { href: banner.url } : undefined} onDismiss={() => dismiss(banner.id)} />
```

---

## WarnNote

A caution in running text, directly under the control it is about: a consequence of something the person chose, or is about to. One sentence, one per section. For something going wrong now, use `StatusBanner`.

```tsx
<ListRow title="Anyone with the link" control={<Toggle … />} />
<WarnNote>Anyone with the link can see this list and claim items.</WarnNote>
```

---

## DeleteAccount

The one page every app uses for deleting an account: what goes, what stays, a copy first, then typing DELETE. Opened from the last row of Settings, at an address of its own.

```tsx
<DeleteAccount
  back={{ label: 'Settings', href: '/settings' }}
  goes={['Your 6 lists and 34 items', 'Claims you made on other people’s lists']}
  stays={['Lists other people shared with you', 'Your Achery sign-in, which other Achery apps use. To remove it too, email privacy@achery.dev.']}
  onExport={downloadCsv} exportDetail="Lists and items, as a CSV file"
  onDelete={async () => { await deleteAccount(); await signOut() }} />
```

| Prop | Type | Notes |
|---|---|---|
| `goes`, `stays` | `ReactNode[]` | required; real counts. `stays` always includes their Achery sign-in |
| `onDelete` | `() => Promise<void>` | required; deletes it, then signs out |
| `onExport` or `exportHref` | `() => Promise<void>` or `string` | "Download a copy": makes it, or opens the page for it |
| `exportDetail` | `string` | What the copy is |
| `blocked` | `{ reason, action }` | Someone has to take over first. `action` replaces the delete button |
| `failedMessage` | `string \| (error) => string` | "Couldn’t delete your account. Nothing was deleted." |
| `back` | `{ label, href }` | Where it was opened from |
| `renderLink` | `LinkComponent` | The shell's, unless given |

It is the whole page, with its own `PageHeader`, and makes the `AppShell` around it `text` wide. Typing DELETE, in any capitals, replaces a second dialog. Without a connection it says so. Afterwards go to sign-in, with a toast: "Your account was deleted."

---

## SaveBar

The bar at the bottom of an edit page while it has unsaved changes. Pass its props as `AppShell`'s `pinned`, or from inside a page with `usePageFrame`. Ctrl S and ⌘S save too.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `onSave` | `() => Promise<void>` | — | required; the bar waits for it |
| `onDiscard` | `() => void` | — | required; puts back what was last saved |
| `changes` | `number` | `2` | How many fields changed. Above one, Discard asks first. With 0 it doesn't say "Unsaved changes", for a page that makes something new and shows the bar from the start |
| `label` | `string` | `'Save changes'` | |
| `busy` | `boolean` | — | Saving, when something else started it |
| `error` | `FormErrorProps` | — | Why it wasn't saved. With an `action` there are fields to fix; without one Save becomes "Try again" |

---

## FormError

One line that says why a form wasn't saved, directly above or beside its Save button. What is wrong with one field goes under that field.

```tsx
<FormError message="2 things need fixing." action={{ label: 'Show first', onPress: focusFirst }} />
```

---

## ThemeChoice

Light, System, Dark: the one control for the theme, as a row of settings in the `Section` titled "Appearance".

```tsx
const { mode, setTheme } = useTheme()
<ThemeChoice value={mode} onChange={setTheme} />
```

---

## AccentPicker

A row of settings that shows the accent and opens the eleven to choose from. Only for an app that lets people change it.

```tsx
const { accent, setAccent } = useTheme()
<AccentPicker value={accent} onChange={setAccent} />
```

---

## ConsentPrompt

Asks once whether the app may send usage and crash data, with two equal answers and no close button. Escape means "Don't share". Send nothing before they choose Share.

```tsx
{consent === null && (
  <ConsentPrompt
    appName="Linkage"
    covers="the pages you open, the main things you do, such as making a list, and details of any crash"
    neverSent="Your lists, names and prices are never sent. Reports carry your account ID, not your name."
    onChoose={saveConsent}
  />
)}
```

---

## SignInPage

The one page every app uses for signing in: the whole window, without an `AppShell`. The same props as the native `SignInScreen`.

```tsx
<SignInPage glyph="gift" name="Linkage" pitch="Wishlists for the people you buy for." onSignIn={signIn} />
```

| Prop | Type | Default | Notes |
|---|---|---|---|
| `glyph`, `name`, `pitch` | | — | required; the pitch is one sentence of about eight words |
| `onSignIn` | `() => Promise<'done' \| 'cancelled'>` | — | required; throws if it failed |
| `onCancel` | `() => void` | — | They pressed Cancel while waiting |
| `reason` | `string` | — | Why they are being asked, when they followed a link or were signed out |
| `withoutAccount` | `{ note, onPress }` | — | For an app that works without signing in. `note` says where things are kept |
| `failedMessage` | `string \| (error) => string` | "Couldn't sign in. Try again in a moment." | |

---

## React Native (`achery-ui/native`)

A subset of components available for React Native via `achery-ui/native`. Uses React Native's `StyleSheet` system and `SemanticTokens` directly — no vanilla-extract, no CSS.

Live examples of each, rendered through react-native-web: [workshop.achery.dev/native](https://workshop.achery.dev/native).

### Setup

```sh
# Required native peer deps
pnpm add react-native-svg
pnpm add -D react-native-svg-transformer
```

**`metro.config.js`** — add the transformer and force registry singletons:

```js
const { getDefaultConfig } = require('expo/metro-config')
const path = require('path')
const config = getDefaultConfig(__dirname)

// Singleton modules — must resolve from one location only.
// react-native's view config registry must be a singleton or native component
// registrations (e.g. RNSVGCircle) land in a different Map than the renderer uses.
const singletonDir = path.resolve(__dirname, 'node_modules')
const singletonModules = new Set([
  'react',
  'react-native',
  'react-native/Libraries/Renderer/shims/ReactNativeViewConfigRegistry',
  'react-native/Libraries/NativeComponent/NativeComponentRegistry',
])
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (singletonModules.has(moduleName)) {
    return context.resolveRequest(
      { ...context, originModulePath: path.join(singletonDir, 'react-native', 'index.js') },
      moduleName, platform,
    )
  }
  return context.resolveRequest(context, moduleName, platform)
}

// SVG transformer — required for Glyph component
config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer/expo'),
}
config.resolver = {
  ...config.resolver,
  assetExts: config.resolver.assetExts.filter(ext => ext !== 'svg'),
  sourceExts: [...config.resolver.sourceExts, 'svg'],
}
module.exports = config
```

**`.svgrrc`** (in your app root) — maps `currentColor` to the `color` prop:

```json
{ "replaceAttrValues": { "currentColor": "{props.color}" } }
```

### Accessibility

`BottomSheet`, `Modal`, `GlyphPicker`, `Toggle`, `Disclosure`, `Skeleton` and `ProgressBar` follow the system's Reduce Motion setting: they appear or change in place, and skeletons hold still.

Interactive components announce a role and state to VoiceOver / TalkBack (buttons, tabs with `selected`, disabled states, a header for `ScreenNav`'s title), and icon-only controls inside the library carry their own names (Toast "Dismiss", TagInput "Remove <tag>" / "Add <tag>").

An icon-only `Button` has no visible text to read, so name it:

```tsx
<Button variant="ghost" size="sm" onPress={skip} accessibilityLabel="Skip">
  <Glyph name="close" size={12} />
</Button>
```

Native `Button` accessibility props:

| Prop | Type | Default |
|---|---|---|
| `accessibilityLabel` | `string` | — (read from text children) |
| `accessibilityHint` | `string` | — |
| `accessibilityState` | `{ selected?, checked?, busy?, expanded? }` | — (`disabled` follows the `disabled` prop) |
| `testID` | `string` | — |

`busy` adds a spinner while the button's action runs: it keeps its colours, can't be pressed again, and is announced as busy.

Use `accessibilityState={{ selected }}` for one of a set of choices, such as colour swatches.

A `Glyph` with an `accessibilityLabel` is announced as an image with that name; without one it is decorative. Label a glyph only when it carries meaning on its own — inside a labelled `Button`, the button's label is enough.

These also make components findable in tests by role and name (`getByRole('button', { name: 'Skip' })`).

### Available components

| Component | Notes |
|---|---|
| `NativeThemeProvider` / `useTheme` | Theme + accent + dial + metal context. Three-way colour mode (`light`/`dark`/`system`) + opt-in persistence — see below. |
| `Text` | Display/heading/body/mono/eyebrow/caption variants. `body` is 16px; `size="md"` is 14px, for detail |
| `Button` | primary/secondary/outline/accent/ghost/danger variants; 14px sentence-case labels, 44px tall. Announced as a button (with disabled state); `accessibilityLabel` is required when the content is only a glyph — see below. |
| `Card` | flat/stamp/occasion variants, optional header; occasion takes `title` and `footer` |
| `Badge` | tone-based (neutral/saved/drafting/stopped/archived), solid/outline; `hue` takes an accent instead, for a label that isn't a status. Same colours as the web Badge (`badgeTones`): the label is `fg2`, the tone on the border and dot |
| `Field` / `Input` | Label (14px, sentence case), error and hint (14px, the error first) around a 16px text input. A `Field`'s `error` gives the control inside a 2px danger border. The control inside a `Field` (`Input`, `Textarea`, `TagInput`) is named after its label for VoiceOver, with the error and hint as its hint; an explicit `accessibilityLabel` wins. Custom controls read the same with `useFieldControl(ownProps)`. |
| `Glyph` | All 405 glyphs via react-native-svg-transformer. Requires setup above. |
| `GlyphPicker` | Modal sheet with search + 8-column grid |
| `Skeleton` | Placeholder (lines or block) with the same sweep of light as the web `Skeleton`. Needs `react-native-svg` |
| `ProgressBar` | 0–100 `value`, sm/md, neutral/accent tone. Announced as a progress bar with its value; name it with `accessibilityLabel`. `indeterminate` (instead of `value`) slides a segment along the track for work of unknown size, a slow pulse with Reduce Motion on, and is announced as busy |
| `Checkbox` | Controlled/uncontrolled, indeterminate, optional label |
| `Toggle` | Animated square switch, hollow when off (`value`/`onChange` — note: differs from web's `pressed`/`onPressedChange`) |
| `Tabs` | Horizontal scrollable tab bar with active underline. Announced as tabs with their selected state. |
| `ToastProvider` / `useToast` | Toasts over the screen, one at a time: a new one replaces the old. Mount at nav root. `action: { label, onPress }` is a link at the end of the line; `kind` is `done` or `failed` — see below. Announced to VoiceOver (`announce: false` to opt out). They sit above a `Screen`'s pinned action, and above a tab bar whose height goes to `useToastInset()`. |
| `UndoToast` | `useUndoToast()`: what was just removed, with Undo. For anything that is kept for a while — see below. |
| `HelpButton` | The `?` for a main screen's header (44pt, read as "Help") and the help sheet it opens: `onHelpWithScreen`, `onAllTopics`, `onTakeTour`, `onContactSupport` (a row per handler given), `labels`, extra `SheetRow` children. Row actions run once the sheet has closed (`HELP_SHEET_CLOSE_MS`), so they can open a `Tour` or a browser sheet. |
| `Tour` | First-run product tour: `cards` (`title`, `body`, `glyph?`, `art?`, `artLabel?`) on a non-dismissible `Modal`. Position and **Skip tour** on every card, **Back** from the second, **Get started** on the last; `onSkip(cardIndex)`, `onComplete`, `onStepChange`. Opening it starts at card 1. The app decides when it opens and stores that it was seen. |
| `Textarea` | Multi-line text input. `rows` prop controls min height. Wrap in `Field` for label. |
| `StatusDot` | Small filled dot for compact status indicators. Same `tone` palette as `Badge`. |
| `SegmentedControl` | Inline exclusive button group. `options` / `value` / `onChange`. Options are announced as tabs with their selected state; give a non-string `label` an `accessibilityLabel`. For a choice that is kept, such as a setting, its own `label` names it: it is then a radio group, 44px tall. |
| `ThemeChoice` | Light, System, Dark. `value` and `onChange` are `useTheme()`'s `mode` and `setTheme`. First in Settings, in the `Section` titled "Appearance". |
| `AccentPicker` | A row with the accent's square and name, and a sheet of the eleven `pickableAccents`. `value` and `onChange` are `useTheme()`'s `accent` and `setAccent`. Only for an app that lets people change it. |
| `ConsentPrompt` | Asks once whether usage and crash data may be sent: `appName`, `covers`, `neverSent`, `onChoose(share)`. Back means "Don't share" — see below. |
| `DeleteAccount` | The whole screen for deleting an account: `goes`, `stays`, `onDelete`, `onExport?`, `blocked?` — see below. |
| `SignInScreen` | The whole screen for signing in: `glyph`, `name`, `pitch`, `onSignIn`, `reason?`, `withoutAccount?` — see below. |
| `DetailSummary` | The top of a detail screen: `image?`, `title?`, `status?` (`{ label, hue? }`), up to three `facts`, `text?`. First in a pushed `Screen`. The picture opens full screen; text is cut after four lines with "Show more". |
| `Screen` | The frame for every phone screen: `variant="tab"` or `"pushed"`. Safe areas, status bar, header, banner slot, scrolling, keyboard and pinned action — see below. |
| `ScreenProvider` | What every `Screen` shares: Back, help, tab bar, online, copying text — see below. |
| `StatusBanner` | One line under the header about a condition still going on: `level` `stop`, `caution` or `note`, `message`, `action?`, `link?`, `onDismiss?` (not on a `stop`), `details?`. Goes in a `Screen`'s `banner` — see below. |
| `OfflineBanner` / `useOffline` | The offline `StatusBanner`, worded for the provider's `offline`, and why a change can't be started — see below. |
| `WarnNote` | A caution in running text under the control it's about, with a `warn` square. One sentence, one per section. |
| `FormError` | Why the form wasn't saved, directly above Save: `message`, `action?` ("Show first"). A `Screen` shows it with `pinned.error`. Interrupts screen readers. |
| `Section` | Small-caps label with a hairline, then a `count` or one text `action`, and an optional `caption`. Announced as a heading. |
| `ListRow` | The default row: 56px, borderless, on a hairline. `leading` checkbox, glyph or picture; `value`, `badge`; `trailing` says what pressing it does — see below. |
| `ListGroupHeader` | 36px band naming a group in one list, for a `SectionList`'s sticky headers. Announced with its count. |
| `ListCard` | Stamped card for an item with a picture, a status or three or more facts. `image`, `detail`, up to three `facts`, `more`. The whole card is pressed. |
| `ActionSheet` | The actions for one thing: `title`, `detail?`, `items`, `onClose`. Render it while it's open. `ListRow`, `ListCard` and `Screen` open their own from `more`. |
| `SwipeableRow` | Wraps a `ListRow` or `ListCard`: swiping left shows one or two of its `actions` — see below. |
| `ReorderList` | A whole screen for changing a list's order, by dragging or not — see below. |
| `QuickAdd` | One field at the top of a list, for adding things that only need a name — see below. |
| `DateStepper` | A date with a button on each side to move it a day, repeating while held. `value` (`Date`), `onChange`, `min?`, `max?`, `hint?`, `error?`. Pressing the date opens the phone's picker, with the provider's `dateTimePicker`. |
| `TimeStepper` | The same for a time: `value` is `'HH:mm'`, and `step` 5, 10, 15 (default) or 30 minutes. The first press goes to the nearest step. 12 or 24 hours follows the provider's `calendar`. |
| `WeekHours` | Seven number fields and the week's total. `value` (`{ mon, tue, … }`), `onChange`, `max?` a day (24), `error?`. Starts on the provider's `calendar` first day, or Monday. |
| `EmptyState` | A list with no rows: `kind="firstRun"` (`glyph`, `title`, `hint`, `action?`, `onTour?`) or `kind="filtered"` (`query?` or `title?`, `hint`, `onClear`). |
| `ErrorState` | Content that couldn't load: `kind="failed"`, `"gone"` or `"section"` — see below. |
| `ScreenSkeleton` | A screen's first load: `preset` `rows`, `cards` or `detail`, and `count`. Use it with `useScreenLoading` — see below. Needs `react-native-svg` |
| `ScreenNav` | The bar on its own; a new screen should use `Screen`. Navigation bar for modal push screens: back button (`backLabel` default `"Back"`) + centred title (truncates to one line) + optional action. Give a symbol action (`actionLabel="⋯"`) a spoken name with `actionAccessibilityLabel`. |
| `Disclosure` | Collapsible section (rung 3 — disclosure ladder). Labelled toggle, 44px hit area, height animation. |
| `Modal` | Centred dialog — native counterpart of web `Modal`. Title/description/body/footer, scrollable body, `dismissible={false}` for questions that must be answered. |
| `ConfirmDialogProvider` / `useConfirm` | Promise-based question, for what can't be undone. The web `useConfirm`'s options, and `onConfirm`, which keeps it open until that has worked — see below. Mount once inside `NativeThemeProvider`. |
| `BottomSheet` + `SheetRow` | Slide-up overlay (rung 5). 2px ink top-rule, `inkDeep` scrim at 60%, square corners. `SheetRow` = 56px touch row with an optional glyph, detail, value, tick and danger tint. |
| `AdaptivePanel` | Width-adaptive disclosure surface. A `BottomSheet` when narrow; a docked side column at ≥900pt, displacing content rather than covering it. Ships `useIsPanelDocked`. |
| `BottomTabBar` | Root navigation bar (promotion ladder). ≤4 primary tabs; overflow into a "More" `BottomSheet`. 2px accent top stripe on active tab. Hidden while the keyboard is up. |
| `Marginalia` | Decorative corner glyph (RN counterpart to web `Marginalia`). `corner`/`inset`/`opacity`/`accent`. Non-interactive. |
| `TagInput` | Chips-in-input tag field with autocomplete. Comma/space/return confirm (`separators` to change), and pasted text splits at each separator; Backspace removes last. `tone="inverse"` for an ink ground (a camera HUD). |
| `BarChart` | Native counterpart of web `BarChart` — same props, but `onPress` per bar instead of `href`/`onSelect`. Tapping a bar shows its values beneath the chart; with `onPress`, long-press does. |
| `Sparkline` | Native counterpart of web `Sparkline` — same props, plus `accessibilityLabel` (without one it's decorative). Requires `react-native-svg`. |

### `Screen` / `ScreenProvider` (native)

Every phone screen goes in a `Screen`, which needs `react-native-safe-area-context`. The screen supplies content and sets no page padding, inset or title of its own.

```tsx
import { Screen, ScreenProvider, Section, ListRow } from 'achery-ui/native'

// Root layout, inside NativeThemeProvider
<ScreenProvider
  onBack={() => router.back()}
  online={isConnected}
  offline="edits"
  appName="Hopper"
  dateTimePicker={DateTimePicker}      // from @react-native-community/datetimepicker
  calendar={getCalendars()[0]}         // from expo-localization
  onCopy={Clipboard.setStringAsync}
  help={{ onTopic: (topic) => openHelpPage(helpUrl(topic)), onAllTopics, onTakeTour, onContactSupport }}
>
  <Stack screenOptions={{ headerShown: false }} />
</ScreenProvider>

// Tabs layout: the tab bar clears the phone's bottom edge, so the screens inside mustn't
<ScreenProvider tabBar><Tabs … /></ScreenProvider>

<Screen variant="tab" title="Lists" subtitle="2 shared" action={{ label: 'New list', onPress }} helpTopic="lists" onRefresh={refetch}>…</Screen>
<Screen variant="pushed" title="Harbour Press" more={actions} pinned={{ label: 'Save changes', onPress: save, busy }}>…</Screen>
```

| Prop | Type | Notes |
|---|---|---|
| `variant` | `'tab' \| 'pushed'` | A tab root, or a screen opened from another |
| `title` | `string` | Names the screen, never its state. One line |
| `banner` | `ReactNode` | One `StatusBanner` under the header. It doesn't scroll. Without one, a tab root shows the `OfflineBanner` if the provider has `offline` |
| `top` | `ReactNode` | Stays put under the header while the content scrolls: a `QuickAdd` or a `SegmentedControl` |
| `pinned` | `{ label, onPress, busy?, disabled?, tone?, error? }` | One full-width button at the bottom. It rises with the keyboard. `tone`: `primary`, or `danger` for deleting, which adds the `trash` glyph. `error` is a `FormError` above it |
| `body` | `'scroll' \| 'list' \| 'fixed'` | Default `scroll`. With `list`, the one child is a `FlatList` or `SectionList`; `Screen` gives it padding, pull to refresh and keyboard behaviour as props |
| `onRefresh` | `() => Promise` | Pull to refresh. Leave it out on forms |
| `helpTopic` | `string` | Shows the `?`, opening this topic first. Needs the provider's `help` |
| `marginalia` | `GlyphName` | Bottom-right, and only when the content leaves room |
| `subtitle` | `string` | `tab`. State and context |
| `action` | `{ label, onPress }` | `tab`, in an app with a tab bar. Without one, use `pinned` |
| `onSettings` | `() => void` | `tab`, in an app without a tab bar: a gear |
| `onBack` | `() => void` | `pushed`. Defaults to the provider's |
| `more` | `ActionSheetItem[]` | `pushed`. A sheet behind `more`, which Help joins |

A `ScreenProvider` inside another adds to it. In development, a `Screen` warns when it has both `action` and `onSettings`, when it is pushed with no Back, and when it has a `helpTopic` but the app has no `help`.

`ActionSheetItem` is `{ label, shortLabel?, glyph, tone?: 'danger', disabled?: string, undoable?, onPress }`. Declare an item's actions once: `Screen`, `ListRow`, `ListCard`, `ActionSheet` and `SwipeableRow` all take the same list. `disabled` is the reason, shown under the label. Danger rows go last, below a line, and each action runs once the sheet has closed.

### `StatusBanner`, `OfflineBanner` and `useOffline` (native)

```tsx
<Screen variant="tab" title="Tasks" banner={updateNeeded ? (
  <StatusBanner level="stop" message="Update to keep syncing. Your changes are saved on this phone." action={{ label: 'Update', onPress: openStore }} />
) : syncFailed && !bannerDue && (
  <StatusBanner level="caution" message="Couldn’t sync. 3 changes are saved on this phone." action={{ label: 'Retry', onPress: sync, busy: syncing }}
    details={{ title: 'Couldn’t sync', body: 'The server isn’t answering.', facts: [{ label: 'Last synced', value: 'Today, 9:12 am' }], technical: error.message }} />
)}>…</Screen>
```

One at a time, the first that applies: update required, signed out, offline, sync failed, sync paused, a feature that is off, a notice. Pressing the text opens `details`, the only place a raw error shows. Each is read out once, not on every screen. An administrator's notice takes a `link`, which opens in the browser, and `onDismiss`, as [on the web](#statusbanner).

The `ScreenProvider`'s `offline` says what the app does today without a connection: `edits` (changes are saved and sync later), `reads` (look only) or `none`. Tab roots then show the `OfflineBanner` by themselves after 5 seconds without one; give it to a pushed screen where being offline changes what can be done there. In a `none` app, a `failed` `ErrorState` says "You're offline".

```tsx
const { startChange, canChange, offline, bannerDue } = useOffline()          // useOffline('reads') for a feature that does less
<Screen action={{ label: 'New list', onPress: () => startChange('Making a list', newList) }} … />
```

Without a connection that it needs, `startChange` starts nothing and says so: "You’re offline. Making a list needs a connection." Don't grey the button out.

### `SwipeableRow` and `ReorderList` (native)

```tsx
const actions: ActionSheetItem[] = [
  { label: 'Skip today', shortLabel: 'Skip', glyph: 'arrow-right', onPress: skip },
  { label: 'Reorder tasks', glyph: 'drag', onPress: reorder },
  { label: 'Delete', glyph: 'trash', tone: 'danger', undoable: true, onPress: trash },
]
<SwipeableRow actions={actions} swipe={['Skip today', 'Delete']}>
  <ListRow title="Order brass screws" leading={{ checkbox: done, onToggle }} trailing={{ more: actions }} />
</SwipeableRow>
```

Swiping is only a shortcut: pressing and holding the row opens the sheet with all of them, and each is a screen-reader action on the row. `swipe` names one or two by `label`; a danger one is always on the right edge. A long swipe does that one, if it's `undoable`. Inside a `Screen`, pressing elsewhere or scrolling closes an open row. A row that opens a screen has no `more`: wrap it, or give `ListRow` the same list as `actions`, and holding opens them early.

```tsx
<ReorderList title="Reorder tasks" groups={[{ title: 'Morning', items: morning }, { title: 'Afternoon', items: afternoon }]}
  onMove={(id, { group, index }) => moveTask(id, group, index)} onDone={() => router.back()} />
```

It is the whole screen, so don't put it in a `Screen`. Items are `{ id, title, detail? }`. Pressing a handle offers Move up, Move down, Move to top and Move to bottom. Each move is saved as it lands; if `onMove` rejects, the row goes back and a toast says so. Its third argument is the ids of that whole group in their new order. `acrossGroups={false}` keeps items in their group. Needs a `ToastProvider`.

Neither needs a gesture library.

### `QuickAdd` (native)

```tsx
<Screen variant="tab" title="Shopping list" body="list"
  top={<QuickAdd placeholder="Add to the list" onAdd={async (name) => ({ id: (await addItem(name)).id, to: 'Dairy' })} />}>
  <FlatList data={items} renderItem={({ item }) => <ListRow id={item.id} title={item.name} … />} />
</Screen>
```

`onAdd` resolves `{ id, to? }` (`to` is the group, which screen readers hear) or `{ existing: id }` when it's already there. The row whose `ListRow` has that `id` is scrolled to and lit for two seconds. If it rejects, the text stays with `failedMessage` under it. Scrolling to a row in a `FlatList` or `SectionList` needs the item's `id`, or a `keyExtractor` that gives it.

### Toasts and `useUndoToast` (native)

| Option | Notes |
|---|---|
| `title`, `description?` | One line says most things |
| `kind` | `done` goes by itself, with no ✕. `failed` stays 8 seconds and can be closed |
| `action` | `{ label, onPress }` is a link on the right, and the toast stays 6 seconds, or with a screen reader on until it's dismissed. A node goes under the text instead, in `fg` |
| `duration`, `dismissible`, `announce` | Override the above |

```tsx
const undoToast = useUndoToast()
await trash(item.id)
undoToast({ message: `“${item.name}” deleted`, onUndo: () => restore(item.id) })
```

If `onUndo` rejects, it says "Couldn’t put it back. It’s in the trash." (`failedMessage`). Never offer Undo for something that can't be put back: ask first, with `useConfirm`.

### `useLeaveGuard` (native)

Asks before someone leaves a form with unsaved changes: Save, Discard changes or Keep editing. It joins to Expo Router's `usePreventRemove`, which does the stopping. Needs a `ConfirmDialogProvider`.

```tsx
const guard = useLeaveGuard({ changed, message: 'You changed the name and the usual start.', onSave: save })
usePreventRemove(guard.blocked, guard.onBlocked)
// after Save on the form itself
guard.leave(() => router.back())
```

`onSave` resolves `false` when a field needs fixing, and the person stays on the form. If it rejects, the dialog stays and says so.

### `ListRow` (native)

```tsx
<Section title="Today" count={2}>
  <ListRow title="Water the ferns" leading={{ checkbox: done, onToggle }} done={done} trailing={{ more: actions }} />
  <ListRow title="Prices" value="AUD" trailing="chevron" onPress={openPrices} />
</Section>
```

| `trailing` | Pressing the row |
|---|---|
| `'chevron'` | Opens a screen |
| `'check'` | It is the one chosen from a set |
| `{ toggle, onToggle }` | Flips the switch |
| `{ more }` | Opens the item, or its actions when there is no `onPress` |
| left out | Acts now, or nothing without an `onPress` |

Also `actions` and `id` (see `SwipeableRow` and `QuickAdd`), `detail`, `value`, `swatch` (an accent, which `value` has to name), `badge` (`{ label, hue? }`), `done`, `disabled`, `tone="danger"`, `wrap` and `accessibilityLabel`. Screen readers hear one button (title, detail, value, badge), with the checkbox and `more` separate and named after the item.

`ListRow` and `ListGroupHeader` run edge to edge, so their parent needs 16px of side padding, which `Screen` has. Every row draws a hairline except the last in a block: `Section` sees to that for rows put straight into it. Pass `last` yourself in a `FlatList`, or to a row wrapped in your own component.

### `SignInScreen` (native)

```tsx
<SignInScreen glyph="gift" name="Linkage" pitch="Wishlists for the people you buy for."
  reason={signedOut ? 'You’ve been signed out. Sign in to carry on.' : undefined}
  onSignIn={signIn} onCancel={WebBrowser.dismissAuthSession}
  failedMessage={(e) => isForbidden(e) ? 'This account can’t use Linkage.' : 'Couldn’t sign in. The server isn’t answering.'} />
```

It is the whole screen, so don't put it in a `Screen`. `onSignIn` opens the sign-in page and resolves `'done'` or `'cancelled'`, or throws. Closing the page isn't an error, so nothing is said. After `'done'` the button stays busy until the app shows something else. With the `ScreenProvider`'s `online` false, it says so and doesn't call `onSignIn`.

| Prop | Notes |
|---|---|
| `reason` | Why they are being asked, when they came from a link or were signed out. Not the first time |
| `withoutAccount` | `{ note, onPress }`, for an app that works without one. `note` says where their things are kept |
| `onCancel` | They pressed Cancel while waiting |
| `failedMessage` | Text, or a function of the error. Never the raw error |

The glyph (72px), a 14px gap and the name (26px) are centred on the screen and never move. Make the launch image the same.

### `ConsentPrompt` (native)

```tsx
{signedIn && consent === null && (
  <ConsentPrompt appName="Linkage" onChoose={saveConsent}
    covers="the pages you open, the main things you do, such as making a list, and details of any crash"
    neverSent="Your lists, names and prices are never sent. Reports carry your account ID, not your name." />
)}
```

Send nothing before they choose Share. The text has to match what the app sends, so check it whenever tracking changes. Don't call it anonymous while reports carry an account ID. `onChoose` runs once the dialog has closed.

### `DeleteAccount` (native)

```tsx
<DeleteAccount
  goes={['Your 6 lists and 34 items', 'Claims you made on other people’s lists']}
  stays={['Lists other people shared with you', 'Your Achery sign-in, which other Achery apps use. To remove it too, email privacy@achery.dev.']}
  onExport={shareCsv} exportDetail="Lists and items, as a CSV file"
  onDelete={async () => { await deleteAccount(); await signOut() }} />
```

It is the whole screen, so don't put it in a `Screen`. Needs a `ToastProvider`, for when there's no connection. Typing DELETE, in any capitals, replaces a second dialog. If `onDelete` rejects, `failedMessage` goes above the button, which becomes "Try again". Afterwards go to sign-in, with a toast: "Your account was deleted."

When someone else has to take over first, pass `blocked` (`{ reason, action }`): the screen says why, and `action` replaces the delete button.

### `ErrorState`, `ScreenSkeleton` and `useScreenLoading` (native)

```tsx
const { loading, timedOut } = useScreenLoading(lists.isPending)   // the first load, with nothing saved to show

if (lists.isError || timedOut)
  return <ErrorState kind="failed" title="Couldn’t load your lists" hint="The server isn’t answering. Nothing was changed." onRetry={lists.refetch} />
if (loading) return <ScreenSkeleton preset="cards" />
```

| `kind` | Props | Shows |
|---|---|---|
| `failed` | `title`, `hint`, `onRetry`, `detail?` | The `plug` glyph and Retry |
| `gone` | `title`, `hint`, `back` (`{ label, onPress }`) | The `compass` glyph and a way back. No Retry |
| `section` | `title`, `onRetry`, `detail?` | One line and a Retry link, in a `Section` |

`onRetry` returns a promise. The button is busy until it settles, and if the error is still on screen then, it says "Tried again just now." `detail` is the technical text: a "Details" link opens it in a sheet, with a Copy button when the provider has `onCopy`.

The skeleton waits 300ms, so a fast load shows nothing in between. `useScreenLoading` keeps one that has appeared for at least 300ms, and sets `timedOut` after 30 seconds. Don't show either over content that is already on screen.

### `NativeThemeProvider` / `useTheme` (native)

Mirrors the web `AcheryProvider` contract: a three-way colour-mode *preference*
(`light` / `dark` / `system`), an accent colour, the dial and the
metal. `'system'` follows the OS appearance live.

```tsx
import { NativeThemeProvider, useTheme } from 'achery-ui/native'
import AsyncStorage from '@react-native-async-storage/async-storage'

<NativeThemeProvider defaultMode="system" defaultAccent="moss" storage={AsyncStorage}>
  <App />
</NativeThemeProvider>

// anywhere below
const { mode, setTheme, theme, dark, accent, setAccent } = useTheme()
setTheme('system')        // preference — may be 'system'
theme                     // resolved — always 'light' | 'dark'
```

**Persistence is opt-in.** React Native has no built-in synchronous key-value
store and achery-ui will not depend on one — pass any adapter with
`getItem`/`setItem` (`expo-secure-store`, AsyncStorage, MMKV…). Omit `storage`
and the provider is in-memory only, as before. Keys match the web provider's
(`achery-theme-mode`, `achery-accent`, `achery-dial`).

Because native storage is async, stored values load *after* first paint: the
provider renders with the `default*` props, then swaps once loaded. A preference
the user changes before hydration completes is never clobbered. Read `hydrated`
to hold a splash screen and avoid a light→dark flash.

| Prop | Type | Default |
|---|---|---|
| `defaultMode` | `'light' \| 'dark' \| 'system'` | `'system'` |
| `defaultDark` | `boolean` | `false` — **deprecated**, use `defaultMode` |
| `defaultAccent` | `AccentColor` | `'terracotta'` |
| `defaultDial` | `AccentDial` | `'chrome'` |
| `metal` | `'gold' \| 'silver' \| 'copper'` | the accent's pairing (`accentMetal`); `tokens.metal` is its colour |
| `defaultSurfaceOrigin` | `SurfaceOrigin` | `'native-only'` |
| `storage` | `ThemeStorage` | — (no persistence) |
| `fonts` | `NativeFonts` | — (platform font) |

**Brand fonts (opt-in).** Native text uses the platform font unless the app loads the fonts and maps them. React Native picks weights by family name, so map each weight you load:

```tsx
import { useFonts, RobotoSlab_700Bold, RobotoSlab_900Black } from '@expo-google-fonts/roboto-slab'
// …SpaceGrotesk_400Regular, _500Medium, _600SemiBold, _700Bold; JetBrainsMono_400Regular

<NativeThemeProvider
  fonts={{
    display: { bold: 'RobotoSlab_700Bold', black: 'RobotoSlab_900Black' },
    body: { regular: 'SpaceGrotesk_400Regular', medium: 'SpaceGrotesk_500Medium',
            semibold: 'SpaceGrotesk_600SemiBold', bold: 'SpaceGrotesk_700Bold' },
    mono: { regular: 'JetBrainsMono_400Regular' },
  }}
>
```

A role and weight left out falls back to the platform font at that weight, and in development logs a warning naming it the first time text uses it. Every native component sets its text through `useTheme().font(role, weight)`, which custom components can use too.

**`useTheme()` returns:**

| Key | Type | Notes |
|---|---|---|
| `tokens` | `SemanticTokens` | Resolved colour tokens for the active mode + accent |
| `mode` | `ThemeMode` | The *preference* — may be `'system'` |
| `theme` | `'light' \| 'dark'` | The *resolved* mode actually rendered |
| `setTheme` | `(mode: ThemeMode) => void` | Persisted when `storage` is given |
| `dark` | `boolean` | `theme === 'dark'` |
| `toggle` | `() => void` | Flips to explicit light/dark (resolves `'system'` first) |
| `accent` / `setAccent` | `AccentColor` | Persisted |
| `dial` / `setDial` | `AccentDial` | Persisted |
| `metal` | `Metal` | The `metal` prop, or the accent's pairing |
| `surfaceOrigin` | `SurfaceOrigin` | Set once on the provider |
| `hydrated` | `boolean` | False until storage has been read; always true without `storage` |
| `font` | `(role, weight?) => FontStyle` | `{ fontFamily }` from `fonts`, or `{ fontWeight }` for the platform font |

The dial is stored and exposed here, but native components don't change with it yet.

`dark` and `toggle` are unchanged from earlier versions — existing code keeps
working.

### `Glyph` (native)

```tsx
import { Glyph } from 'achery-ui/native'

<Glyph name="flask" size={24} />
<Glyph name="moon" color="#ff0000" size={20} />
```

| Prop | Type | Default |
|---|---|---|
| `name` | `GlyphName` | required |
| `size` | `number` | `24` |
| `color` | `string` | theme `fg` token |
| `accessibilityLabel` | `string` | — (decorative) |
| `style` | `ViewStyle` | — |

With `accessibilityLabel`, the glyph is wrapped in a `View` that carries the label (and `style`), announced as an image. Without it, the SVG renders on its own as before.

The `hex-arrow-lockup` glyph (formerly `wordmark`) is not available on native (uses unsupported SVG features).

### `Disclosure` (native)

Rung 3 of the disclosure ladder — secondary content folds behind a labelled toggle.

```tsx
import { Disclosure } from 'achery-ui/native'

<Disclosure label="Scratchpad">
  <Textarea placeholder="Half-baked thoughts…" />
</Disclosure>
```

| Prop | Type | Default |
|---|---|---|
| `label` | `string` | required |
| `children` | `ReactNode` | required |
| `defaultOpen` | `boolean` | `false` |
| `open` | `boolean` | — (uncontrolled) |
| `onOpenChange` | `(open: boolean) => void` | — |
| `contentPaddingHorizontal` | `number` | `16` |
| `style` | `ViewStyle` | — |

### `Modal` (native)

Centred dialog for questions and short forms. Square corners, 1.5px ink border, hard stamp shadow, `inkDeep` scrim at 60%; fades and rises 8px in ≤220ms. The body scrolls when content outgrows the screen.

```tsx
import { Modal, Button } from 'achery-ui/native'

<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Rename list"
  footer={
    <>
      <Button variant="outline" size="sm" onPress={() => setOpen(false)}>Cancel</Button>
      <Button variant="accent" size="sm" onPress={save}>Save</Button>
    </>
  }
>
  <Field label="Name"><Input value={name} onChangeText={setName} /></Field>
</Modal>

// A question that must be answered: no scrim/back/✕ dismissal
<Modal open={!answered} dismissible={false} title="Share usage data?" footer={…}>
  Usage and crash reports help find bugs.
</Modal>
```

| Prop | Type | Default |
|---|---|---|
| `open` | `boolean` | required |
| `onClose` | `() => void` | — (called on scrim tap, ✕, Android back) |
| `title` | `ReactNode` | — (strings render in the display face) |
| `description` | `ReactNode` | — |
| `children` | `ReactNode` | — (strings render as body text) |
| `footer` | `ReactNode` | — (right-aligned row with a top rule) |
| `dismissible` | `boolean` | `true` — `false` disables scrim, back button and ✕ |
| `onBack` | `() => void` | — what Android's Back does when `dismissible` is false, for a question with an answer meaning "no" |
| `showClose` | `boolean` | `true` (ignored when not dismissible) |
| `size` | `'sm' \| 'md' \| 'lg'` | `'sm'` (400 / 560 / 760, capped to the screen) |
| `style` | `ViewStyle` | — |

Differs from web `Modal`: controlled only (`open` + `onClose` rather than `onOpenChange` / `trigger`), matching native `BottomSheet`.

### `ConfirmDialogProvider` / `useConfirm` (native)

The web `ConfirmDialog`'s options and hook, and more. `confirm()` resolves `true` on confirm, `false` on cancel, scrim tap or back. Use it when something can't be undone, affects other people, or takes several things at once; otherwise do it and use `useUndoToast`.

```tsx
import { ConfirmDialogProvider, useConfirm } from 'achery-ui/native'

// Once, inside NativeThemeProvider
<ConfirmDialogProvider><App /></ConfirmDialogProvider>

const confirm = useConfirm()
const deleted = await confirm({
  title: 'Delete “Christmas”?',
  message: ['All 4 items go, and Mia and Theo can’t see it any more.', 'This can’t be undone.'],
  confirmLabel: 'Delete list',
  destructive: true,
  onConfirm: () => deleteList(id),
})
```

| Option | Type | Default |
|---|---|---|
| `title` | `ReactNode` | — |
| `message` | `ReactNode \| string[]` | required. Strings in a list are a paragraph each |
| `confirmLabel` | `string` | `'Confirm'` |
| `confirmVariant` | `'primary' \| 'accent' \| 'secondary' \| 'ghost'` | `'primary'` (ignored when `destructive`) |
| `cancelLabel` | `string` | `'Cancel'` |
| `destructive` | `boolean` | `false` — the `danger` variant with the `trash` glyph |
| `onConfirm` | `() => Promise` | — The dialog stays, busy, until it settles. If it rejects, it says so and offers "Try again" |
| `failedMessage` | `string \| (error) => string` | "Couldn’t delete it. Nothing was deleted." when `destructive` |
| `alternative` | `{ label, onPress, tone? }` | — A third way out. `confirm` resolves `false` |

Cancel is on the left. Three buttons, or labels too long for half the width, stack with the safest first.

### `BottomSheet` + `SheetRow` (native)

Rung 5 — action clusters and short edits slide up from the bottom.

```tsx
import { BottomSheet, SheetRow } from 'achery-ui/native'

<BottomSheet open={open} onClose={() => setOpen(false)} title="Row actions">
  <SheetRow label="Edit" glyph="edit" onPress={handleEdit} />
  <SheetRow label="Delete" glyph="trash" onPress={handleDelete} danger />
</BottomSheet>

// One choice from a set
<BottomSheet open={sorting} onClose={() => setSorting(false)} title="Sort by">
  <SheetRow label="Name" detail="A to Z" checked={sort === 'name'} onPress={() => setSort('name')} />
  <SheetRow label="Date added" detail="Newest first" checked={sort === 'date'} onPress={() => setSort('date')} />
</BottomSheet>
```

**`BottomSheet` props:**

| Prop | Type | Default |
|---|---|---|
| `open` | `boolean` | required |
| `onClose` | `() => void` | required |
| `title` | `string` | — |
| `showClose` | `boolean` | `false` |
| `children` | `ReactNode` | required |
| `maxContentHeight` | `number` | — (grows with content) |
| `avoidKeyboard` | `boolean` | `true` — lifts the sheet above the keyboard when a field inside is focused (and shortens the scroll body to stay on-screen). Set `false` to manage avoidance yourself. |
| `style` | `ViewStyle` | — |

**`SheetRow` props:**

| Prop | Type | Default |
|---|---|---|
| `label` | `string` | required |
| `onPress` | `() => void` | required |
| `glyph` | `GlyphName` | — (on every row of a sheet, or on none) |
| `detail` | `string` | — (a second line, cut to one line) |
| `value` | `string` | — (the current value, at the end of the row) |
| `checked` | `boolean` | — (`true` shows a tick; set either way, the row is read as a radio button) |
| `danger` | `boolean` | `false` |
| `accessory` | `ReactNode` | — (after `value` and the tick) |
| `disabled` | `boolean` | `false` |

### `AdaptivePanel` (native)

A disclosure surface that changes container with window width. Below the breakpoint it *is* a `BottomSheet`. At or above it, the panel docks as a bordered side column in normal layout flow — so it **displaces** sibling content instead of covering it, and the user can keep working with it open. Use for reference/properties/outline surfaces that are welcome to stay open on a tablet or a resized desktop window.

Because the docked form participates in layout, render it **inside a row-direction container**, next to the content it sits beside — not at the end of a screen the way a sheet can be. In sheet mode it renders into a `Modal`, so tree position is irrelevant.

```tsx
import { AdaptivePanel, useIsPanelDocked } from 'achery-ui/native'

const docked = useIsPanelDocked()

<View style={{ flex: 1, flexDirection: 'row' }}>
  <View style={{ flex: 1 }}>{editor}</View>
  <AdaptivePanel open={panel === 'reference'} onClose={close} title="Reference">
    {references}
  </AdaptivePanel>
</View>
```

**Props:**

| Prop | Type | Default |
|---|---|---|
| `open` | `boolean` | required |
| `onClose` | `() => void` | required |
| `title` | `string` | — |
| `showClose` | `boolean` | `false` — docked mode always shows a close button regardless, since there is no scrim to tap |
| `children` | `ReactNode` | required |
| `width` | `number` | `340` — docked width in pt; ignored in sheet mode |
| `side` | `'left' \| 'right'` | `'right'` |
| `breakpoint` | `number` | `ADAPTIVE_PANEL_BREAKPOINT` (900) |
| `maxContentHeight` | `number` | — sheet mode only |
| `avoidKeyboard` | `boolean` | `true` — sheet mode only |
| `style` | `ViewStyle` | — |

**`useIsPanelDocked(breakpoint?)`** — returns whether the panel docks at the current width. Needed to pick the matching *trigger* affordance, which lives outside the panel: an overflow menu of rows when narrow, a row of toggle buttons when docked.

**`ADAPTIVE_PANEL_BREAKPOINT`** — `900`. Puts iPad landscape in the docked layout while leaving iPad portrait (834pt on an 11") as sheets, where there isn't room for content plus a panel.

### `BottomTabBar` (native)

Promotion-ladder replacement for the desk sidebar. ≤4 primary tabs visible; extras go into a "More" sheet.

```tsx
import { BottomTabBar } from 'achery-ui/native'
import type { BottomTabItem } from 'achery-ui/native'

const tabs: BottomTabItem[] = [
  { value: 'today',    label: 'Today',    glyph: 'calendar' },
  { value: 'projects', label: 'Projects', glyph: 'folder' },
  { value: 'metrics',  label: 'Metrics',  glyph: 'chart-bar' },
  { value: 'inbox',    label: 'Inbox',    glyph: 'inbox' },
  { value: 'settings', label: 'Settings', glyph: 'settings' }, // overflows to More
]

<BottomTabBar
  items={tabs}
  value={activeTab}
  onValueChange={setActiveTab}
  safeAreaBottom={34}  // useSafeAreaInsets().bottom
/>
```

| Prop | Type | Default |
|---|---|---|
| `items` | `BottomTabItem[]` | required |
| `value` | `string` | required |
| `onValueChange` | `(value: string) => void` | required |
| `safeAreaBottom` | `number` | `0` |
| `style` | `ViewStyle` | — |

**`BottomTabItem`:**

| Field | Type | Notes |
|---|---|---|
| `value` | `string` | Unique key |
| `label` | `string` | Shown beneath icon |
| `glyph` | `GlyphName` | From the Achery icon set |
| `hidden` | `boolean` | Exclude from bar entirely |

### `Marginalia` (native)

Decorative corner glyph — the RN counterpart to the web `Marginalia`. Non-interactive (hidden from accessibility).

```tsx
import { Marginalia } from 'achery-ui/native'

// Anchored bottom-right of a full-screen view
<Marginalia glyph="fern" size={100} opacity={0.12} />
```

| Prop | Type | Default |
|---|---|---|
| `glyph` | `GlyphName` | `'fern'` |
| `size` | `number` | `120` |
| `opacity` | `number` | `0.4` |
| `accent` | `boolean` | `false` (uses muted fg) |
| `corner` | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left' \| 'none'` | `'bottom-right'` |
| `inset` | `number` | `16` |

Anchors absolutely — the parent should be `position: 'relative'` (a full-screen `View` usually is). `corner="none"` renders inline.

### `TagInput` (native)

Chips-in-input tag field. Type to add; a separator (comma or space by default) confirms a chip; return also confirms; Backspace on an empty input removes the last chip. Autocompletes from `suggestions`.

```tsx
import { TagInput, Field } from 'achery-ui/native'

<Field label="Tags">
  <TagInput value={tags} onChange={setTags} suggestions={known} placeholder="Add tags…" />
</Field>

// Over an ink ground, e.g. a camera HUD
<TagInput value={tags} onChange={setTags} tone="inverse" />

// Names and phrases ("Kara Vass", "the Captain"): only comma or return confirms, case is kept,
// and the keyboard offers capitals
<TagInput value={aliases} onChange={setAliases} separators={[',']} normalize={(raw) => raw.trim()} autoCapitalize="words" />
```

| Prop | Type | Default |
|---|---|---|
| `value` | `string[]` | required |
| `onChange` | `(tags: string[]) => void` | required |
| `suggestions` | `string[]` | `[]` |
| `placeholder` | `string` | — |
| `tone` | `'default' \| 'inverse'` | `'default'`; `inverse` is paper text, 70% paper placeholder and 60% paper edges, for an ink ground |
| `normalize` | `(raw: string) => string` | lowercase + trim + collapse whitespace |
| `separators` | `string[]` | `[',', ' ']` (characters that confirm a chip; return always does) |
| `autoCapitalize` | `'none' \| 'sentences' \| 'words' \| 'characters'` | `'none'` (passed to the keyboard; pair with a case-keeping `normalize`) |
| `disabled` | `boolean` | `false` |
| `accessibilityLabel` | `string` | the `placeholder` (names the text field) |

### `BarChart` (native)

The same layout as the web `BarChart`, with Views — no SVG needed.

```tsx
import { BarChart } from 'achery-ui/native'

<BarChart
  label="Entities by status"
  orientation="horizontal"
  scale="ordinal"
  series={['Stub', 'Draft', 'Complete']}
  data={[{ label: 'NPCs', values: [12, 9, 4], onPress: () => router.push('/npcs') }]}
/>
```

- Props are as on the web, except `onPress?: () => void` per datum and `style?: ViewStyle`.
- Each bar announces its label, total and every series' value.
- Legend, axis and labels are hidden from screen readers, since the bars already say it all.

### `Sparkline` (native)

```tsx
import { Sparkline } from 'achery-ui/native'

<Sparkline data={[3, 5, 4, 8]} tone="positive" accessibilityLabel="Up from 3 to 8" />
```

---

## Hooks

### `useMediaQuery(query: string): boolean`

Reactive wrapper around `window.matchMedia`. Returns `false` during SSR. Updates on viewport resize.

```tsx
const isWide = useMediaQuery('(min-width: 1024px)')
```

### `useIsDesktop(breakpoint?: number): boolean`

Returns true when the viewport is at least `breakpoint` px wide (default: **768** — matches `Sidebar`'s mobile overlay breakpoint). With larger text set in the browser it takes a wider window.

Designed for the AppBar + Sidebar responsive shell pattern:

```tsx
const isDesktop = useIsDesktop()
const [mobileOpen, setMobileOpen] = useState(false)

<AppBar onMenuClick={isDesktop ? undefined : () => setMobileOpen(o => !o)} />
<Sidebar
  {...(isDesktop ? {} : { mobileOpen, onMobileOpenChange: setMobileOpen })}
/>
```

On desktop: `Sidebar` renders permanently in-flow. On mobile: hamburger button appears in `AppBar`, `Sidebar` slides in as a fixed overlay with a backdrop.

---

## Known gaps (as of v0.25.0)

Components not yet in achery-ui that commonly appear in apps:

- **Radio** — no radio group primitives
- **Breadcrumb** — no wayfinding
- **Spinner** — no indeterminate loading indicator on web (web ProgressBar is determinate, or a Skeleton with `loading`; native ProgressBar has `indeterminate`)
- **NumberInput / Stepper** — no numeric input with increment/decrement
