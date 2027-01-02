# Changelog — workshop.achery.dev

The documentation site's own history, versioned in `site/package.json`. It is separate from the library's
`CHANGELOG.md`: a site-only change bumps this file, not `achery-ui`. A change to both bumps both.

The site isn't published to npm. It deploys from `main` (`.github/workflows/site-deploy.yml`), so versions
here mark reviewed milestones rather than releases. CI tags each new version `site-v<version>` when it
merges (`.github/workflows/release.yml`); `v<version>` is the library's tag.

## [Unreleased]

---

## [0.10.4] - 2027-01-02

### Fixed
- Text follows the size set in the browser, and the layout changes with it, as the library's does from 0.47.0

---

## [0.10.3] - 2027-01-01

### Fixed
- Dev server: starts from an empty dependency cache again; pre-bundling now picks react-native-svg's `.web` files, as the build does

---

## [0.10.2] - 2027-01-01

### Added
- Colour page: `dangerFill` and `onDanger`

### Changed
- Fonts come from achery-ui's own styles instead of Fontsource packages
- Phone menu: the accent list offers the same eleven accents as the header
- Design-system tokens: refreshed copy, without the retired leather, wood and patina colours
- Releases: merging a `site/package.json` version bump tags it `site-v<version>` with a GitHub Release from this file; no hand tagging

---

## [0.10.1] - 2026-12-30

### Added
- Tests: no component style sets text in `fgMute`, and native Text, Tabs and Input don't either

### Fixed
- Native examples: closing a sheet (BottomSheet, AdaptivePanel, HelpButton) no longer breaks the example with "global is not defined"

---

## [0.10.0] - 2026-12-15

### Added
- Metals page (`/metals`): gold, silver and copper, which accents pair with each, their light and dark values, and the occasion card in each. It replaces the Materials page
- Component pages: a Metal picker (the page's, or gold, silver or copper) in place of Material

### Removed
- Materials page (`/materials`) and the material plumbing in previews (`ThemeScope`, `NativeFrame`, story `globals.material`), with achery-ui's material system
- Tests: the "no component reads a material token" guard; the tokens no longer exist, so the type check covers it

---

## [0.9.1] - 2026-12-14

### Added
- Tests: the Toolbar's narrow form keeps the current page and the open panel, folding the rest into "…" and "More"

---

## [0.9.0] - 2026-12-14

### Added
- Tests: no component reads a material token (only the deprecated MaterialCard may)

---

## [0.8.0] - 2026-12-14

### Added
- Tests: SidePanel (landmark name, "Close <title>", Escape and focus return), Toolbar (panel toggling, current breadcrumb step), Tree (ARIA tree, roving tab stop, no inline Delete, keyboard) and the EntityPill mention (`documentView.test.tsx`)
- Pages for SidePanel, Toolbar and Tree, from their stories

### Changed
- Link-rule test: Toolbar renders links and overrides the prose-link rule


---

## [0.7.0] - 2026-12-14

### Added
- Tests: the legibility pass's acceptance checks (`legibility.test.ts`): text tokens at 4.5:1 on all five grounds, every accent's text on its fill in both themes, `border2` at 3:1, metals at 3:1, no component style below 12px, no uppercase on buttons, tabs, segmented controls or menus
- Colour page: an "On accent" group (the twelve `on<Accent>` tokens, measured on their fills) and the `metal` token

### Changed
- `design-system-tokens.json` refreshed from the design system after its December legibility pass

---

## [0.6.6] - 2026-11-04

### Added
- Tests: a controlled Modal, and `useConfirm`, give focus back to what opened them

---

## [0.6.5] - 2026-11-04

### Added
- Tests: native Field names its control, ScreenNav's action label, native Button's state; Modal's role and full size, and ConfirmDialog as an alertdialog (jsdom and Testing Library, dev only)

---

## [0.6.4] - 2026-11-04

### Added
- Tests: every file the native components import is in the published package (`files`), since `achery-ui/native` ships as source

---

## [0.6.3] - 2026-11-04

### Added
- Tests: TagInput's tag splitting (`splitTags`, `addTags`), shared by the web and native fields

---

## [0.6.2] - 2026-11-03

### Added
- Tests: native ProgressBar announces its value, or busy with no value when `indeterminate` (renders achery-ui source)
- The native ProgressBar page shows the Indeterminate story (from the library's story; no site code)

---

## [0.6.1] - 2026-10-26

### Added
- Tests: Field labels name their control, including one with its own `id` (renders achery-ui source)

---

## [0.6.0] - 2026-10-23

### Changed
- Navigation: TanStack Router. The shell (app bar and sidebar) is the root route and each page renders in its `Outlet`, so moving between pages no longer reloads: the sidebar keeps its scroll position, a new page starts at the top, and back and forward return to where you were. Links in rendered docs, cards and buttons route the same way; pages are still prerendered to static HTML
- The page title and description follow client-side navigation, and the phone menu closes once a link is chosen

### Fixed
- Arriving at a component page's `#fragment` (`#api`, a story) lands on it, instead of where it sat before the examples loaded

---

## [0.5.1] - 2026-10-23

### Fixed
- Docker image: the build has failed since 0.3.0, because the site reads `COMPONENTS.md` and the Dockerfile copied only `src`, `site` and `tsconfig.json`. It now copies the whole build context (`.dockerignore` keeps out installs and build output), so a new input can't be left out

### Changed
- CI: `checks.yml` also runs the strict site build, so a build failure shows up before the image step

---

## [0.5.0] - 2026-10-23

### Added
- Tests: every solid and outline Badge label reaches 4.5:1 in both themes; every component that renders a link overrides the prose-link rule

### Changed
- Accents & dial: describes the wired dial (marks, not text) and shows an outline button in each setting
- React Native pages: say how an app opts into the brand fonts, instead of that native has none

---

## [0.4.0] - 2026-10-22

### Added
- React Native: a setup page (from COMPONENTS.md's React Native section) and one page per native component (27), rendering stories from `src/native/components/*.stories.tsx` through react-native-web, inside `NativeThemeProvider` with the preview settings applied
- Native API sections from each component's row of COMPONENTS.md's React Native table, and its own section where it has one
- `virtual:native-story-index`: native titles and descriptions read from the story files at build time (TypeScript AST), so react-native-web loads only on native pages; a test checks it against the real metas
- Site-only stand-ins for the native glyph loader (it require()s .svg files for Metro) and for React Native's `codegenNativeComponent`

---

## [0.3.0] - 2026-10-22

### Added
- Components: an index and one page per web component (37), each rendering the component's own Storybook stories live, with their descriptions and code
- Preview settings on each component page: theme, accent, dial and material, applied to every example
- API reference on each component page, from its `COMPONENTS.md` section
- A small CSF renderer for the stories (args, render, decorators, function stories, parameters), with a test that fails if a story uses a feature it doesn't support
- Home: "Browse components" is the main call to action

### Changed
- Examples that open a dialog on mount (`defaultOpen`) wait for a click, so a page never opens with dialogs over it

---

## [0.2.0] - 2026-10-22

### Added
- Foundations: Colour, Accents & dial, Typography, Space & shape, Motion, Materials, Chart colours and Glyphs pages, built from `achery-ui/tokens` and live components
- Colour and accent pages: WCAG contrast for every semantic token and accent fill, in both themes
- Usage notes for every token, from a copy of the design system's `tokens.json` (`src/data/design-system-tokens.json`)
- Drift test: fails when achery-ui's token values and the design system's disagree
- Typography: each design-system type style rendered with its achery-ui component, with its measured size, weight, line height and tracking
- Glyphs: every glyph, by category, searchable with `searchGlyphs`; select one to copy its name
- Principles page, and the Motion guidance, rendered from sections of `src/docs/Styleguide.mdx`

### Fixed
- Tests resolved `achery-ui` to the built `dist/` instead of `../src`; they now share the site's Vite config

---

## [0.1.0] - 2026-10-22

### Added
- Site skeleton: Vite + React, prerendered to static HTML, rendering achery-ui from `../src` (not npm)
- Shell built from achery-ui's own `AppBar` and `Sidebar`; theme toggle and accent swatches in the app bar,
  mode and accent controls in the sidebar footer at phone width
- Home page: version, links to npm and GitHub, and `src/docs/GettingStarted.mdx` rendered as the page body
- Docker image (nginx), `checks.yml` and `site-deploy.yml` workflows, compose block and `DEPLOY.md`

[Unreleased]: https://github.com/fwestling/achery-workshop/compare/site-v0.10.4...HEAD
[0.10.4]: https://github.com/fwestling/achery-workshop/compare/site-v0.10.3...site-v0.10.4
[0.10.3]: https://github.com/fwestling/achery-workshop/compare/site-v0.10.2...site-v0.10.3
[0.10.2]: https://github.com/fwestling/achery-workshop/compare/site-v0.10.1...site-v0.10.2
[0.10.1]: https://github.com/fwestling/achery-workshop/compare/site-v0.10.0...site-v0.10.1
[0.6.6]: https://github.com/fwestling/achery-workshop/compare/site-v0.6.5...site-v0.6.6
[0.6.5]: https://github.com/fwestling/achery-workshop/compare/site-v0.6.4...site-v0.6.5
[0.6.4]: https://github.com/fwestling/achery-workshop/compare/site-v0.6.3...site-v0.6.4
[0.6.3]: https://github.com/fwestling/achery-workshop/compare/site-v0.6.2...site-v0.6.3
[0.6.2]: https://github.com/fwestling/achery-workshop/compare/site-v0.6.1...site-v0.6.2
[0.6.1]: https://github.com/fwestling/achery-workshop/compare/site-v0.6.0...site-v0.6.1
[0.6.0]: https://github.com/fwestling/achery-workshop/compare/site-v0.5.1...site-v0.6.0
[0.5.1]: https://github.com/fwestling/achery-workshop/compare/site-v0.5.0...site-v0.5.1
[0.5.0]: https://github.com/fwestling/achery-workshop/compare/site-v0.4.0...site-v0.5.0
[0.4.0]: https://github.com/fwestling/achery-workshop/compare/site-v0.3.0...site-v0.4.0
[0.3.0]: https://github.com/fwestling/achery-workshop/compare/site-v0.2.0...site-v0.3.0
[0.2.0]: https://github.com/fwestling/achery-workshop/compare/site-v0.1.0...site-v0.2.0
[0.1.0]: https://github.com/fwestling/achery-workshop/releases/tag/site-v0.1.0
