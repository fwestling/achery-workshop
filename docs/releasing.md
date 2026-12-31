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

## Expo apps: a version is a release, a fingerprint is a store build

The Achery apps used to make a store build for every version bump (`runtimeVersion: { policy:
'appVersion' }`). On EAS's free plan, with several apps, that runs out of iOS builds, and most bumps are
JS that could have gone over the air. So an app decides the two separately:

- **A version is a release.** Bump it whenever a change deserves release notes. Merging tags it and
  writes the GitHub Release, as above. Nothing is built for it: its JS goes out over the air.
- **A native fingerprint is a store build.** The runtime version is a hash of the app's native inputs
  (`runtimeVersion: { policy: 'fingerprint' }`). When a merge makes a fingerprint that has no store
  build yet, CI builds it. OTA updates reach exactly the builds whose native code matches, whatever
  version they were built at.

One rule ties them together. **A native change still bumps the version, in its own PR:** App Store
Connect won't take a new build for a version that's already live. So an installed app has two versions,
the one it runs (its JS, moved on by every update) and the store build's, and Settings shows both.

### The pieces in an app

| File | What it does |
|---|---|
| `apps/mobile/app.config.ts` | `runtimeVersion: { policy: 'fingerprint' }` |
| `apps/mobile/fingerprint.config.js` | What counts as native, read by everything that works out the runtime version (EAS's builders, `eas update`, CI's plan). Hashes only the `package.json` scripts a build or install runs. Leaves `eas.json` out. Adds native code the fingerprint can't see in `extraSources`: a widget's or share extension's sources, a local module, `plugins/` |
| `.github/workflows/release.yml` | `plan` works out each platform's fingerprint (`expo-updates`' `runtimeversion:resolve`) and asks EAS for a production build with that runtime version (`eas build:list --runtime-version`). Then the jobs run: the checks, the release (tag and notes, as in the library), one `eas build` per platform that has none, and the iOS submit, by build id |
| `.github/workflows/native-check.yml` + `scripts/check-native-changes.mjs` | On PRs: if the version is already tagged and the fingerprint differs from the tag's, fail and ask for a bump. Each commit is fingerprinted with its own `fingerprint.config.js` |
| `.github/workflows/mobile-ota.yml` | `eas update` on every merge that touches the app, after the checks. It no longer waits on the native check: an update can't reach a build with other native code |
| `apps/mobile/eas.json` | `appVersionSource: remote` and `autoIncrement` (EAS hands out build numbers). `APP_VARIANT: production` in the preview and production profiles |
| Settings | The store build (`expo-application`'s `nativeApplicationVersion` and `nativeBuildVersion`) beside the running version |

### Details that matter

- **Each new build is checked against the plan's hash.** If EAS's builder worked out a different runtime
  version, no update from CI would ever reach that build, so the build job fails, with a hint to run
  `eas fingerprint:compare`. The Mac, EAS's builders and Linux CI agree when the inputs agree: Detent's
  iOS hash matched on all three.
- **`APP_VARIANT` must not leak in.** A dev `APP_VARIANT=development` in a shell or `.env` changes the app
  config (name, icons), so a local build's checkout and its build copy hash differently and EAS stops with
  "runtime version mismatch". Setting it in the build profiles fixes that.
- **`sourceSkips` replaces the default set**, so OR it in:
  `DEFAULT_SOURCE_SKIPS | SourceSkips.PackageJsonScriptsAll`.
- **An extension's JS never takes updates.** `expo-share-extension` bundles its JS into the extension and
  leaves `expo-updates` out. List those files in `extraSources`, so changing them makes the store build
  that is the only way they reach anyone (Aperture, Linkage).
- **One job per platform, then the submit.** A platform that fails re-runs on its own, a failed submit
  re-runs without a build, and an Android failure doesn't hold back the iOS submit (`!cancelled()`, with
  the build's result `success` or `failure`). A store build that never happened is retried by the next
  merge, because its fingerprint still has no build.
- **Build both platforms.** Android is built even where it isn't submitted yet (no Google Play key in
  `eas.json`). The first Android build may need `eas credentials -p android` run once, so EAS has a
  keystore.

### Building on a Mac instead of EAS

Out of EAS builds, or want to keep them:

1. Merge with `[skip ci]` in the merge subject.
2. Build and submit from that commit:
   `eas build --platform ios --profile production --local`, then
   `eas submit --platform ios --profile production --path <the .ipa>`.
3. Run the workflow (*Run workflow*: `built_locally: ios`, `commit: <the merge commit>`).

The run releases the version, builds whatever else is missing, and records the local build as a
`built/ios/<fingerprint>` tag, so later merges don't build it again. Its other inputs are `build`
(`auto` builds what's missing; `both`, `ios`, `android` force it; `none`), `submit` and `commit`.
`release.mjs` lists only its targets' tag prefixes, so `built/*` tags don't count as releases.

### Variations

- **Fusee: the release isn't the phone's version.** Its tags are the server, web and site's release.
  The phone takes a release's version only with a native change, so its version is always the release
  its native code came with, and that release's tag is the native check's baseline. Its check also
  fails an untagged phone version that isn't the release's, which would otherwise never be tagged.
- **Aludel's default branch is `master`.** The template's `branches: [main]` and its "is this commit on
  `main`" check change with it.
- **Version gates.** The control service compares the version the app reports, which is now its JS
  version. `minVersion` still forces out builds without some native code: after a native change they
  get no more updates (every update is made for the new fingerprint), so they stay below the version
  that made it. But `blockedVersions` can't name a store build: once an update reaches it, it reports
  the update's version.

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
   An Expo app releases differently: its store builds follow the native fingerprint, not the version.
   See [Expo apps](#expo-apps-a-version-is-a-release-a-fingerprint-is-a-store-build); Detent is the
   reference.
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
