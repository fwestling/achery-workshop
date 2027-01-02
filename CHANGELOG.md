# Changelog

All notable changes to `achery-ui` are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

---

## [0.49.0] - 2027-01-02

Three parts that several web apps had each made for themselves.

### Added
- ReorderList (web): a list's rows with a handle on each, to drag or to press for Move up, Move down, Move to top and Move to bottom. It takes the same props as the phone version
- RadioList: one answer from a few, each on its own line, with a line of explanation or a link beside it. Its question, hint and error come from a `Field`
- NotReady: a page or a section that is still loading, couldn't be loaded, or is about something that has gone
- ReorderList (web and native): `onMove` is also given the ids of the whole group in their new order, for an API that saves them all at once. It needn't return a promise
- Menu: `open` and `onOpenChange`, for a trigger that decides for itself when to open it

### Fixed
- Skeleton: `style` and `className` were ignored with more than one line. They go on each line
- ReorderList (native): the list no longer changes under a row that is being dragged

---

## [0.48.0] - 2027-01-02

What Linkage found, the second web app to move to the shared parts. All web.

### Added
- Menu, PageHeader, ErrorState and EmptyState: an action can have an `href` in place of `onPress`. It's then a real link, for anything that opens a page
- RowList: a block of rows from an app's own components, announced as a list and with a line between them

### Changed
- MenuAction is a type and no longer an interface, and its `onPress` can be missing when there is an `href`
- SaveBar: with `changes` at 0 it doesn't say "Unsaved changes", for a page that makes something new

### Fixed
- Field: the label, hint and error now belong to a `DatePicker`, `Combobox`, `SingleCombobox`, `ColourInput`, `GlyphPicker`, `SegmentedControl` or `SearchInput` inside it. Before, the label pointed at nothing. Those with a danger border follow the field's `error`
- ListRow: on a phone, `more` stays beside the title when the control is `stacked`, and so does `value`

---

## [0.47.0] - 2027-01-02

Text on the web follows the size a person sets in their browser. Before, only page zoom worked. Nothing moves at the default size.

### Changed
- Web font sizes are in `rem`, except initials in a fixed square such as `Avatar`. Dialogs, menus, tooltips, toasts, side panels, cards and `AppShell`'s widths grow with the text
- Breakpoints, and `useIsDesktop`, are in `em`: with large text a window gets the layout of a narrower one, as it does when zoomed
- AcheryProvider: the base text size is no longer on `<html>`, only on the provider's element and on `<body>`. An app's own `rem` is now worked out from the browser's 16px; with a mouse it was 14px, so those sizes grow by a seventh
- On a phone with very large text, button labels wrap, and rows such as `FilterBar` and `SaveBar` stack

### Fixed
- KpiTile: a `delta` too long for a narrow tile wraps
- ColourInput: it no longer runs out of a narrow field

---

## [0.46.0] - 2027-01-02

The rest of what Tailstock's web app asked for, checked against what the other apps do by hand. All web.

### Added
- useLeaveGuard: asks before someone leaves unsaved changes, with Save, Discard changes and Keep editing, and warns when the tab is closed. It works with any router
- DeleteAccount: the page for deleting an account, with what goes, what stays, a copy first and typing DELETE
- useUndoToast: a toast that offers to put back what was just removed
- usePageFrame: a page inside a router's layout sets its `AppShell`'s `width`, `flush`, `pinned` and `panel`
- AppShell: `flush` takes the padding off any variant, for a page that draws to the edges
- FilterBar: `sort`, last on the bar and in the sheet on a phone. `phoneOnly` is for a `Table`, whose headers go there
- KpiTile: `href`, for a tile that opens a page
- Section: an `action` can have an `href`
- Toast: `action` takes `{ label, onPress }`, a link that closes the toast. `kind: 'failed'` stays 8 seconds
- WarnNote: a caution under the control it's about

### Changed
- Toast: it waits while it's pointed at or has the focus

---

## [0.45.0] - 2027-01-02

What Tailstock found, the first web app to move to the shared parts: two things to add, and faults. All web, except `StatusBanner`.

### Added
- StatusBanner (web and native): `link`, a page that says more, for an administrator's notice. It can sit beside Close
- FilterBar: filters that are typed, with `type`: `text` for words, and `number` or `date` for a range with either end left out

### Changed
- StatusBanner (web and native): `onDismiss` works on a `caution` too. Before, it was ignored on anything but a `note`. A `stop` still can't be closed
- StatusBanner (native): a message longer than two lines is shown whole, as on the web. It was cut off
- FilterBar: on a phone, its sheet stays above the keyboard

### Fixed
- BarChart: no longer makes the page scroll sideways on a phone. Its table for screen readers was wider than it looked
- Select: the arrow follows the theme. It was black, and nearly invisible in dark mode
- KpiTile: tiles in a row are the same height when only some of them can be pressed
- AppShell: on a Mac only ⌘K opens search, and elsewhere only Ctrl K. Ctrl K deletes to the end of the line in a Mac's text fields
- Toast: two toasts shown in the same millisecond no longer share an ID, which closed both at once
- Section, Table, StatusBanner: screen readers announce `ListRow`s as a list, with how many there are. In a `Section` that is when they are put straight into it, with nothing else

---

## [0.44.0] - 2027-01-02

Dialogs and status banners on the web, as the design system has them. All web.

### Added
- StatusBanner: one line under the top bar about a condition still going on, such as being offline, for `AppShell`'s `banner`. The same props as the native one
- Modal: `submitLabel` draws a form's Cancel and action, `dirty` asks before closing, and `error` says in the footer why it wasn't saved
- Modal: `onSubmit` can return a promise. The dialog waits for it, and says so if it rejects
- Modal: `showClose={false}` when Cancel is the way out
- ConfirmDialog: `onConfirm` keeps the dialog open until it has worked, and offers "Try again" when it fails, with `failedMessage`. Also `alternative`, a third button, and a list of strings as `message`, a paragraph each

### Changed
- Modal: below 600px it's a sheet from the bottom, with 44px buttons. An `alertdialog` stays in the middle
- Modal: the title and footer stay put while the body scrolls. `scrollable` does nothing now, and is deprecated
- Modal: `sm` is 440px wide, from 400px, and `md` is 600px, from 560px. The title is 20px, from 26px, and the close button has no border
- Modal: focus starts in the first field, not on the close button
- Modal: pressing outside one with `onSubmit` does nothing, so a slip can't lose work
- Modal, ConfirmDialog: the page behind is dimmed by 60% and not blurred
- ConfirmDialog: the confirm button is `primary`, from `accent`, and a `destructive` one has the `trash` glyph. Buttons are 36px tall, from 28px. There is no close button, and focus starts on Cancel
- ConsentPrompt: an `alertdialog`, read out with its text

### Fixed
- Modal: closing one whose field has `autoFocus` gives focus back to what opened it
- Modal: a dialog on top of another dims the one under it

---

## [0.43.0] - 2027-01-02

Whole pages on the web, from the design system's web patterns 1 to 7. All web.

### Added
- AppShell: the frame for every page, with the top bar, navigation, a banner, a side panel and the bar for unsaved changes. Below 900px the navigation is a drawer
- PageHeader, Section: a page's title and actions, and its titled blocks
- FilterBar: search, filters, the view and a count above a list, and what can be done with selected rows
- CardGrid, PhotoTile, ListCard, ListRow: a list as cards, as photos or as rows
- SaveBar, FormError: the bar for unsaved changes, with Ctrl S, and why a form wasn't saved
- EmptyState, ErrorState: nothing yet, nothing matches, couldn't load and gone
- ThemeChoice, AccentPicker, ConsentPrompt, SignInPage: the web versions of the native ones, with the same props
- Table: `rowHref` makes the first cell a link, `rowActions` adds a menu, `onSelectedKeysChange` adds checkboxes, and `error` takes an `ErrorState`. `data` can be `undefined` while loading
- Table: columns take `align: 'end'` and `priority`. With priorities, rows become `ListRow`s below 600px
- Menu: groups, shortcuts, a reason for a disabled item, `title` and `header`. The older items still work
- SidePanel: `onPrevious` and `onNext` step through the list it was opened from
- Modal: `dismissible={false}` for a question that needs an answer
- SegmentedControl: `label` names a choice that always has an answer, as a radio group
- Badge: `variant="plain"` for a status in a table, and `hue` for an accent's dot
- Sidebar: `settings`, `mobileTitle`, `mobileHeader`, `children` and `aria-label`
- AppBar: `brandHref`, `renderLink`, `leading`, `trailing`, `onSearchOpen` and `menuOpen`

### Changed
- Menu: below 600px it opens as a sheet. Above that it is 224px wide with square corners, and the hairlines go in by themselves
- SidePanel: beside the content from 900px, over it from 600px and the whole window below that, from a single switch at 720px
- Table: sortable headers are buttons, so the keyboard reaches them. A table with a default sort no longer goes unsorted
- Sidebar: as an overlay, it keeps Tab inside it and closes when a link is chosen
- Button: stays filled while the menu it opens is open

### Fixed
- Button: an `aria-busy` passed to it is kept

---

## [0.42.0] - 2027-01-01

Whole screens on phones, from the design system's mobile patterns 5, 9, 10 and 11. All native.

### Added
- ThemeChoice: Light, System, Dark, the one control for the theme
- AccentPicker: a settings row that shows the accent and opens a sheet of the eleven to choose from
- ConsentPrompt: asks once whether usage and crash data may be sent, with two equal answers
- DeleteAccount: the whole screen for deleting an account, with what goes, what stays, a copy first and typing DELETE
- SignInScreen: the whole screen for signing in, with its waiting, failed, offline and signed-out states
- DetailSummary: the top of a detail screen, with a picture, title, status, up to three facts and text
- SegmentedControl: `label` names a choice that is kept. Screen readers then hear radio buttons, and it is 44px tall
- Modal: `onBack`, what Android's Back does when `dismissible` is false
- ListRow: `swatch`, a square of an accent before `value`, and `ref`

### Changed
- Screen: a `pinned` button with `tone: 'danger'` has the `trash` glyph, as every delete button does
- BottomSheet, native: the close button is 20px in a 44px target, from 16px in 40px

---

## [0.41.0] - 2027-01-01

Changing things on phone screens, from the design system's mobile patterns 4 to 8. All native.

### Added
- StatusBanner, WarnNote, FormError: a condition still going on, a caution under a control, and why a form wasn't saved
- ScreenProvider: `offline` says what the app does without a connection (`edits`, `reads` or `none`). Tab roots then show the `OfflineBanner` after 5 seconds, `useOffline().startChange` says why a change can't be started, and a failed load in a `none` app says "You're offline"
- ScreenProvider: `appName`, `dateTimePicker` and `calendar`, for the offline wording, the steppers and WeekHours
- ConfirmDialog: `onConfirm` keeps the dialog open until it has worked, and offers "Try again" when it fails, with `failedMessage`. Also `alternative`, a third button, and a list of strings as `message`, a paragraph each
- `useLeaveGuard`: asks before leaving a form with unsaved changes, for Expo Router's `usePreventRemove`
- `useUndoToast`: what was just removed, with Undo
- Toast: `action` takes `{ label, onPress }`, a link at the end of the line, and `kind` is `done` or `failed`
- ActionSheet: now public, with a `detail` line
- SwipeableRow: one or two of a row's actions, by swiping left
- ReorderList: a screen for changing a list's order, by dragging or from a sheet
- QuickAdd: a field at the top of a list, for things that only need a name
- DateStepper, TimeStepper, WeekHours: a date or time with a button on each side, and seven fields with a total
- Screen: `top`, which stays put while the content scrolls, and `pinned.error`
- ListRow: `actions` opens a sheet by pressing and holding, and `id` lights the row a `QuickAdd` just added
- Button: `glyph`, before a text label
- BottomSheet: `titleStyle="heading"` and `detail`. Swiping the title down closes any sheet with one
- Input, Textarea: `ref` is in their types

### Changed
- Toast: one at a time, so a new one replaces the old. Toasts sit above a `Screen`'s pinned action
- ConfirmDialog: the confirm button is `primary` by default, from `accent`, and a destructive one has the `trash` glyph. The buttons are equal widths, and stack when a label is too long. Screen readers start on Cancel, and hear the question
- ListRow, ListCard: pressing and holding one with `more` opens its actions, and each is a screen-reader action on the row
- Action sheets: a larger title, and no close button. A press outside, a swipe down or Back closes one, and screen readers go back to the row

---

## [0.40.0] - 2027-01-01

The frame and lists for phone screens, from the design system's mobile patterns 1 to 3. All native.

### Added
- Screen: the frame for every phone screen, `tab` or `pushed`. It owns the safe areas, status bar, header, banner slot, scrolling, pull to refresh, keyboard and pinned action
- ScreenProvider: what an app's screens share: what Back does, what the `?` opens, whether there is a tab bar below, whether the phone is online, and how to copy text
- Section, ListRow, ListGroupHeader, ListCard: titled blocks, the 56px row, the sticky group band and the stamped card
- EmptyState, ErrorState: nothing yet or nothing matches; couldn't load, gone, or one section failed. `ErrorState` retries by itself when the connection comes back
- ScreenSkeleton and `useScreenLoading`: the first load, without a flicker on a fast one, and giving up after 30 seconds
- Button: `busy`, a spinner beside the label while its action runs
- Badge: `hue`, an accent for the edge and dot of a label that isn't a status
- ScreenNav: `topInset` draws the bar as the mobile patterns do (52px, a chevron and "Back"), and `trailing` takes an icon button. `Screen` uses both

### Changed
- BottomTabBar: hidden while the keyboard is up, so a pinned action can sit on the keyboard
- SheetRow: a disabled row greys its label and glyph instead of fading whole, so a `detail` that says why stays readable

---

## [0.39.0] - 2027-01-01

### Added
- Table: `dense`, 13px text in 32px rows

### Changed
- Field, web and native: labels are sentence case, shown as written, at 13px (14px on touch and native). They were 12px capitals
- Field, web and native: an error sits above the hint instead of replacing it, at 13px (14px on touch and native), and both are read out with the control
- Field, web and native: `error` gives the `Input`, `Textarea`, `Select` or `TagInput` inside a 2px danger border, without passing `error` to it too. Error borders on DatePicker, Combobox and ColourInput are 2px as well
- Input, Textarea, Select, SearchInput, DatePicker, Combobox, ColourInput, TagInput: 16px text on touch, which also stops iOS zooming in on focus
- Native Text, Input, Textarea, TagInput: body and typed text is 16px, from 14px. `size="md"` is still 14px
- Field on touch and native: hints are 14px in `fg2`, in the body font
- Native SheetRow: 56px tall with a 16px label, from 44px and 14px
- Toggle, web and native: square, and hollow when off. The web track is 36 × 18px, from 40 × 22px
- Native Skeleton: the web's sweep of light instead of a pulse
- Native Toast: `surface` with a `border` edge and 14px text, 16px from the sides and above a tab bar. An `action` coloured for the old ink fill (`bg` text) needs `fg` text now
- Toast: no stamp shadow
- Table: cells are 14px, from 13px
- Menu: the item under the pointer fills with `fg` and takes `bg` text, and items are 34px tall. A `danger` item is in the danger colour at rest
- ConfirmDialog, web and native: Cancel is an `outline` button, from `ghost`

---

## [0.38.0] - 2027-01-01

### Breaking
- Tokens: `palette` no longer has `leather`, `leatherDeep`, `leatherMid`, `leatherLight`, `wood`, `woodLight`, `woodDeep` or `copperPatina`, retired with the material system. No Achery app uses them

### Added
- Modal: `onSubmit` makes the dialog a form, so Enter submits (Ctrl Enter or ⌘ Enter in a text area). Give Cancel `type="button"`
- Native SheetRow: `glyph`, `detail`, `value` and `checked`
- Tokens: `pickableAccents`, the eleven accents to offer in a picker. `accentColorNames` stays the full list, for checking stored choices
- Tokens: `dangerFill` and `onDanger`, a danger button's fill and text (also `--achery-color-dangerFill` and `--achery-color-onDanger`)
- Fonts: `style.css` includes Roboto Slab, Space Grotesk and JetBrains Mono (Latin and extended Latin), so web apps can drop their own font links
- Native fonts: in development, a warning names each weight missing from `fonts` the first time text uses it
- Motion: reduced motion is respected. Web transitions and entrances happen at once and Skeleton holds still; native BottomSheet, Modal, GlyphPicker, Toggle, Disclosure and Skeleton follow the system setting, as ProgressBar did

### Changed
- Release: merging a version bump to `main` publishes it. `release.yml` now runs on `main`, publishes any untagged version to npm, then tags the merge commit and creates the GitHub Release; pushing a `v*` tag no longer does anything
- Release: `scripts/release.mjs` and `pnpm release:prepare | release:check | release:status`; a `Release check` CI job fails a bumped version that has no changelog section
- Release: the release jobs have plain names; a skipped job showed its unevaluated `${{ … }}` name
- Release: `scripts/release.mjs` reads a version from a JS/TS config (Expo's `app.config.ts`), and a target's `matchFiles` must carry the same version
- Docs: `docs/releasing.md` describes how the Expo apps release: a version is a release, and a native fingerprint with no store build gets one

### Fixed
- Button: `danger` is the same deep red in both themes, with a `border` edge; it turned coral in dark mode, web and native
- Modal: titles use the full width beside the close button; they wrapped after a word or two
- SegmentedControl: no empty band after the last segment when its container stretches it
- Theme: scrollbars, date pickers and selects follow dark mode (`color-scheme` is set with the theme)
- AcheryProvider: the saved theme and accent survive a reload in development; StrictMode's second effect run put the defaults back
- AcheryProvider: changing one `default*` prop no longer resets the other two
- AppBar: the accent picker offers `pickableAccents`; it showed the same green twice, and a metal
- Native Modal, BottomSheet: the screen behind dims to `inkDeep` at 60% in both themes; it was cream in dark mode
- Table: pagination buttons are `type="button"`, so they don't submit a form around the table
- Docs: `styleguide.md` has the 12px / 0.06em eyebrow; `COMPONENTS.md` no longer lists a floating button as a gap
- Changelog: 0.37.0's entries were still under `[Unreleased]`, so the v0.37.0 GitHub Release had empty notes

---

## [0.37.0] - 2026-12-29

### Added
- Glyphs: eight grocery glyphs for Hopper: `cheese`, `drumstick`, `carrot`, `herb`, `flatbread` and `tin-can` in Food & drink, `dishwasher` and `toilet-roll` in Home & utilities, each with search aliases

---

## [0.36.0] - 2026-12-23

### Added
- Native Tour: a first-run product tour as a card sequence on `Modal`: position, Skip on every card, Back from the second, Get started on the last; always opens at card 1. Moved up from Detent for Aperture, the second app to need it
- Native HelpButton: the header `?` and its help sheet (help with this screen, all topics, take the tour, contact support), running each row's action once the sheet has closed so it can open a modal
- Native Toast: `useToastInset()` and `bottomOffset`, so toasts can sit above a tab bar; `dismissible: false` for one-line confirmations

### Fixed
- Native Toast: toasts are announced to VoiceOver when they appear (`announce: false` to opt out)
- Native Toast: the ✕ is a 44pt target (it was 12pt with an 8pt slop)

---

## [0.35.1] - 2026-12-21

Republishes 0.35.0 with everything it was meant to hold. The 0.35.0 tag was first pushed on the feature commit, before `main` was merged in, so the npm 0.35.0 has `showSuggestionsWhenEmpty` but not 0.34.1's legibility fixes. No code changes beyond that.

### Fixed
- Release: 0.35.1 carries both 0.34.1's legibility fixes and 0.35.0's TagInput `showSuggestionsWhenEmpty`
- Changelog: the 0.34.1 entry had a stray 0.35.0 heading spliced into it

---

## [0.35.0] - 2026-12-21
### Added
- TagInput (native and web): `showSuggestionsWhenEmpty` offers the first suggestions (up to six, skipping tags already added) before anything is typed, so a tag from a short list is one tap; typing still narrows them. Native shows them under the field; web, as its dropdown while the field is focused. Both keep the order of `suggestions`, so callers rank them

---

## [0.34.1] - 2026-12-18

### Fixed
- Text (native): `muted` is `fg3` (was `fgMute`, which is for decoration only and doesn't reach 4.5:1). Every app's muted captions get legible
- Tabs (native): inactive labels are `fg3` (were `fgMute`)
- ScreenNav (native): the action is ink (was 12px accent text, which doesn't hold 4.5:1 in every accent); disabled stays `fgMute`
- TagInput (web): chip text is ink over the accent tint, with an accent border (it was 13px accent text)
- Table (web): the current page number is ink at weight 600 on surface2 over a 3px accent bar (it was accent text)
- Combobox (web): a selected option is ink at weight 600 beside its accent tick (its text was accent)
- Input, AppBar search, Sidebar search, ColourInput, Combobox, GlyphPicker (web): placeholders, empty states, GlyphPicker's category headings and its clear button are `fg3` (were `fgMute`); native inputs already were

---

## [0.34.0] - 2026-12-15

The material system's removal (December 2026 legibility pass, part four). Every app has moved to the occasion card and `metal`: Detent's `defaultMaterial` was the last use.

### Removed (breaking)
- MaterialCard (web) and MaterialCard / MaterialEyebrow (native), with `MaterialCardProps`, `NativeMaterialCardProps`, `MaterialSignature` and `MaterialIntensity`: use `<Card variant="occasion" title={…} footer={…}>`
- `defaultMaterial` (AcheryProvider, NativeThemeProvider) and `material` / `setMaterial` from `useTheme()`: drop them; `metal` follows the accent, or pass `metal`. The providers no longer write `data-material` or read the `achery-material` storage key
- The material theme vars (`vars.color.material`, `materialFg`, `materialBtnFg`, `materialMetal`, `materialMetalDeep`; `--achery-color-material*`) and the `.material` CSS (`theme/material.css.ts`)
- Native tokens `materialLeather`, `materialLeatherFg`, `materialWood`, `materialWoodFg`, `materialCopper`, `materialCopperFg` and `copperPatina`. The metal steps (`gold`, `goldDeep`, `goldLight`, `silverLight`, `silverDeep`) stay
- TagInput (native): `onLeather`; use `tone="inverse"`

### Changed
- `palette` keeps the raw `leather*`, `wood*` and `copperPatina` swatches only while the design system's tokens.json lists them; nothing in the library uses them
- Storybook: the Material toolbar picker is now Metal (the accent's metal, or gold, silver or copper)

---

## [0.33.2] - 2026-12-14

### Fixed
- Toolbar: the breadcrumb keeps the current page. In the narrow form (under 720px) the earlier steps fold into one "…" menu button that lists them; in the wide form they truncate first. Before, every step shrank alike, and at 1100px with a panel open the current page was cut to a few letters
- Toolbar: under 480px of toolbar width (a phone) the breadcrumb takes its own row above the controls, so no control runs off the edge (`TOOLBAR_COMPACT_WIDTH`)

---

## [0.33.1] - 2026-12-14

### Fixed
- Toolbar: panel buttons and breadcrumb links are 44px tall on coarse pointers, as the design system's Toolbar asks; breadcrumb links are at least 24px tall everywhere

---

## [0.33.0] - 2026-12-14

The material migration (December 2026 legibility pass, part three). No app reads a material token through a component any more; the deprecated exports warn so the last uses can be found.

### Added
- TagInput (native): `tone="inverse"` for an ink ground such as a camera HUD: paper text, 70% paper placeholder, 60% paper edges

### Changed
- TagInput (native): the default placeholder is `fg3` (was `fgMute`, which is for decoration only)

### Deprecated
- MaterialCard (web and native), `defaultMaterial`, `setMaterial`: warn once in development builds. COMPONENTS.md has the migration
- TagInput (native): `onLeather`; use `tone="inverse"`

---

## [0.32.0] - 2026-12-14

The design system's document-view components (December 2026 legibility pass, part two).

### Added
- SidePanel: the container for every detail rail and side panel. One header (a 16px slab title and a close icon button labelled "Close <title>"); Escape closes it and focus goes back to what opened it; a full-width sheet under 720px
- Toolbar: the document view's header strip. Breadcrumb (keeps its last step, truncates the earlier ones), a panel switcher (pressing the open panel closes it), a rule and actions; below 720px of toolbar width the panels other than the open one move into "More". `MenuChevron` for buttons that open a menu
- Tree, TreeRow: a navigation tree of pages. 32px rows, 24px chevrons and actions with 8px between (44px on coarse pointers), one inline action plus a "More actions" menu, actions on hover, focus and selection, the selected row filled with a 3px accent bar, ARIA tree keyboard navigation, and `rowProps` for drag and drop
- EntityPill: `variant="mention"`, an inline mention in prose: `fg` label at 500, a 2px accent underline over a 10% tint; `missing` for a target that doesn't exist yet (dashed, `fg2`)

### Changed
- DetailRail: the SidePanel header (slab title, "Close <title>" button, Escape closes) on a `surface` ground

### Deprecated
- DetailRail: `eyebrow` is no longer shown

---

## [0.31.0] - 2026-12-14

The December 2026 legibility pass from the design system: tokens, type rules and base components. New
document-view components (Toolbar, SidePanel, EntityPill and Sidebar updates) and the material migration follow.

### Added
- Tokens: the twelve `on<Accent>` tokens (`onTerracotta` … `onMauve`), text on each accent family's fill, on `lightTokens`/`darkTokens`, the web theme (`vars.color.on*`, `--achery-color-on*`) and native `tokens`
- Tokens: `metal`, a decoration-only hairline colour (rules, ornament, the occasion card's trim), with `Metal`, `metalColors`, `metalNames` and `accentMetal` (each accent's pairing)
- Tokens: `typeStyles.control` (13px / 600 / 0.01em, sentence case) and `typeStyles.eyebrow` (12px / 600 / 0.06em, uppercase)
- AcheryProvider, NativeThemeProvider: `metal` prop, written to `data-metal`; defaults to the accent's pairing. `useTheme().metal`
- Button (web, native): `outline` variant, transparent with an edge (the accent under the chrome and surface dials on web)
- Button (web): a glyph with no label renders a square icon button at the size's height
- Card (web, native): `variant="occasion"` with `title` and `footer`: an accent band with `accentFg` text over a metal hairline. It replaces MaterialCard
- Card (web): `stampLg` listed in the docs and story controls

### Changed
- Tokens: `fg3` darkened in light (`#6e6a5e` → `#5c584d`) and lifted in dark (`#8a8576` → `#9a9483`), so it reads at 4.5:1 on every ground
- Tokens: `amber` darkened to `oklch(54% 0.09 62)` (`#946233`) so it carries paper text at 4.9:1
- Tokens: `accentFg` is always the accent's `on<Accent>`. Terracotta now takes ink-deep text in light (was paper, 3.4:1); ochre and copper ink-deep (was ink); amber paper in light (was ink)
- Tokens: `fontSizes.xs` 11px → 12px; `letterSpacings.widest` 0.18em → 0.06em
- No rendered text below 12px anywhere (web and native): badges, table headers and mono cells, form labels and hints, eyebrows, the sidebar, AppBar, tooltips, chart labels, Combobox, GlyphPicker, EntityPill, native Text `xs`, Input, Badge, BarChart, panel headers, tab bar
- Uppercase is only for eyebrows, table headers, status pills and form labels, at 0.06em. Button, Tabs, SegmentedControl and Menu labels are sentence case at 13px / 600 / 0.01em (14px on coarse pointers); Heading level 5 is no longer uppercase
- Button (web): `secondary` (the default) is filled, `surface2` with a `border2` edge (it was the accent-bordered outline: use `outline` for that look). Heights sm 28 / md 36 / lg 44px. Hover changes colour, never position. `ghost` is transparent at rest, filled and edged on hover and focus; use it for icon buttons. Glyphs 14px (sm) / 16px
- Button (web, native): `danger` sets `onRust` text (paper in light, ink-deep on rust-light in dark)
- Button (native): 14px labels, 44px minimum height, `secondary` filled like web, `ghost` borderless
- Tabs (web): 36px minimum height, tabs separated by `borderMute`, the active tab on `surface`; the strip scrolls sideways on coarse pointers
- SegmentedControl (web, native): 32px minimum height (`lg` 40px; 44px on touch), unselected labels `fg2`
- Menu (web): items 32px tall with the control label, 220px minimum width, `borderMute` separators, `onRust` on a highlighted danger item
- Checkbox, Toggle (web): hit areas reach 24px (44px on coarse pointers) without changing the visual size
- AdaptivePanel, BottomSheet (native): the header is a 16px slab title and a close glyph labelled "Close <title>" (was a small-caps eyebrow and "✕")
- Disclosure, ScreenNav (native): sentence-case labels; ScreenNav's title is a 16px slab heading in `fg`
- BottomTabBar (native): labels 12px in `fg3` (active `fg`); the accent stays on the top rule and icon
- Input, GlyphPicker (native): hints and placeholders in `fg3` (`fgMute` is decoration only)
- Theme (web): the material system's metal vars are `materialMetal`/`materialMetalDeep`; `vars.color.metal` is the new decoration metal

### Deprecated
- `defaultMaterial`, `material`/`setMaterial`, MaterialCard (web, native) and the leather, wood and copper-patina tokens: use `Card variant="occasion"` and `metal`. They're removed in the release after Detent migrates
- The `copper` accent: copper is now a metal. It still works, with ink-deep text

### Fixed
- AcheryProvider: an unknown accent in localStorage is ignored instead of applied

---

## [0.30.1] - 2026-11-04

### Fixed
- Modal (web): closing a controlled Modal (one with no `trigger`) gives focus back to whatever opened it; it went to the page body, because Radix returns focus only to its own Trigger. This covers `useConfirm` too

---

## [0.30.0] - 2026-11-04

Accessibility gaps found building Aperture 0.7.0, each worked around there until now.

### Added
- Field (native): the `Input`, `Textarea` or `TagInput` inside is named after the label for VoiceOver, with the error or hint as its hint; an explicit `accessibilityLabel` wins. `useFieldControl` gives custom controls the same (the web Field has done this since 0.25.1)
- ScreenNav (native): `actionAccessibilityLabel`, a spoken name for a symbol action such as "⋯" (read as "horizontal ellipsis" otherwise)
- Button (native): `accessibilityState` (`selected`, `checked`, `busy`, `expanded`), for a button that's one of a set of choices; `disabled` still follows the `disabled` prop
- Modal (web): `size="full"`, the whole window with no border, its body filling the space between header and footer
- Modal (web): `role`, `'dialog'` (default) or `'alertdialog'`

### Changed
- ConfirmDialog (web): the dialog is an `alertdialog`, as a confirmation interrupts to ask for a decision. Tests that find it with `getByRole('dialog')` need `'alertdialog'`

---

## [0.29.1] - 2026-11-04

### Fixed
- Package: `src/tags` is published. 0.29.0's native TagInput imports `splitTags` from it, so `achery-ui/native` failed to load in 0.29.0

---

## [0.29.0] - 2026-11-04

### Added
- TagInput (web): `separators`, characters that confirm a tag as Enter does. Default none, so existing fields (phrases, aliases) behave as before; pass `[',', ' ']` for single-word tags like the native default

### Fixed
- TagInput (web and native): text with a separator anywhere in it is split there, so pasting "brick wall" into a comma-and-space field makes two tags rather than one with a space. Only a separator typed at the end used to count
- ProgressBar (native): VoiceOver can reach it. It had the progress-bar role and a label but wasn't marked `accessible`, which a plain View needs on iOS to be read at all

---

## [0.28.0] - 2026-11-03

### Added
- ProgressBar (native): `indeterminate`, in place of `value`, for work of unknown size (uploads, syncing): a segment slides along the track, or pulses with Reduce Motion on, and the bar is announced as busy with no value

---

## [0.27.0] - 2026-11-01

### Added
- TagInput (native): `autoCapitalize`, passed to the keyboard (default `'none'`, as before). The field always turned capitals off, so tags that are names (aliases like "Kara Vass") came out lower case unless the author pressed shift for every word, even with a `normalize` that keeps case

---

## [0.26.0] - 2026-10-28

### Added
- TagInput (native): `separators`, the characters that confirm a tag (default comma and space). Leave out the space for tags that are phrases, like aliases ("the Captain")
- TagInput (native): `accessibilityLabel` for the text field, which was unnamed for screen readers; defaults to the placeholder

---

## [0.25.1] - 2026-10-26

### Fixed
- Field: a control given its own `id` (e.g. to focus it) is now named by the label. The control kept its id but the label pointed at the generated one, so it was unnamed for screen readers and clicking the label did nothing

---

## [0.25.0] - 2026-10-23

Contrast and accessibility fixes, the accent dial wired on the web, opt-in brand fonts on native, and the
docs brought up to date.

### Added
- Tokens: `badgeTones`, the Badge colours shared by the web and native Badge and the native StatusDot
- ProgressBar (web): `aria-label` and `aria-labelledby`, to name what's progressing
- ProgressBar (native): announced as a progress bar with its value, with an `accessibilityLabel`
- Modal: `aria-describedby`, for a description in the body rather than the `description` line
- NativeThemeProvider: `fonts`, an opt-in map of loaded brand fonts by role and weight; `useTheme().font(role, weight)` applies it, and every native component sets its text through it

### Changed
- Badge (web and native): labels are `fg2` and the tone moves to the border and dot, because no tone colour reads at 4.5:1 as 10px text on every ground (ochre on paper, moss and plum on dark cards). Solid badges pick a label colour that passes on each fill, per theme
- Badge (native): tones now match the web and the design system (`saved` is moss, `archived` plum; they were green and silver)
- Accent dial (web): wired as documented. Under `chrome` (the default) and `surface`, eyebrows get an accent rule before the label, checked boxes fill with the accent, and secondary buttons get an accent border; under `underline`, ticks and those borders are ink. The accent goes on marks, never text
- Typography: `h5` tracking 0.04em (was 0.08em) and `<Mono>` 12px (was 13px), matching the design system
- Theme: the spacing, radius, shadow and motion values in the web theme are built from the token modules instead of repeated (no change to the values)

### Fixed
- ConfirmDialog (web): the message now describes the dialog, so screen readers announce it with the title
- Native: the `as any` casts on `fontWeight` (and on Skeleton line widths) are gone; a Skeleton width React Native can't read falls back to full width
- Docs: `Tokens.mdx`, `Theming.mdx`, `Styleguide.mdx`, `docs/styleguide.md`, the theme and tokens READMEs and the README corrected (fonts, glyph counts, accents, CSS variable names, z-indexes, shadows); `src/components/README.md`, a stale copy of COMPONENTS.md, now points to it; COMPONENTS.md documents the above and Table's `defaultSortDir`

---

## [0.24.1] - 2026-10-22

### Fixed
- Modal: the description was wired with a fixed `id="modal-description"`, overriding Radix's own. Two dialogs open at once (a ConfirmDialog over a Modal) shared the id, and Radix warned that the description was missing. Radix now links it; a Modal without a description opts out explicitly

---

## [0.24.0] - 2026-10-22

The glyph once called `mark` gets an honest name, and three link-styling fixes found while building workshop.achery.dev.

### Added
- Glyph: `hex-arrow` and `hex-arrow-lockup`, the drawings formerly named `mark` and `wordmark`; `hex-arrow` joins the Geometric category, so `GlyphPicker` offers it
- Glyph: `RenamedGlyphs` (old name → new) and `currentGlyphName()`, from both `achery-ui` and `achery-ui/native`

### Changed
- Glyph: `mark` and `wordmark` are deprecated. They still render, as `hex-arrow` and `hex-arrow-lockup`, but were named as if they were the Achery logo, which neither is

### Fixed
- Glyph (web): an unknown name renders an empty box of the requested size instead of throwing, which took down the tree up to the nearest error boundary (a glyph name stored in data that no longer exists, say)
- Sidebar: link items (`href`, or `renderLink`) were underlined and recoloured by the theme's prose-link rule, which outranked the item styles
- EntityPill: with `href`, the same prose-link rule underlined and recoloured the label
- BarChart: a bar with `href` likewise had its value text underlined and recoloured

---

## [0.23.2] - 2026-10-22

Sidebar keyboard and screen-reader fixes, found while building the documentation site.

### Fixed
- Sidebar: a closed mobile overlay was only moved offscreen, so keyboard users tabbed through invisible links; it is now `inert`
- Sidebar: Escape closes the open mobile overlay (through `onMobileOpenChange`); opening it moves focus to the active item, and closing it returns focus where it was
- Sidebar: the collapse toggle only renders when `onCollapsedChange` is passed, and never in overlay mode. Without a handler it was a button that did nothing

### Changed
- Sidebar: `mobileBreakpoint` is marked deprecated. It never had an effect; overlay mode is on whenever `mobileOpen` is passed

---

## [0.23.1] - 2026-10-22

Error colours from the Achery design system, completing 0.23.0.

### Changed
- `danger` is rust `#912e29` in light and rust-light `#db786b` in dark (was `#8a3a22` and terracotta). Error text reads at 4.7:1 or better on every dark ground, 6.6:1 or better on light ones
- `rust` accent: `#912e29`, dark fill `#db786b` (was terracotta, so a rust project looked terracotta in dark mode); new palette steps `rustDeep` and `rustLight`

### Fixed
- Badge (web): the `stopped` and `danger` tones used the fixed light-mode rust, so their text was hard to read in dark mode; they now follow the theme's `danger`
- Badge (native): the `stopped` tone likewise follows `danger` in dark mode
- ConfirmDialog (web): `destructive` now uses Button's `danger` variant, as documented and as native does. It painted the button with an undefined `--achery-color-rust` (always the old hard-coded red) and kept the accent's text colour, which was unreadable on ochre, amber and copper projects

---

## [0.23.0] - 2026-10-22

Colours now follow the Achery design system's `tokens.json`. Error colours (`danger`, and the `rust` palette and accent it comes from) are held at their previous values until the design system's dark `danger` (rust-light) lands.

### Added
- `woad` accent: indigo, between `slate` and `plum`
- Palette steps from the design system: `plumDeep`, `ochreDeep`, `ochreLight`, `oliveMid`, `leatherDeep`, and `woad`, `woadDeep`, `woadLight`

### Changed
- Dark theme: `accent` (terracotta) is now `#e6895a`; `accent2` and dark selection (moss-light) `#718654`; `accent3` (plum-light) `#8c769e`; `success` is `#6ba03d` in both themes
- `info` (plum-mid) is `#755e85`; `accent3` (plum) `#5e486d`
- Moss: `mossDeep` `#31411b`, `mossMid` `#5f7043`, `mossLight` `#718654` (was `#8da866`), so the `moss` accent, `accent2` and selection are quieter in dark mode (4.6:1 on the dark background)
- Gilt (the leather material's metal): `gold` `#dbb73f`, `goldDeep` `#9c7b22`, `goldLight` `#f1d680`
- `ochre` accent: dark fill `#d6b676` and deep step from the new ochre steps (were borrowed from gold)
- `plum` accent: its deep step is now `plumDeep` (was plum itself)
- `slateDeep`, `verdigris` and `verdigrisDeep` move by a hair to the exact sRGB of the design system's OKLCH values
- `olive` is now a legacy alias of `moss` (the yellow olive is retired); prefer `moss`
- The web theme's colours (`light.css`, `dark.css`, the accents and the leather material) are built from the token modules native already uses, instead of separate copies of each value
- Storybook's accent toolbar lists every accent

### Fixed
- Token docs: `palette.parchment` and `lightTokens.color.*` didn't exist (`palette.paper`, `lightTokens.bg`), and the accent lists and `accentColors` shape were out of date

---

## [0.22.0] - 2026-10-20

### Added
- BarChart (web and native): bars and stacked bars, vertical or horizontal, from a fixed-order categorical palette or an ordinal ramp
  - Bars can be links or buttons, and hovering, focusing or tapping one shows every value
  - A legend appears for two or more series; on the web, a hidden table carries the numbers for screen readers
- Sparkline for native, with the same props as on the web plus `accessibilityLabel`
- Chart colour tokens (`chartColors`, light and dark; on the web theme as `vars.chart.*`): achery's hues stepped up to chart chroma, validated for colour-blind separation and surface contrast
- `formatCompact` (1,284 · 12.9K · 4.2M)

### Fixed
- The theme's stylesheets were declared side-effect free, so a production bundle of the source could drop them
  - The static Storybook build rendered every story but Sidebar's unthemed
  - The published `style.css` was unaffected

---

## [0.21.3] - 2026-10-16

### Fixed
- Field: its label now names the control inside it (`<label for>`), and its hint or error describes it (`aria-describedby`; `aria-invalid` with an error). Input, Textarea, Select and TagInput pick this up automatically; an explicit `id`, `aria-describedby` or `aria-label` still wins. Previously every Field-wrapped control was unnamed for screen readers

### Added
- `useFieldControl()`: the id / aria props a custom control inside a Field spreads to be named by its label

---

## [0.21.2] - 2026-10-15

### Fixed
- Toggle: a visible `label` now names the switch (`aria-labelledby`). It was rendered beside the button without being associated, so screen readers announced an unnamed toggle button. An explicit `aria-label` still takes precedence

---

## [0.21.1] - 2026-10-14

### Fixed
- Native Button: takes `accessibilityLabel`, `accessibilityHint` and `testID`, and is announced as a button with its disabled state. Icon-only buttons previously had no name for VoiceOver / TalkBack
- Native Glyph: `accessibilityLabel` was dropped whenever the glyph's SVG existed (only the missing-glyph placeholder used it). A labelled glyph is now announced as an image with that name; unlabelled glyphs render as before
- Native Toast: the dismiss ✕ is announced as a "Dismiss" button
- Native TagInput: chips are announced as "Remove <tag>" buttons and suggestions as "Add <tag>", saying what a tap does
- Native SegmentedControl, Tabs: options are announced as tabs with their selected (and disabled) state; SegmentedControl options take an `accessibilityLabel` for non-string labels
- Native ScreenNav: back and action are announced as buttons (action with its disabled state), and the title as a header

---

## [0.21.0] - 2026-10-13

### Added
- Native: `Modal` — centred dialog, the native counterpart of web `Modal` (title, description, scrollable body, footer, `size`). `dismissible={false}` for questions that must be answered
- Native: `ConfirmDialogProvider` / `useConfirm` — promise-based confirm dialog with the same options as the web version

---

## [0.20.1] - 2026-10-11

### Fixed
- Button: links styled as buttons (`href`, or `buttonClassName` on a router link) picked up the theme's global link styles, which outrank the Button's classes — prose text colour and an underline at rest, and on hover text in the accent colour, invisible against the accent background. Button-styled elements now carry a stable marker class that the global link styles exclude

---

## [0.20.0] - 2026-10-11

### Added
- Button: `href` renders an `<a>` styled as a button (`ButtonLinkProps`), for navigation such as calls to action on marketing pages. Previously consumers had to copy the styles onto their own anchor
- Button: `buttonClassName({ variant, size })` exported, to style elements Button can't render itself (e.g. a router `<Link>`)

### Fixed
- Button: `size="lg"` was documented but had no styles and was rejected by the types; it now renders at 13px with generous padding
- Button: `loading` now always disables the button; an explicit `disabled={false}` no longer overrides it

---

## [0.19.0] - 2026-08-05

### Added
- `NativeThemeProvider`: three-way colour-mode preference — `defaultMode` and `setTheme('light' | 'dark' | 'system')`, with `'system'` following the OS appearance live via `useColorScheme()`. `useTheme()` now also returns `mode` (the preference) and `theme` (the resolved light/dark), matching the web provider's contract. Previously native had only a boolean `dark` with no way to express "follow the system".
- `NativeThemeProvider`: opt-in persistence via a `storage` prop (`ThemeStorage` = `getItem`/`setItem`, sync or async). Colour mode, accent, dial and material survive app restarts. achery-ui takes no dependency on a native storage library — the consumer supplies the adapter (`expo-secure-store`, AsyncStorage, MMKV…). Storage keys match the web provider's. Without `storage` the provider is in-memory only, as before.
- `NativeThemeProvider`: persisted values are validated before being applied — an unrecognised stored accent (older/newer build, renamed palette entry, corrupted storage) is ignored rather than crashing token derivation, and an unknown accent passed via props falls back to the default palette entry.
- `NativeThemeProvider`: `hydrated` flag on the theme context — false until persisted preferences have been read back, so apps can hold a splash screen instead of flashing light→dark on launch.

### Changed
- `NativeThemeProvider`: `defaultDark` is deprecated in favour of `defaultMode` (`defaultDark` still maps to `defaultMode="dark"`). `dark` and `toggle` are unchanged and existing code keeps working; `toggle` now resolves `'system'` to its concrete value first so it always visibly flips.

---

## [0.18.0] - 2026-08-03

### Added
- `AdaptivePanel` (native): disclosure surface that switches container on window width — a `BottomSheet` below the breakpoint, a docked side column at or above it. Docked, it sits in normal layout flow so it displaces sibling content instead of covering it, letting a tablet or resized desktop window keep a reference/properties panel open while working. Ships with `useIsPanelDocked` for choosing the matching trigger affordance (overflow menu vs. toggle buttons) and `ADAPTIVE_PANEL_BREAKPOINT` (900).

---

## [0.17.1] - 2026-07-29

### Fixed
- `BottomSheet` (native): opening a sheet containing an `autoFocus` input no longer freezes the app. The content container is now always a `ScrollView` (varying only its `maxHeight`) instead of swapping between `View` and `ScrollView` on keyboard state; the swap remounted the children, which with an `autoFocus` field could oscillate the keyboard show/hide events and peg the JS thread. Sheets without `maxContentHeight` were affected (those with it were always in the ScrollView path and unaffected).

---

## [0.17.0] - 2026-07-29

### Added
- `BottomSheet` (native): `avoidKeyboard` prop (default `true`) — the sheet now lifts above the on-screen keyboard when a field inside it is focused, so inputs and their result rows are no longer hidden behind the keyboard. While the keyboard is up the scroll body is also shortened to keep the lifted sheet fully on-screen, and taps on content pass through (`keyboardShouldPersistTaps`). Set `avoidKeyboard={false}` to opt out.

### Fixed
- `ScreenNav` (native): a long `title` no longer pushes the trailing action button off-screen — the title now flexes and truncates to a single line.

### Changed
- `ScreenNav` (native): `backLabel` now defaults to `"Back"` (was `"cancel"`). "Back" reads correctly for the common pop-the-stack case; pass `backLabel="cancel"` explicitly for genuine modal-dismiss screens.

---

## [0.16.0] - 2026-07-27

### Added
- `ScreenNav` (native): `compact` prop — drops the built-in 56px status-bar clearance so the top padding is symmetric with the bottom. Use when the screen already provides a safe-area top inset (e.g. `SafeAreaView edges={['top']}`) to avoid a double-padded, oversized bar. Default `false` keeps existing behaviour.

---

## [0.15.0] - 2026-07-24

### Added
- `AppBar`: `brandLogo` prop — a custom brand mark (`ReactNode`) rendered in place of the default hex glyph. When omitted, the hex mark is shown, so existing usage is unchanged.

---

## [0.14.1] - 2026-07-21

### Fixed
- `AcheryProvider`: the `default*` props (`defaultTheme`/`defaultAccent`/`defaultDial`/`defaultMaterial`) are now **initial values only** — they no longer clobber a persisted or user-set value on mount. Previously a mount-time effect reset mode + accent back to the props on every load, discarding `setTheme`/`setAccent` and the stored theme preference on navigation.
- `AcheryProvider`: `setAccent` now **persists** to `localStorage` (key `achery-accent`) and is restored on load, matching the existing theme-mode persistence. Accent selections now survive reload/navigation.

---

## [0.14.0] - 2026-07-21

### Added
- `TagInput` (web) — chips-in-input tag field, the web counterpart of the native `TagInput`. `value`/`onChange` controlled, `suggestions` autocomplete, `normalize` (default: lowercase + trim + collapse whitespace), Enter to add, Backspace/× to remove. Chips use the active accent.
- `olive` accent — muted yellow-green, drab and earthy; distinct from `moss` (blue-green), `fern` (pure green), and `ochre` (gold). Available as an `AccentColor` and in `accentColors`.
- `--achery-color-accentSoft` / `--achery-color-accentSoftStrong` — accent-tinted surface tokens derived from the selected accent via `color-mix` (18% / 28%). Unlike `accent2`/`accent3` (a fixed secondary/tertiary palette), these track `data-accent`. Use for subtle accent backgrounds: active rows, selected chips, highlighted menu items.

---

## [0.13.1] - 2026-07-14

### Fixed
- BottomSheet (native): sheet content now clears the bottom safe area (home indicator) — the last row was previously cut off / hard to tap on devices with a bottom inset

---

## [0.13.0] - 2026-07-08

### Added
- `Marginalia` (native) — decorative corner glyph, the RN counterpart to the web `Marginalia`; `corner`/`inset`/`opacity`/`accent` props
- `TagInput` (native) — chips-in-input tag field with autocomplete; comma/space/return to confirm, Backspace to remove; `onLeather` variant for ghost-on-leather styling

---

## [0.12.0] - 2026-07-08

### Added
- Sidebar: `NavItemDef.icon` — custom leading node (monogram, avatar, bespoke mark) rendered in place of `glyph`; takes precedence over it
- Sidebar: `NavItemDef.iconColor` — tint applied to the leading `glyph` via `currentColor`

---

## [0.11.2] - 2026-07-02

### Added
- `useMediaQuery(query)` hook — reactive wrapper around `window.matchMedia`
- `useIsDesktop(breakpoint?)` hook — returns true when viewport ≥ breakpoint px (default 768); designed for toggling `Sidebar` between permanent and mobile-overlay modes

### Changed
- SegmentedControl: `value` now accepts `null | undefined` for no selection; clicking an active segment deselects it (calls `onChange(null)`)

---

## [0.11.1] - 2026-06-19

### Fixed
- GlyphPicker: replaced deprecated `SafeAreaView` from `react-native` with `react-native-safe-area-context`

---

## [0.11.0] - 2026-06-19

### Added
- Accents: six new hues — `slate`, `verdigris`, `mauve`, `amber`, `fern`, `blush` — each with `-deep` and `-light` variants. All are hex throughout (palette, tokens, CSS) so React Native consumers work without conversion.
- `AcheryProvider`: `defaultSurfaceOrigin` prop (`'web-first' | 'native-first' | 'parity' | 'native-only'`); exposed via `useTheme().surfaceOrigin`. Declares which adaptation ladder governs the app; defaults to `'web-first'`.
- `NativeThemeProvider`: matching `defaultSurfaceOrigin` prop; defaults to `'native-only'`.
- `SurfaceOrigin` type exported from `achery-ui` and `achery-ui/tokens`.
- Global theme: `@media (pointer: coarse)` layer — base font-size steps up to 16px and all interactive elements get a 44px minimum hit area via padding/min-size. Hairlines, square corners, and stamp shadows are unchanged.
- Native `Disclosure` — rung 3 of the disclosure ladder. Labelled toggle (small-caps eyebrow, 44px hit target) with height + opacity animation. Square rotated indicator, hairline top border. Controlled and uncontrolled modes.
- Native `BottomSheet` + `SheetRow` — rung 5. Slides up from bottom (≤320ms), 2px ink top-rule, tracing-paper scrim, square corners. `SheetRow` provides 44px touch rows with optional danger tint and right accessory.
- Native `BottomTabBar` — promotion-ladder equivalent of the desk sidebar. Up to 4 primary tabs with glyph + label; overflow items beyond 4 move into a "More" `BottomSheet`. Active tab: 2px accent top stripe, accent glyph + label.

### Fixed
- `Badge`: tone colors (`saved`, `drafting`, `stopped`, `archived`, `success`, `warn`, `danger`, `info`) now reference `palette.*` instead of inline hex literals.
- `EntityPill`: tone border colors reference `palette.*` instead of inline hex literals.

---

## [0.10.8] - 2026-06-12

### Fixed
- `achery-ui/native` exports map: added explicit `"react-native"` condition so TypeScript consumers using `customConditions: ["react-native"]` (e.g. Expo projects) correctly resolve to `dist/native/index.d.ts` instead of falling through to the source and losing type information.

---

## [0.10.7] - 2026-06-12

### Fixed
- `NativeThemeProvider`: `defaultAccent` (and `setAccent`) now correctly applies the selected accent's colours to `tokens.accent` and `tokens.accentFg` — previously these were hardcoded to terracotta regardless of the accent prop.
- `ThemeContext`: import `accentColors` via `achery-ui/tokens` instead of a relative path — the relative path resolved during build but broke Metro bundling in consumers.

---

## [0.10.5] - 2026-06-12

### Fixed
- `achery-ui/native` runtime now resolves to source so Metro's SVG transformer handles glyphs correctly — 0.10.4's bundled `dist/native/index.js` broke glyph rendering.

---

## [0.10.4] - 2026-06-12

### Fixed
- `achery-ui/native` now exports type declarations from `dist/native/index.d.ts`, fixing `Cannot find module 'achery-ui/native'` errors in TypeScript consumers.

---

## [0.10.3] - 2026-06-11

### Fixed
- `AccentColor` type now resolves correctly for consumers of `achery-ui/native` — it was inferred as `any` because the definition lived in `src/tokens/accents.ts` which is not published. Moved the definition to `src/types/theme.ts` (which is published) and updated `src/tokens/accents.ts` to import from there.
- `Glyph` (native): fixed `exactOptionalPropertyTypes` error when `style` prop is `undefined`.
- `tsconfig.json`: removed `src/native` exclusion so `pnpm typecheck` catches native type errors going forward.

---

## [0.10.2] - 2026-06-10

### Added
- **`ScreenNav`, `StatusDot`, `SegmentedControl`, `Textarea`** (native): re-exported from `achery-ui/native` entry — these were implemented in 0.10.0 but missing from the public exports.

### Changed
- **`Button`** (native): `children` now accepts `ReactNode` (was `string`). When multiple children are provided they render in a flex row, enabling icon+label patterns.
- **`Badge`** (native): added `size` prop (`sm` / `md` / `lg`). `'md'` is the default and matches prior behaviour.

### Fixed
- **`Input`** / **`Textarea`** (native): removed redundant `style?: TextStyle` override on `InputProps`/`TextareaProps` — now correctly inherits `StyleProp<TextStyle>` from `TextInputProps`.
- **`Skeleton`** (native): `width` style cast to `any` to satisfy RN's Animated style types for `string | number` width values.
- **`Tabs`** (native): `ReactNode` imported from `react` instead of `react-native`.

---

## [0.10.1] - 2026-06-10

### Fixed
- **`Input`** (native): `style` prop type corrected from `ViewStyle` to `TextStyle` to match `TextInput`.

---

## [0.10.0] - 2026-06-10

### Added
- **`DetailRail`**: slide-in detail panel — desktop right-side drawer, mobile bottom sheet (70vh). Props: `open`, `onClose`, `title`, `eyebrow`, `children`, `footer`, `width`.
- **`ColourInput`**: hex colour picker combining a native `<input type="color">` swatch with a text field for direct hex entry. Normalises 3-digit shorthand on blur. Compose with `Field` for label/error.
- **`SegmentedControl`**: inline button group where exactly one option is active. `size` prop (`sm` / `md` / `lg`). Available on web and native.
- **`StatusDot`** (native): small filled dot conveying semantic tone, same palette as `Badge`. Useful where a full badge label is too heavy.
- **`ScreenNav`** (native): navigation bar for modal push screens — leading cancel/back, centred title, optional trailing action. Includes iOS safe-area top padding.
- **`Textarea`** (native): multi-line `TextInput` with `Field`-compatible styling and a `rows` prop. Mirrors the web `Textarea` API.

---

## [0.9.2] - 2026-06-02

### Fixed
- **`SearchInput`**: icon overlapped text when input was focused — `:focus` padding shorthand was resetting `padding-left` to `9px`, losing the `30px` icon offset. Now explicitly preserves left padding on focus.

---

## [0.9.1] - 2026-06-01

### Changed
- **`EntityPill`**: `colour` prop now also sets the pill border colour (previously only the stamp fill was affected). Accepts a `style` prop for additional inline overrides.

---

## [0.9.0] - 2026-06-01

### Changed
- **Native glyph system rearchitected**: replaced the generated `svg-components-native/` directory (hand-converted react-native-svg TSX files) with `react-native-svg-transformer`. The native `Glyph` component now loads raw `.svg` files directly via a static switch in `src/glyphs/nativeLookup.ts`. Consumers must configure `react-native-svg-transformer` in their `metro.config.js` and add a `.svgrrc` that maps `currentColor` → `{props.color}`.
- `generate-glyphs.mjs` no longer generates native TSX components — it only generates web components and the native lookup switch.
- `src/glyphs/svg` (raw SVG files) added to the npm `files` array; `src/glyphs/svg-components-native` removed.

### Fixed
- Native `Glyph`: eliminates all `RNSVGCircle is undefined` / `View config getter must be a function` crashes that occurred with react-native-svg 15.x + New Architecture, caused by the generated components not integrating with Fabric's view config registry correctly.

---

## [0.8.4] - 2026-06-01

### Fixed
- `Glyph` (native): replace dynamic template-literal `require()` with a generated static switch in `svg-components-native/lookup.ts` — Metro cannot resolve template-literal paths at bundle time, causing all glyphs to silently return `null` and render invisible

---

## [0.8.3] - 2026-06-01

### Fixed
- `Glyph` (native): remove `View` wrapper — SVG renders directly, fixing invisible glyphs
- `Glyph` (native): pass `style` through to the underlying SVG component
- Native glyph components: add `style?: ViewStyle` to generated `Props` interface and forward to `<Svg>`

---

## [0.8.2] - 2026-06-01

### Fixed
- `Glyph` (native): replace `import * as NativeGlyphs` barrel with inline `require()` at render time — prevents all 396 react-native-svg component modules from initialising before the native module is ready, fixing `RNSVGCircle is undefined` crash on New Architecture

---

## [0.8.1] - 2026-06-01

### Fixed
- Native glyph components: prefix internal function name with `G` (e.g. `GCircle`) to avoid `Duplicate declaration` Babel error when the glyph name matches an imported react-native-svg element (`Circle`, `Line`, `Path`, etc.)

---

## [0.8.0] - 2026-05-31

### Added
- **Native glyph system**: `generate-glyphs.mjs` now generates 396 react-native-svg components in `src/glyphs/svg-components-native/` (one per glyph). Root-level SVG presentation attributes are explicitly stamped onto child elements to compensate for react-native-svg not propagating inherited attrs. The `wordmark` glyph (uses `<g>`/`<text>`) is skipped on native.
- **`Glyph` component** (native): renders any `GlyphName` via a synchronous barrel import from `svg-components-native/`. Accepts `name`, `size` (default 24), `color` (defaults to theme `fg` token), `accessibilityLabel`, `style`. Exported from `achery-ui/native`.
- **`GlyphPicker` component** (native): trigger button + React Native `Modal` bottom sheet with search input and an 8-column `FlatList` of all 396 glyphs. Same prop API as the web `GlyphPicker` (`value`, `onChange`, `placeholder`, `disabled`, `clearable`). Uses `searchGlyphs()` internally.
- **`Skeleton` component** (native): animated opacity-pulsing placeholder. Props: `lines`, `width`, `block`, `height`, `style`. Background uses `tokens.surface2`.
- **`ProgressBar` component** (native): `value` (0–100), `size` (`'sm' | 'md'`), `tone` (`'neutral' | 'accent'`).
- **`Checkbox` component** (native): controlled/uncontrolled, `checked` (`boolean | 'indeterminate'`), `label`, `disabled`. Uses native `Glyph` for tick and minus indicators.
- **`Toggle` component** (native): animated pill switch. Props: `value`, `defaultValue`, `onChange`, `disabled`, `label`. Note: uses `value`/`onChange` rather than the web's `pressed`/`onPressedChange`.
- **`Tabs` component** (native): horizontal scrollable tab bar with active underline indicator. Props: `items: TabItem[]`, `value`, `defaultValue`, `onValueChange`.
- **`ToastProvider` + `useToast()`** (native): context-based toast system rendered in an absolute overlay at the bottom of the screen. Must be placed at the navigation root. `useToast()` returns a `toast(opts)` function.
- **Glyph utilities re-exported from `achery-ui/native`**: `GlyphName` type, `searchGlyphs`, `glyphLabel`, `glyphCategory`, `GlyphCategories`, `GlyphAliases` — all pure TS, safe for native consumers.
- `react-native-svg >= 13` added as optional peer dependency.
- `src/glyphs/svg-components-native`, `src/glyphs/glyphMeta.ts`, and `src/types` added to the npm `files` array so native consumers receive the full source tree they need.

---

## [0.7.3] - 2026-05-31

### Fixed
- `GlyphPicker`: move clear button outside `<PopoverPrimitive.Trigger>` into a sibling `triggerWrap` div — fixes invalid nested `<button>` HTML and React hydration warning

---

## [0.7.2] - 2026-05-31

### Fixed
- `GlyphPicker`: remove `PopoverPrimitive.Portal` so the popover renders inside the dialog DOM subtree — fixes Radix Dialog's `aria-hidden` blocking pointer events on the picker when used inside a `Modal`
- `Glyph`: split `GlyphComponents.tsx` into one file per glyph under `src/glyphs/svg-components/` and switched to `React.lazy` + dynamic imports — eliminates the eager load of all 397 glyphs at startup which was causing Storybook dev-server timeouts and blocking CSS injection
- `AcheryProvider`: `resolveTheme` now treats any unrecognised string (e.g. empty string from Storybook toolbar before globals resolve) as `'system'` rather than setting a blank `data-theme` attribute

---

## [0.7.1] - 2026-05-31

### Fixed
- `GlyphPicker`: add `modal={false}` to Radix Popover root so the picker works when nested inside a Modal/Dialog

---

## [0.7.0] - 2026-05-31

### Added
- **Accent dial system**: `AcheryProvider` now accepts `defaultDial` (`'underline' | 'chrome' | 'surface'`), which controls how loudly the accent runs across the working UI. Sets `data-dial` on the root element. `useTheme()` exposes `dial` + `setDial`. CSS rules in `theme/dial.css.ts` implement `.signature-surface` flooding under `surface` mode and exposes `--achery-dial-*` custom properties for components to adopt.
- **Material system**: `AcheryProvider` now accepts `defaultMaterial` (`'none' | 'leather' | 'wood' | 'copper'`), the project's hero material signature for contained, occasional objects. Sets `data-material` on the root element and mirrors it onto `<html>` for portaled content. `useTheme()` exposes `material` + `setMaterial`. CSS rules in `theme/material.css.ts` implement three signature presets and three intensities (`.m-chrome`, `.m-surface`, `.m-full`). Material CSS vars (`--material`, `--material-fg`, `--metal`, `--metal-deep`) added to the theme contract.
- **`MaterialCard` component** (web): React wrapper around the `.material` CSS pattern. `intensity` prop (`'chrome' | 'surface' | 'full'`) controls how much of the material surfaces. `header` and `footer` slots handle the bar and foot areas automatically.
- **`MaterialCard` + `MaterialEyebrow`** (native): React Native equivalents, driven by the same `material` + `intensity` props from `NativeThemeProvider`. `signature` prop allows per-instance override.
- **`NativeThemeProvider`** extended: now accepts `defaultAccent`, `defaultDial`, `defaultMaterial`; `useTheme()` context exposes all three with setters.
- New exported types: `AccentDial`, `MaterialSignature`, `MaterialIntensity`.
- Material color tokens added to `SemanticTokens` (for native): `materialLeather`, `materialWood`, `materialCopper` + their foreground/metal tokens.
- **Glyph set expanded to 394 icons** (from 34). All new SVGs follow the same `stroke="currentColor"` convention as the originals — tree-shakeable and colour-inheriting.
- **`GlyphCategories`**: 22 named categories grouping all 394 glyphs, exported from `achery-ui`.
- **`GlyphAliases`**: per-glyph ordered synonym lists (search terms), exported from `achery-ui`.
- **`searchGlyphs(query, names, limit?)`**: ranked full-text search across glyph names, label words, and aliases. Multi-word queries use AND semantics. Exported from `achery-ui`.
- **`glyphLabel(name)`** and **`glyphCategory(name)`** helper functions, exported from `achery-ui`.
- **`GlyphPicker` component**: trigger button showing the selected glyph (or placeholder), opens a Radix Popover with a search input and a categorised grid of all 394 glyphs. `value`, `onChange`, `placeholder`, `disabled`, and `clearable` props. Exported from `achery-ui`.
- **GlyphGallery Storybook story** (`Primitives/GlyphGallery`): live searchable reference for all glyphs, click any to copy its name. Mirrors the design of `glyphs-gallery.html`.
- **GlyphPicker Storybook stories** (`Components/GlyphPicker`): Default, WithInitialValue, NotClearable, Disabled, InAForm.
- Storybook: light/dark theme toggle, accent picker, and material picker added to the global toolbar. Theme selection now drives `AcheryProvider` live.

### Known limitations
- `Glyph`/`GlyphComponents`: all 397 glyphs are bundled together (~103KB gzipped). Consumers cannot tree-shake individual glyphs. Acceptable at current scale; if bundle size becomes a concern the fix is to split into one file per glyph and use `React.lazy` dynamic imports.

### Fixed
- `Glyph`: replaced 397-entry static `glyphMap` with a dynamic property lookup — eliminates a 30-second Vite dev-mode stall caused by eagerly evaluating all 397 exports at module load time.
- `ThemeProvider`: `AcheryProvider` now syncs `defaultTheme`, `defaultAccent`, `defaultDial`, and `defaultMaterial` prop changes into state, so toolbar controls update live.
- `global.css.ts`: button/input UA reset now scoped to `:not([class])` — previously `[data-achery-root] button { color: inherit }` had higher specificity than vanilla-extract recipe classes, overriding `primary` button text colour to black-on-black.
- Storybook: `MaterialCard` stories no longer nest their own `AcheryProvider`, so they correctly inherit the toolbar theme.

---

## [0.6.2] - 2026-05-29

### Added
- `ConfirmDialog`: new `ConfirmDialogProvider` + `useConfirm()` hook. Mount the provider once at your app root; call `useConfirm()` anywhere below it to get an async `confirm(opts) → Promise<boolean>` function that renders a single in-theme modal. Supports `title`, `message`, `confirmLabel`, `cancelLabel`, `confirmVariant`, and `destructive` (terracotta button style for irreversible actions).

---

## [0.6.1] - 2026-05-28

### Fixed
- `Table`: row `onClick` now ignores clicks that originate from within an interactive element (`a`, `button`, `input`, `select`, `textarea`, or any element with `role="checkbox"` or `role="button"`). Previously, clicking a chip, action button, or checkbox inside a cell would fire both the cell's own handler and the row navigation.

---

## [0.6.0] - 2026-05-28

### Added
- `Skeleton`: new component — animated shimmer placeholder for loading states. Supports `lines` (stacked text lines), `width` (single value or per-line array), `block` (tall rectangular placeholder), `height` (block height override), and `style` (inline escape hatch for shape overrides like circular avatars). Exported from the package root.
- `Table`: `loading` prop — when true, renders skeleton placeholder rows in the tbody while keeping the header, toolbar, and pagination controls live. Row count defaults to `pageSize` (or 10). Skeleton widths vary per row for a natural appearance.
- `KpiTile`: `loading` prop — when true, renders skeleton lines in place of the value and delta while keeping the card shell in place to prevent layout shift.
- `Avatar`: `loading` prop — when true, renders a circular skeleton at the correct size for the given `size` variant.
- `ProgressBar`: `loading` prop — when true, renders a skeleton track at the correct height for the given `size` variant.
- `Button`: `loading` prop — when true, replaces the button content with a spinning `spinner` glyph and a `loadingLabel` (default `'Loading…'`), and disables the button to prevent double-submission. Layout does not shift.
- `Input`, `Textarea`, `Select`: `status` prop (`'idle' | 'saving' | 'saved' | 'error'`) — when set to anything other than `'idle'`, renders a small trailing icon: spinning `spinner` glyph for `'saving'`, accent-coloured `tick` for `'saved'`, danger-coloured `cross` for `'error'`. Intended for auto-save feedback on blur. `InputStatus` type exported from the package root.
- `Checkbox`, `Toggle`: `status` prop (same `InputStatus` type) — renders the same status icon inline after the label. Useful for controls that immediately persist their state.
- `DatePicker`: `status` prop (same `InputStatus` type) — trailing icon in the same position as `Input`.
- `Glyph`: new `spinner` glyph — 3/4-arc circle; designed to read clearly when spinning. Available as `'spinner'` in `GlyphName`.
- Stories: `Loading` and `LoadingCustomLabel` stories added for `Button`; `Loading` stories added for `Table`, `KpiTile`, `Avatar`, `ProgressBar`, and `Skeleton`; `SaveStatus` stories added for `Input`, `Checkbox`, `Toggle`, and `DatePicker`.

---

## [0.5.9] - 2026-05-28

### Added
- `Table`: `height` prop — when set, the wrapper becomes a fixed-height flex column; toolbar and pagination stay in place and only the body scrolls
- `Table`: `thead` is now `position: sticky; top: 0` so the header remains visible during body scroll (harmless no-op when no scroll container is present)
- `Table`: `FixedHeight` and `FixedHeightWithPagination` stories

---

## [0.5.8] - 2026-05-28

### Added
- `Table`: first/last page buttons (`«`/`»`) and single-step prev/next (`‹`/`›`) alongside the existing page number window
- `Table`: clickable page number window — always shows page 1 and last, current ± `paginationWindow` pages, with `…` ellipsis for gaps
- `Table`: `paginationWindow` prop (default `2`) — controls how many pages either side of the current page appear in the number window
- `Table`: `pageSizeOptions` prop — when provided, renders a rows-per-page selector on the left of the pagination bar
- `Table`: `onPageSizeChange` prop — called when the user picks a new page size; caller is responsible for resetting `pageIndex` to `0`
- `Table`: `WithPaginationWindow` and `WithPageSizeSelector` stories for verifying pagination controls

---

## [0.5.7] - 2026-05-28

### Fixed
- `Table`: horizontal overflow now scrolls correctly — only the `<table>` element is wrapped in the scroll container; toolbar and pagination sit outside it, so they never stretch wider than the component boundary
- `Table`: when `pageSize` is set, the scroll area reserves a stable `minHeight` (`37px` thead + `pageSize × 38px` per row), preventing the pagination controls from jumping when navigating to a partial last page
- `Table`: removed the `&:last-child { borderBottom: none }` row rule; the scroll container now carries the bottom border, so the table edge is consistent on both full and partial pages

### Added
- `Table`: `WideOverflow` story — resizable 600px container with a 10-column wide table for verifying horizontal scroll behaviour

---

## [0.5.6] - 2026-05-27

### Fixed
- `Sidebar`: mobile search field and footer now wrapped in a shared `bottomSlot` container with `marginTop: auto`, so both sit together at the bottom of the sidebar regardless of which combination is present

---

## [0.5.5] - 2026-05-27

### Added
- `AppBar` + `Sidebar`: automatic mobile search mirroring — when `AppBar` renders with `showSearch={true}`, it publishes its search config into a shared `AppBarSearchContext` (provided by `AcheryProvider`); `Sidebar` reads this and renders a matching search field above the footer, visible only on mobile (below 768px). Zero consumer changes required.

### Fixed
- `AppBar`: when `showSearch={false}`, actions were left-aligned instead of trailing — the search area now always renders as a flex-grow spacer; its contents are conditionally omitted

---

## [0.5.4] - 2026-05-27

### Changed
- `AppBar`: responsive layout — below 768px, the search field, `brandSub`, and all action slots except the avatar are hidden via CSS media query; no JS or prop changes required by consumers

### Documentation
- `AppBar.actions`: added note that the slot is CSS-hidden on mobile and cross-references the `Sidebar.footer` pattern for keeping actions accessible in the mobile overlay
- `Sidebar.footer`: expanded TSDoc to document the responsive action pattern — pass the same node to both `AppBar.actions` (desktop) and `Sidebar.footer` (mobile overlay); includes a code example

---

## [0.5.3] - 2026-05-27

### Fixed
- `Sidebar`: removed `filter: invert(1)` from the active nav item glyph; glyphs now inherit `currentColor` from the nav item (which is already set to `--color-bg` when active), rendering correctly on non-white backgrounds such as the parchment theme

---

## [0.5.2] - 2026-05-26

### Added
- `global.css`: stable `--achery-color-*` / `--achery-font-*` / `--achery-space-*` CSS custom property aliases on `[data-achery-root]`; consumers can now safely use e.g. `var(--achery-color-fg)` in inline styles and they will resolve correctly across theme changes

### Fixed
- `global.css`: raw `<button>`, `<input>`, `<select>`, `<textarea>` elements inside `[data-achery-root]` now inherit `color` and `font-family` from the theme root, overriding the browser UA `ButtonText` system colour that previously caused raw buttons to show dark text in dark mode

---

## [0.5.1] - 2026-05-26

### Added
- `ThemeMode`: extended to `'light' | 'dark' | 'system'`; added `ResolvedTheme = 'light' | 'dark'` for the applied value
- `AcheryProvider`: persists colour-mode preference to `localStorage` under `'achery-theme-mode'`; restores it on mount; defaults to `'system'`; subscribes to `prefers-color-scheme` changes when mode is `'system'`
- `ThemeContextValue`: added `mode` (the user preference) alongside `theme` (the resolved DOM value); `setTheme` now accepts `'system'`

### Fixed
- ProgressBar: track background changed from `border` (#1f1d18, near-black) to `borderMute` (#b8ad94, warm light-grey); neutral fill changed from `fg2` to `fg` — bar is now clearly visible against the light background
- Sidebar: `navItem` link styles now correctly override the global `[data-achery-root] a` rule; nav links no longer show the accent-colour underline

---

## [0.5.0] - 2026-05-25

### Added
- `LetterStamp`: hard-edge square stamp displaying a single letter or glyph; 6 tone variants (`moss`, `rust`, `ochre`, `plum`, `copper`, `neutral`), 5 sizes (14–48px)
- `EntityPill`: compact entity identifier pill — `LetterStamp` + label; renders as `<button>`, `<a>`, or `<span>` depending on `onClick`/`href`; 2 sizes, 6 tones
- `Sparkline`: pure SVG inline sparkline, SSR-safe, no dependencies; `positive`/`negative`/`neutral` tone colours
- `KpiTile`: KPI summary tile — eyebrow label, large value, optional `<Badge>` delta, optional `<Sparkline>`; clickable variant renders as `<button>`
- `StatePill`: subscription state indicator wrapping `<Badge>`; states: `stable`, `drift-up`, `drift-down`, `new-price`, `renewing`
- `TypeTag`: monospace transaction type tag; types: `basic`, `internal`, `exceptional`, `fee`; colour-coded borders and backgrounds
- `Avatar`: circular initials avatar extracted from `AppBar`; props: `initials`, `size` (`sm`/`md`/`lg` = 24/32/40px), `tone` (`moss`/`neutral`)
- `SingleCombobox`: single-select variant of `Combobox` — value shown directly in input (no chips); `Backspace`/`Delete` when empty clears selection; `allowCustom` supported
- `AppBar`: `onMenuClick` prop — when provided, renders a hamburger glyph button at the leading edge for mobile sidebar toggling
- `AppBar`: `onSearch` prop — fires on Enter in the search field; `onSearchFocus` prop — fires when search input gains focus
- `Sidebar`: `mobileOpen` / `onMobileOpenChange` props — fixed-position overlay mode for mobile; backdrop rendered via portal, click to close
- `Sidebar`: `countTone?: 'accent' | 'neutral'` on `NavItemDef` — `'accent'` renders the count badge in the accent colour
- `Modal`: `size` prop (`'sm'` = 400px, `'md'` = 560px, `'lg'` = 760px); `scrollable` prop — body area becomes `overflow-y: auto` with `max-height: 70vh`
- `DatePicker`: `type` prop — `'date'` (default) or `'datetime-local'` for ISO datetime-local inputs
- `Table`: `toolbar` slot — rendered above the table with a bottom border; `emptyState` slot — shown when `data` is empty; pagination via `pageIndex`, `pageSize`, `totalRows`, `onPageChange`

### Changed
- `AppBar`: avatar circle extracted to standalone `<Avatar>` component; AppBar internally renders `<Avatar initials={avatarInitials} size="sm" />`

---

## [0.4.0] - 2026-05-21

### Fixed
- Imports migrated from .js to extensionless for better imports
- `SemanticTokens`: widened from `typeof lightTokens` to `typeof lightTokens | typeof darkTokens` — dark theme tokens can now be assigned to `SemanticTokens` without a type error
- `Sidebar`: added `collapsed` / `onCollapsedChange` props for icon-only mode (52px), `title` hint on collapsed items; `SidebarLinkProps` gains optional `title`

---

## [0.3.2] - 2026-05-21

### Fixed
- Modal: entry animation no longer jumps from top-left corner — `slideUp` keyframe now includes the centering transform

---

## [0.3.1] - 2026-05-21

### Added
- Combobox: multi-select free-text component built on `@radix-ui/react-popover` — props: `value: string[]`, `onChange`, `options`, `allowCustom?`, `placeholder?`; selected values render as removable chips; keyboard navigation (↑↓, Enter, Backspace, Escape)

## [0.3.0] - 2026-05-21

### Added
- Checkbox: new component built on `@radix-ui/react-checkbox` — props: `checked` (`boolean | 'indeterminate'`), `onChange`, `defaultChecked`, `disabled`, `label`, `aria-label`
- Menu: new dropdown component built on `@radix-ui/react-dropdown-menu` — props: `trigger`, `items: (MenuItemDef | MenuSeparator)[]` (with `label`, `glyph?`, `onSelect`, `disabled?`, `danger?`), `side`, `align`; renders into a portal
- DatePicker: thin wrapper around `<input type="date">` styled to match achery-ui — props: `value`, `onChange`, `min`, `max`, `disabled`, `error`; extends all standard input attributes

---

## [0.2.1] - 2026-05-21

### Added
- ProgressBar: new component — props: `value` (0–100), `size` (`sm | md`), `tone` (`neutral | accent`)

### Changed
- Sidebar: added `renderLink` prop (`ComponentType<SidebarLinkProps>`) so consumers can pass their router's `<Link>` for client-side navigation; falls back to `<a>` when omitted

---

## [0.2.0] - 2026-05-18

### Added
- `achery-ui/native` entry point: React Native component set (`NativeThemeProvider`, `useTheme`, `Text`, `Button`, `Card`, `Badge`, `Field`, `Input`) using achery-ui token values via `achery-ui/tokens` — no vanilla-extract dependency

---

## [0.1.0] - 2026-05-17

### Added
- Initial release of `achery-ui`
- 16 components: `AppBar`, `Badge`, `Button`, `Card`, `Eyebrow`, `Field`/`Input`/`Textarea`/`Select`/`SearchInput`, `Glyph`, `Marginalia`, `Modal`, `Sidebar`, `Table`, `Tabs`, `Toast`, `Toggle`, `Tooltip`, `Typography` (`Display`, `Heading`, `Body`, `Mono`)
- 33 SVG glyphs inlined as React components (botanical, alchemical, geometric, editorial, brand)
- Vanilla-extract theme system: `createThemeContract`, light/dark themes, 6 accent colours (`terracotta`, `moss`, `plum`, `ochre`, `rust`, `copper`)
- `AcheryProvider` with `data-theme` / `data-accent` CSS attribute switching
- `useTheme()` hook: `theme`, `toggleTheme`, `accent`, `setAccent`
- `/tokens` entry point — zero DOM, zero React, React Native safe
- `achery-ui/style.css` export for consumer CSS import
- Storybook 10 with autodocs, MDX documentation pages, accent picker, dark mode toggle
- TSDoc on all public APIs

[Unreleased]: https://github.com/fwestling/achery-workshop/compare/v0.49.0...HEAD
[0.49.0]: https://github.com/fwestling/achery-workshop/compare/v0.48.0...v0.49.0
[0.48.0]: https://github.com/fwestling/achery-workshop/compare/v0.47.0...v0.48.0
[0.47.0]: https://github.com/fwestling/achery-workshop/compare/v0.46.0...v0.47.0
[0.46.0]: https://github.com/fwestling/achery-workshop/compare/v0.45.0...v0.46.0
[0.45.0]: https://github.com/fwestling/achery-workshop/compare/v0.44.0...v0.45.0
[0.44.0]: https://github.com/fwestling/achery-workshop/compare/v0.43.0...v0.44.0
[0.43.0]: https://github.com/fwestling/achery-workshop/compare/v0.42.0...v0.43.0
[0.42.0]: https://github.com/fwestling/achery-workshop/compare/v0.41.0...v0.42.0
[0.41.0]: https://github.com/fwestling/achery-workshop/compare/v0.40.0...v0.41.0
[0.40.0]: https://github.com/fwestling/achery-workshop/compare/v0.39.0...v0.40.0
[0.39.0]: https://github.com/fwestling/achery-workshop/compare/v0.38.0...v0.39.0
[0.38.0]: https://github.com/fwestling/achery-workshop/compare/v0.37.0...v0.38.0
[0.37.0]: https://github.com/fwestling/achery-workshop/compare/v0.36.0...v0.37.0
[0.36.0]: https://github.com/fwestling/achery-workshop/releases/tag/v0.36.0
[0.35.1]: https://github.com/fwestling/achery-workshop/compare/v0.35.0...v0.35.1
[0.35.0]: https://github.com/fwestling/achery-workshop/compare/v0.34.1...v0.35.0
[0.34.1]: https://github.com/fwestling/achery-workshop/compare/v0.34.0...v0.34.1
[0.34.0]: https://github.com/fwestling/achery-workshop/compare/v0.33.2...v0.34.0
[0.33.2]: https://github.com/fwestling/achery-workshop/compare/v0.33.1...v0.33.2
[0.33.1]: https://github.com/fwestling/achery-workshop/compare/v0.33.0...v0.33.1
[0.33.0]: https://github.com/fwestling/achery-workshop/compare/v0.32.0...v0.33.0
[0.32.0]: https://github.com/fwestling/achery-workshop/compare/v0.31.0...v0.32.0
[0.31.0]: https://github.com/fwestling/achery-workshop/compare/v0.30.1...v0.31.0
[0.30.1]: https://github.com/fwestling/achery-workshop/compare/v0.30.0...v0.30.1
[0.30.0]: https://github.com/fwestling/achery-workshop/compare/v0.29.1...v0.30.0
[0.29.1]: https://github.com/fwestling/achery-workshop/compare/v0.29.0...v0.29.1
[0.29.0]: https://github.com/fwestling/achery-workshop/compare/v0.28.0...v0.29.0
[0.28.0]: https://github.com/fwestling/achery-workshop/compare/v0.27.0...v0.28.0
[0.27.0]: https://github.com/fwestling/achery-workshop/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/fwestling/achery-workshop/compare/v0.25.1...v0.26.0
[0.25.1]: https://github.com/fwestling/achery-workshop/compare/v0.25.0...v0.25.1
[0.25.0]: https://github.com/fwestling/achery-workshop/compare/v0.24.1...v0.25.0
[0.24.1]: https://github.com/fwestling/achery-workshop/compare/v0.24.0...v0.24.1
[0.24.0]: https://github.com/fwestling/achery-workshop/compare/v0.23.2...v0.24.0
[0.23.2]: https://github.com/fwestling/achery-workshop/compare/v0.23.1...v0.23.2
[0.23.1]: https://github.com/fwestling/achery-workshop/compare/v0.23.0...v0.23.1
[0.23.0]: https://github.com/fwestling/achery-workshop/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/fwestling/achery-workshop/compare/v0.21.3...v0.22.0
[0.21.3]: https://github.com/fwestling/achery-workshop/compare/v0.21.2...v0.21.3
[0.21.2]: https://github.com/fwestling/achery-workshop/compare/v0.21.1...v0.21.2
[0.21.1]: https://github.com/fwestling/achery-workshop/compare/v0.21.0...v0.21.1
[0.21.0]: https://github.com/fwestling/achery-workshop/compare/v0.20.1...v0.21.0
[0.20.1]: https://github.com/fwestling/achery-workshop/compare/v0.20.0...v0.20.1
[0.20.0]: https://github.com/fwestling/achery-workshop/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/fwestling/achery-workshop/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/fwestling/achery-workshop/compare/v0.17.1...v0.18.0
[0.17.1]: https://github.com/fwestling/achery-workshop/compare/v0.17.0...v0.17.1
[0.17.0]: https://github.com/fwestling/achery-workshop/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/fwestling/achery-workshop/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/fwestling/achery-workshop/compare/v0.14.1...v0.15.0
[0.14.1]: https://github.com/fwestling/achery-workshop/compare/v0.14.1...v0.14.0
[0.14.0]: https://github.com/fwestling/achery-workshop/compare/v0.14.0...v0.13.1
[0.13.1]: https://github.com/fwestling/achery-workshop/compare/v0.13.0...v0.13.1
[0.13.0]: https://github.com/fwestling/achery-workshop/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/fwestling/achery-workshop/compare/v0.11.2...v0.12.0
[0.11.2]: https://github.com/fwestling/achery-workshop/compare/v0.11.1...v0.11.2
[0.11.1]: https://github.com/fwestling/achery-workshop/compare/v0.11.0...v0.11.1
[0.11.0]: https://github.com/fwestling/achery-workshop/compare/v0.10.8...v0.11.0
[0.10.8]: https://github.com/fwestling/achery-workshop/compare/v0.10.7...v0.10.8
[0.10.7]: https://github.com/fwestling/achery-workshop/compare/v0.10.5...v0.10.7
[0.10.5]: https://github.com/fwestling/achery-workshop/compare/v0.10.4...v0.10.5
[0.10.4]: https://github.com/fwestling/achery-workshop/compare/v0.10.3...v0.10.4
[0.10.3]: https://github.com/fwestling/achery-workshop/compare/v0.10.2...v0.10.3
[0.10.2]: https://github.com/fwestling/achery-workshop/compare/v0.10.1...v0.10.2
[0.10.1]: https://github.com/fwestling/achery-workshop/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/fwestling/achery-workshop/compare/v0.9.2...v0.10.0
[0.9.2]: https://github.com/fwestling/achery-workshop/compare/v0.9.1...v0.9.2
[0.9.0]: https://github.com/fwestling/achery-workshop/compare/v0.8.4...v0.9.0
[0.8.4]: https://github.com/fwestling/achery-workshop/compare/v0.8.3...v0.8.4
[0.8.3]: https://github.com/fwestling/achery-workshop/compare/v0.8.2...v0.8.3
[0.8.2]: https://github.com/fwestling/achery-workshop/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/fwestling/achery-workshop/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/fwestling/achery-workshop/compare/v0.7.3...v0.8.0
[0.7.3]: https://github.com/fwestling/achery-workshop/compare/v0.7.2...v0.7.3
[0.7.2]: https://github.com/fwestling/achery-workshop/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/fwestling/achery-workshop/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/fwestling/achery-workshop/compare/v0.6.2...v0.7.0
[0.6.2]: https://github.com/fwestling/achery-workshop/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/fwestling/achery-workshop/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/fwestling/achery-workshop/compare/v0.5.9...v0.6.0
[0.5.9]: https://github.com/fwestling/achery-workshop/compare/v0.5.8...v0.5.9
[0.5.8]: https://github.com/fwestling/achery-workshop/compare/v0.5.7...v0.5.8
[0.5.7]: https://github.com/fwestling/achery-workshop/compare/v0.5.6...v0.5.7
[0.5.6]: https://github.com/fwestling/achery-workshop/compare/v0.5.5...v0.5.6
[0.5.5]: https://github.com/fwestling/achery-workshop/compare/v0.5.4...v0.5.5
[0.5.4]: https://github.com/fwestling/achery-workshop/compare/v0.5.3...v0.5.4
[0.5.3]: https://github.com/fwestling/achery-workshop/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/fwestling/achery-workshop/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/fwestling/achery-workshop/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/fwestling/achery-workshop/releases/tag/v0.5.0
[0.4.0]: https://github.com/fwestling/achery-workshop/releases/tag/v0.4.0
[0.3.2]: https://github.com/fwestling/achery-workshop/releases/tag/v0.3.2
[0.3.1]: https://github.com/fwestling/achery-workshop/releases/tag/v0.3.1
[0.3.0]: https://github.com/fwestling/achery-workshop/releases/tag/v0.3.0
[0.2.1]: https://github.com/fwestling/achery-workshop/releases/tag/v0.2.1
[0.2.0]: https://github.com/fwestling/achery-workshop/releases/tag/v0.2.0
[0.1.0]: https://github.com/fwestling/achery-workshop/releases/tag/v0.1.0

[0.9.1]: https://github.com/fwestling/achery-workshop/compare/v0.9.0...v0.9.1

<!-- `pnpm release:prepare` promotes Unreleased and updates these links. -->
