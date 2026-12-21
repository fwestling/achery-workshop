# Help docs, tours and in-app help — Achery apps

How every Achery app explains itself. When asked to **"implement Achery
support/help docs and tours"** (or "the help kit"), this is what it means:
a help centre on the app's site, a skippable first-run tour, a help button on
every main screen, and a few inline touches at the moments people get
confused. Every app is different, so the checklist adapts — the principles
don't.

Reference implementation: **Detent** (`../detent`), shipped in 0.9.0. Paths
to its pieces are at the end.

---

## Why

Achery apps keep their screens quiet on purpose. That's only fair to people
if the model behind the screens is easy to find. The aim is that someone can
understand *how the app thinks* before the first surprise, and get help in
one tap at the moment of confusion — without the UI growing permanent
clutter to explain itself.

## Principles

1. **Explain the model, not the buttons.** People can find buttons. What
   they can't see is the rule underneath ("everything has a date", "bumps
   grow", "nothing is dropped quietly"). Docs and tours lead with that.
2. **Help is one tap away, from every main screen.** A `?` in each tab's
   header, opening help *for the screen you're on*. Not buried in Settings.
3. **One source of copy.** Help pages are markdown in the app's repo,
   published by its site. The app links to them by slug; a test fails if a
   slug the app uses has no page. The tour's wording matches the docs.
4. **Specs first, and docs trace to specs.** The tour and in-app help are
   capabilities with criteria like anything else. Every behaviour a help page
   describes comes from a shipped spec, with the criterion IDs in `<!-- -->`
   comments so copy can be kept in step. If a doc and the app disagree, one
   of them is a bug.
5. **The tour only explains.** It asks for nothing (no account, no settings,
   no first task), can be skipped from every card, and never comes back
   uninvited. It can always be taken again.
6. **Short.** Five to seven cards. One idea per card. If it needs more, the
   help centre is where it goes.
7. **Cards, not coach marks.** Spotlights pointing at live controls break
   whenever layout changes, across tabs, sizes and states. Cards with a small
   illustration of the control are robust and still clear.
8. **Inline help is for surprises, not features.** Add it only where people
   would otherwise think something is broken: a thing that left the screen
   ("Bumped to Thursday", "Saved to Ideas"), or a thing that won't go away
   ("Overdue tasks stay until you deal with them"). One-off tips are
   dismissed forever. Never a tooltip on every control — settings already
   explain themselves in a caption under each option.
9. **Offline-first still holds.** The tour and inline help work offline and
   signed out. The web docs may not, and that's an accepted non-goal; the
   offline pieces cover the essentials.
10. **Accessible by default.** Confirmations are announced to VoiceOver
    (not just shown), tour cards read in order with their position ("2 of
    6"), every control is 44pt, illustrations have a one-sentence label.
11. **Counts only.** If the app has analytics, the tour reports started /
    completed / skipped-on-card-N, behind the usual consent. Never content.

---

## The checklist

Work through it in this order: specs, then site, then app. Tick off or
consciously skip (with a reason) each item.

### 1. Specs

- [ ] Read the app's first-run journey. Most say "no tutorial" as a
      non-goal: raise the conflict, and rewrite it to "nothing that must be
      completed or that asks for anything". Update its prompt-count
      criterion to include the tour.
- [ ] Draft `capabilities/help/product-tour.md` (prefix `TOUR`) and
      `capabilities/help/in-app-help.md` (prefix `HELP`) from the criteria
      below, adapted to the app. Present them for approval before code.
- [ ] Non-goals in both: coach marks, interactive steps, re-showing the tour
      after updates, offline copies of the docs, chat/search/ticketing in
      the app, tooltips everywhere.

**Tour criteria to adapt:** opens on first run, after any mandatory prompt
(consent) is answered, never on top of it · doesn't open for people who
already have data when the version first runs · N cards in a fixed order
(list them) · position and Skip on every card, Back from the second, a final
"Get started" · finished or skipped = seen, stored on device, never auto-opens
again · replayable from the help sheet and Settings, starting at card 1 ·
works offline and signed out · VoiceOver order and 44pt · analytics events.

**Help criteria to adapt:** `?` in each main tab's header · sheet with *Help
with this screen*, *All help topics*, *Take the tour*, *Contact support* ·
screen → topic map (including sub-sections) · in-app browser sheet, falling
back to the system browser · a Help section in Settings above Support ·
confirmations for things that leave the screen · one-off tips for
"looks broken" moments · the first-time empty state offers the tour.

### 2. Help centre (the app's site)

- [ ] `/help` index: a one-paragraph lead ("the screens are quiet on purpose;
      start with *How X works*; tap `?` in the app"), then topics in groups,
      each with a one-line summary.
- [ ] One page per topic, one markdown file each (`docs/marketing/help/<slug>.md`),
      with a topic list beside the page on wide screens and previous/next
      links below.
- [ ] Topics every app needs:
  - **How \<App\> works** — the model: the core rule, the core objects and
    how they relate, what happens over time, why the UI is minimal, where
    data lives, and a glossary table of the app's own words.
  - **Getting started** — first open (prompts, the tour), the tabs, where the
    `?` is, the first useful action.
  - **One page per main screen** — so the app's "Help with this screen" has
    somewhere to land. Include what colours, badges and labels mean.
  - **One page per non-obvious mechanic** — with a worked example (a table of
    days and outcomes beats a paragraph).
  - **Settings**, **Sync / account** (if any), **Privacy** (short, linking the
    policy).
  - **Troubleshooting** — headed by the symptoms people actually report
    ("A task I added has gone", "X is still there", "Reminders aren't
    arriving"), each with the cause and the fix, ending in how to contact
    support.
- [ ] Topic order and summaries in one TS file (Detent: `apps/site/src/help.ts`).
- [ ] Links between docs are relative `.md` paths, rewritten at build time and
      resolved from the linking file's folder.
- [ ] Tests: every help file is listed exactly once; every internal link and
      `#anchor` resolves; no preamble or `<!-- -->` notes leak into output;
      every page prerenders with its own title and description.
- [ ] If an older single-page guide existed: 301 it to `/help` and map its old
      `#anchors` to the topic that now covers each.
- [ ] Each file starts with a reviewer preamble ending at the first `---`
      (what URL it publishes at, that spec IDs are in comments, which app
      version the names match).

### 3. In the app

- [ ] `src/help/topics.ts` — base URL, the topic slug union, `helpUrl(topic,
      anchor?)`, and the screen → topic map. A logic test reads the docs
      folder and fails if a slug or anchor the app uses doesn't exist.
- [ ] `openHelpPage(url)` — `expo-web-browser` page sheet, falling back to
      `Linking.openURL`. Check the module is already in the native build
      before relying on it over the air.
- [ ] `HelpButton` — 44pt `help` glyph labelled "Help", in each main
      header; opens an achery-ui `BottomSheet` with `SheetRow`s. "Contact
      support" reuses the app's support-code mailto.
- [ ] Settings › Help — *Help topics* and *Take the tour*, above Support.
- [ ] Tour — content as plain data (title, body, glyph, illustration kind) in
      its own file; a provider at the root that holds the open state, exposes
      `startTour(trigger)`, and decides first-run display once consent is
      loaded and answered. The seen flag lives in background-safe storage
      (the app's SQLite `kv`, not the keychain). Uses achery-ui `Modal`,
      `dismissible={false}`.
- [ ] Two native modals can't present at once on iOS: when the help sheet
      opens the tour, close the sheet and open the tour after its animation.
- [ ] Confirmations — a small provider in the tab layout that shows one line
      just above the tab bar (measure the bar), announces it with
      `AccessibilityInfo.announceForAccessibility`, and hides it from the
      swipe order so it isn't read twice. Wording is a pure function, tested.
- [ ] One-off tips — a `useTip(key)` hook over the same `kv` store; the tip
      has *Learn more* (opens the topic, dismisses) and a 44pt dismiss.
- [ ] First-time empty state offers *Take the tour*.
- [ ] Contexts default to no-ops outside their providers, so screens still
      render alone in tests.

### 4. Tests

- [ ] Logic (Vitest): notice wording, tour card order, topic slugs and
      anchors exist on the site.
- [ ] Screens (Jest, from the root layout for the tour): the tour waits for
      consent; card positions, Back, Skip, Get started; seen flag written and
      respected on relaunch; existing data suppresses it; replay from the
      sheet, Settings and the empty state starts at card 1; each screen's
      help opens the right URL; browser fallback; confirmations appear; the
      tip dismisses for good.
- [ ] Update the existing first-run launch test to pass through the tour.
- [ ] Tag every test with its `@spec` IDs; `achery-specs write`, then
      `check`.

### 5. Release

- [ ] **Don't publish the help centre before the app ships.** The pages
      describe the `?` button, the tour and the confirmations. If the site
      deploys on merge, merge them together.
- [ ] Check the native-change guard: the kit should be JS-only if the
      browser module is already in the build.
- [ ] Changelog entries for the site and the app; README pointer to where
      the help copy lives.

---

## Writing the copy

- Second person, plain words, short paragraphs. UI names in **bold**,
  exactly as they appear in the app (`More › Settings › Help`).
- Lead each page with what the thing is *for*, then how it works.
- Tables for sequences, defaults and "you type → app reads".
- Answer "where did it go?" and "why is it still here?" explicitly. They are
  the questions minimal UIs create.
- Don't promise anything the specs don't say. Put the criterion IDs in a
  comment after the sentence that relies on them.
- The tour is the docs' "How \<App\> works" page in six sentences. Last card:
  where help is, and the first action to take.

---

## Detent, for reference

| Piece | Path |
|---|---|
| Specs | `specs/capabilities/help/product-tour.md`, `in-app-help.md`, `specs/journeys/first-run.md` |
| Help copy | `docs/marketing/help/*.md` |
| Site: topics, pages, links | `apps/site/src/help.ts`, `pages/Help.tsx`, `content.ts`, `nginx.conf` (`/guide` redirect) |
| App: help module | `apps/mobile/src/help/` — `topics.ts`, `openHelp.ts`, `HelpButton.tsx`, `TourProvider.tsx`, `tourContent.ts`, `Notice.tsx`, `notices.ts`, `tips.ts`, `OverdueTip.tsx` |
| Tests | `apps/mobile/src/help/help.test.ts`, `src/screens/help.test.tsx`, `src/screens/tour.test.tsx`, `apps/site/src/content.test.ts` |

## Upstream candidates (achery-ui/native)

Detent built these locally; the second app to need them should move them
here:

- **Toast** needs a `bottomOffset` (it sits over a tab bar today) and should
  announce itself to VoiceOver. Detent's `Notice.tsx` is the workaround.
- **Tour** — a `Modal`-based card sequence with position, Back / Skip / Next
  and an illustration slot.
- **HelpButton** — the header `?` plus its sheet, given a topic URL and a
  support action.
