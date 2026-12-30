# Claude Code — achery-workshop

## What this repo is

`achery-ui` is a published React component library. Autumn-palette, hard-edged, letterpress/botanical aesthetic. Built with vanilla-extract (zero-runtime CSS), Radix UI primitives, and React 19.

**Key files to orient yourself:**
- `COMPONENTS.md` — full component API inventory (props, variants, usage examples)
- `CHANGELOG.md` — what has changed and when
- `src/index.ts` — everything exported from the main `achery-ui` entry
- `src/tokens/index.ts` — everything exported from `achery-ui/tokens`
- `src/theme/vars.css.ts` — the CSS theme contract (all CSS custom property names)
- `docs/releasing.md` — how a version bump becomes a release (and how to copy that to other Achery repos)

**App-wide practices (for Achery apps, not this library):**
- `docs/help-docs-and-tours.md` — what "implement Achery support/help docs and tours" means: principles and checklist for a help centre, first-run tour, help button and inline help

**Related repos:**
- `../achery-example` — consumer demo app (recipe manager); uses `file:` dependency on this repo
- `../achery-exemplar` — fullstack monorepo boilerplate (Django + React + Expo); the primary driver of new component and pattern work

---

## The feedback loop

`achery-ui` is refined by real usage in `achery-exemplar` and projects forked from it. When a consumer hits a gap, the fix comes back here.

When adding or changing a component prompted by consumer feedback:
1. Implement in `src/components/<Name>/`
2. Update `COMPONENTS.md` — props, variants, usage example
3. Update `CHANGELOG.md` under `## [Unreleased]`
4. Bump `package.json` version (patch for fixes, minor for new components/variants)
5. Rebuild (`pnpm build`) so the `file:` consumer picks it up immediately

---

## Development workflow

```sh
pnpm install
pnpm storybook       # component explorer at localhost:6006
pnpm build           # build → dist/
pnpm build:watch     # watch rebuild (use alongside achery-example dev)
pnpm typecheck       # type check without building
```

### Working on a component

1. Edit source in `src/components/<Name>/`
2. Run `pnpm build:watch` — tsup rebuilds on save
3. The colocated `.stories.tsx` file is your live harness in Storybook
4. If testing in the example app: open `../achery-example` and run `pnpm dev` there; it will pick up rebuilt `dist/` automatically

### Adding a new component

Follow the pattern of any existing component (e.g. `src/components/Badge/`):

```
src/components/MyComponent/
  MyComponent.tsx       # component + exported types
  MyComponent.css.ts    # vanilla-extract styles using vars from src/theme/vars.css.ts
  MyComponent.stories.tsx
  index.ts              # re-export
```

Then add exports to `src/index.ts` and document in `COMPONENTS.md`.

### Previewing the documentation site

```sh
pnpm --filter achery-workshop-site dev     # workshop.achery.dev locally, at localhost:5190
```

It renders `src/` directly, so component and docs edits show up without `pnpm build`.

### Glyph system

SVGs live in `src/glyphs/svg/`. They are compiled into `src/glyphs/GlyphComponents.tsx` (inlined React components, no Vite plugin required by consumers). If you add or modify SVGs:

```sh
node scripts/generate-glyphs.mjs
```

Then rebuild. Do not edit `GlyphComponents.tsx` directly.

---

## Versioning & changelog

**Always update `CHANGELOG.md` and `package.json` version when making changes on a branch.**

These rules are for the **library** (the root package, published to npm). The documentation site in `site/`
is versioned separately: see [The documentation site](#the-documentation-site-site) below. A site-only change
doesn't bump the library; a change to both bumps both.

### On a feature/fix branch

1. **First change on a new branch** — bump `package.json` version:
   - Bug fix → patch: `0.1.0` → `0.1.1`
   - New component or feature → minor: `0.1.0` → `0.2.0`
   - Breaking API change → major: `0.1.0` → `1.0.0`
   - When in doubt, patch.

2. **Every change** — add an entry under `## [Unreleased]` in `CHANGELOG.md`:

   ```markdown
   ## [Unreleased]

   ### Added
   - Button: added `loading` prop with spinner glyph

   ### Fixed
   - Modal: footer buttons no longer overflow on small viewports
   ```

   Subsections: `Added` · `Changed` · `Fixed` · `Removed` · `Breaking`

3. **Changelog entry style:**
   - One line per logical change
   - Lead with the component or area: `Button: added \`loading\` prop`
   - Note the why only when non-obvious

### Phased / multi-version work

When a task is broken into versioned phases (e.g. v0.5.0 then v0.5.1), **pause between phases** so Fred can review, commit and merge (which releases) each version separately before continuing to the next phase. Do not implement multiple planned versions in a single unbroken session. Ask explicitly: "Ready to continue with v0.5.1?" before starting the next phase.

### Before merging a branch to main

Run `pnpm release:prepare`. It moves `[Unreleased]` under a dated heading for the bumped version, in
`CHANGELOG.md` and/or `site/CHANGELOG.md` (whichever was bumped), and updates the comparison links at the
bottom. Don't hand-edit the headings or links. The `Release check` CI job fails until this is done, so a
bumped version can't merge without its notes.

### Releasing (automatic, on merge)

Merging to `main` is the release. `.github/workflows/release.yml` runs on every push to `main` and, for
each target in `.github/releases.json` whose version has no tag yet, runs the checks, then:
- **library** (`package.json` → `v{version}`): builds, publishes to npm (`NPM_TOKEN`), tags the merge
  commit and creates the GitHub Release from the version's `CHANGELOG.md` section
- **site** (`site/package.json` → `site-v{version}`): tags the merge commit and creates a GitHub Release
  (not marked latest) from `site/CHANGELOG.md`

Never push version tags by hand: CI makes them. A merge without a version bump releases nothing.
`pnpm release:status` shows what's tagged and what will release. Details: `docs/releasing.md`.

---

## The documentation site (`site/`)

`site/` is a private pnpm workspace package that builds **workshop.achery.dev**: Vite + React, prerendered
to static HTML, served by nginx in a Docker image (same pipeline as the product sites). It is never
published to npm and isn't in the package's `files`.

- **Renders the library from source.** `site/vite.config.ts` aliases `achery-ui` → `../src` and runs the
  vanilla-extract plugin, so a docs change ships with the code it describes.
- **Routing:** TanStack Router, code-based (`site/src/router.tsx`): the shell is the root route and pages
  render in its `Outlet`. A new fixed page goes in `PAGES` (`site/src/pages.ts`) and `PAGE_COMPONENTS`
  (`router.tsx`); component pages come from the story registry through `/components/$slug` and
  `/native/$slug`. Every route is still prerendered to static HTML.
- **Component pages are the stories.** Each web component's page renders its `*.stories.tsx`; each React
  Native component's page renders `src/native/components/<Name>.stories.tsx` through react-native-web.
  Native stories stay out of this repo's Storybook (web only; see `.storybook/main.ts`) and out of the npm
  package (`src/native/.npmignore`). A new component needs a story to get a page, and a `COMPONENTS.md`
  section (web) or a row in its React Native table (native) for its API.
- **No duplicated docs.** Pages render the repo's own docs (`src/docs/*.mdx`, stories, token modules,
  `COMPONENTS.md`). Fix content at its source, not in `site/`.
- **Design-system copy:** `site/src/data/design-system-tokens.json` is a verbatim copy of the design system
  artifact's `project/tokens.json` (https://claude.ai/artifact/Nnd1RKUWNmbcdJBkjjzmbF). The site reads only
  its usage notes; values always come from `src/tokens`. Refresh it by re-reading the artifact (it's private,
  so CI can't fetch it). `site/src/foundations/designSystem.test.ts` fails when the two disagree: tell Fred
  which side moved rather than "fixing" either one.
- **Versioning:** `site/package.json` `version` + `site/CHANGELOG.md`, same three-edit rule as the library.
  CI tags site versions `site-v{version}` on merge (see Releasing above); `v{version}` is the library's.
- **Deploy:** `.github/workflows/site-deploy.yml` on push to `main` (checks → image to ghcr.io → Watchtower).
  It never publishes to npm. Setup and tunnel route: `site/DEPLOY.md`.
- **Checks:** `pnpm --filter achery-workshop-site typecheck`, `… test`, `… build`.

---

## Architecture notes

### CSS system
vanilla-extract generates static CSS at build time. All CSS custom properties are declared in `src/theme/vars.css.ts` via `createThemeContract`. Theme switching is done by swapping `data-theme` and `data-accent` attributes on the root element — no JavaScript at runtime.

### Portal inheritance
Modal, Tooltip, and Toast render into `document.body` (outside `[data-achery-root]`). `ThemeProvider` mirrors `data-theme`, `data-accent`, and `data-achery-root` onto `document.documentElement` via `useEffect` so portaled content inherits CSS vars correctly.

### Consumer CSS
Consumers must import `achery-ui/style.css` once at their app entry. This is vanilla-extract's static output — it is not auto-injected.

### file: dependency in achery-example
`../achery-example` uses `"achery-ui": "file:../achery-workshop"` — pnpm symlinks `node_modules/achery-ui` directly to this repo's directory. Consumers always read from `dist/`. Run `pnpm build` (or `build:watch`) here; no reinstall needed in the example app between rebuilds. Restart the example's dev server only if `package.json` exports change.
