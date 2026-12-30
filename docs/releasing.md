# Releasing: a version bump is the release

Achery repos already carry a version and a changelog for everything they ship. CI reads them: when
`main` has a version with no tag yet, it releases that version, tags the commit it released, and writes
the GitHub Release from the changelog. Nobody pushes tags by hand.

achery-workshop is the reference setup. Other Achery repos copy it (see [Adopting it](#adopting-it-in-another-achery-repo)).

## The flow

1. **On the branch:** bump the version (`package.json`, `site/package.json`, …) and add entries under
   `## [Unreleased]` as usual.
2. **Before merging:** `pnpm release:prepare`. For every target whose version is untagged and has no
   section yet, it moves `[Unreleased]` under `## [<version>] - <today>` and updates the comparison
   links. Commit the result. (`--date=YYYY-MM-DD` to backdate; name targets to do only some:
   `pnpm release:prepare site`.)
3. **Merge.** `release.yml` runs on the push to `main` and releases each untagged target after the checks
   pass. A merge with no bump releases nothing.

`pnpm release:status` shows each target's version and whether it's tagged.

## The pieces

| File | What it does |
|---|---|
| `.github/releases.json` | The targets: where each reads its version, its changelog, its tag prefix, whether it publishes to npm, whether its GitHub Release is marked latest |
| `scripts/release.mjs` | `check`, `status`, `notes <target>`, `prepare`. Plain Node, no dependencies |
| `checks.yml` → `Release check` | Fails a PR whose bumped version has no changelog section, or is lower than the latest tag. Catches the empty-notes release before it happens |
| `release.yml` | On `main`: `check` → `status` → the repo's checks → per target: publish (if `npm`), then `gh release create <tag> --target <merge sha>` |

### Why it's built this way

- **"Untagged" rather than "changed in this commit".** Comparing the version with the tags (not with
  `HEAD~1`) works the same for merge commits, squash merges, several commits in one push and re-runs.
  If a release run fails, the next push to `main` (or *Re-run* / *Run workflow*) picks it up.
- **The tag is made last, by CI, on the commit it built.** The tag can't land on the wrong commit (what
  0.35.0 did), and a tag means the release finished. npm publish skips a version that's already on npm,
  so a run that published but failed to tag can just be re-run.
- **The changelog is promoted on the branch, not by CI.** What merges is exactly what releases, CI never
  commits to `main`, and the PR shows the release notes for review. The `Release check` job is the
  reminder.
- **Tags made with `GITHUB_TOKEN` don't start other workflows**, so everything that has to happen on a
  release happens inside `release.yml`. Don't add `on: push: tags` workflows; add a job to `release.yml`.

## Adopting it in another Achery repo

1. Copy `scripts/release.mjs` unchanged, and the `release:*` scripts from `package.json` (or call
   `node scripts/release.mjs …` directly where there's no root `package.json`).
2. Write `.github/releases.json`: `repo` (`owner/name`, for changelog links) and one entry per thing
   that's versioned:

   ```json
   { "name": "web", "versionFile": "web/package.json", "changelog": "CHANGELOG.md", "tagPrefix": "v", "npm": false, "latest": true }
   ```

   `versionFile` can be a `package.json`, any JSON file with `versionKey` (dotted, e.g. `"expo.version"`
   for `app.json`), a `pyproject.toml`, or a JS/TS config such as Expo's `app.config.ts` (its first
   `version: '…'`). `matchFiles` lists other files that must carry the same version, e.g. an Expo app's
   `package.json` beside its `app.config.ts`: `check` fails when they disagree. Give each target its own `tagPrefix` (`v`, `site-v`,
   `api-v`, `mobile-v`): two targets must never share one.
3. Add the `Release check` job to the repo's PR checks (it needs `fetch-depth: 0` for the tags).
4. Copy `release.yml`: keep `plan` and `checks` (point `checks` at the repo's own checks workflow), and
   write one job per target. Most app targets only need the *Tag and create the GitHub Release* step;
   anything that should happen on a release (an EAS build or submit, a Docker image tagged with the
   version, an npm publish) goes in that target's job, before the tag step.
   An Expo app with `runtimeVersion: { policy: 'appVersion' }` builds on a bump: build → tag → submit,
   so a failed submit can be re-run without a second build, and the tag (the native check's baseline)
   lands only once a build exists. OTA updates keep running from `mobile-ota.yml` with no version change.
   Detent is the reference.
   With npm trusted publishing (OIDC, no `NPM_TOKEN`), keep the workflow file named `release.yml` and the
   job's `environment: release`, since npmjs.com is bound to both. The job also needs `id-token: write` and
   npm 11.5.1 or newer, and has to publish with `npm publish`, not pnpm. `achery-specs` and `achery-control`
   both work this way.
5. Before the first merge, make sure every target's current version is either tagged or has a changelog
   section, or the first run fails `check`: `node scripts/release.mjs check` tells you which.
6. Replace "tag it after merging" in the repo's `CLAUDE.md` with "run `pnpm release:prepare` before
   merging".

Requirements: *Settings → Actions → General → Workflow permissions* allows writing (the jobs ask for
`contents: write`), and an npm-publishing target has `NPM_TOKEN` in its `release` environment.
