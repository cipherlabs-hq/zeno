# Releasing Zeno

How a release is made and how the site is hosted.

## What gets released

Four packages, always together and always with the same version number:

| Package           | Depends on |
| ----------------- | ---------- |
| `@usezeno/tokens` | nothing    |
| `@usezeno/fonts`  | nothing    |
| `@usezeno/icons`  | nothing    |
| `@usezeno/styles` | nothing    |

They are a Changesets "fixed" group (`.changeset/config.json`), so one bump
moves all four. The documentation site is never published to npm.

`@usezeno/core`, `react`, `vue`, `svelte` and `composables` were published up
to 0.2.0 and removed from the repository in 0.3.0. Their names stay on npm,
deprecated. [deprecations-0.3.md](./deprecations-0.3.md) has the notes.

## How a release works

1. A pull request that changes a package adds a changeset (`pnpm changeset`):
   a small Markdown file that says what changed, for the people who use the
   packages.
2. When changesets are on `main`, the `Release` workflow
   (`.github/workflows/release.yml`) opens or updates a pull request called
   "Version packages". It runs `pnpm release:version`, which is
   `changeset version` followed by `scripts/release-changelog.mjs`. Together
   they set the new version in each package, write each package's
   `CHANGELOG.md`, add one dated entry to the root `CHANGELOG.md`, and delete
   the changesets.
3. The pull request is opened with the release app's token, so `CI` runs on
   it. If it was opened with the default token, GitHub starts no workflow:
   run `CI` by hand on the "Version packages" branch (Actions, CI, Run
   workflow), or approve the held run.
4. Merging that pull request leaves no changesets on `main` and package
   versions that are not on npm. The workflow then:
   - `pack`: installs, builds, runs `typecheck`, `test` and `release:check`,
     and packs the tarballs
   - `publish`: waits for the maintainer to approve it, then publishes those
     tarballs to npm, pushes one tag per package
     (`@usezeno/styles@0.3.0`) and creates the GitHub Releases
5. The site's Releases page is built from the root `CHANGELOG.md`, so the same
   merge updates it when Cloudflare Pages rebuilds the site.

The `publish` job is the only one that can ask GitHub for an identity token,
and it never runs a build. There is no npm token in the repository: npm
accepts the publish because each package's trusted publisher is this
repository and this workflow file (npmjs.com, the package, Settings, Trusted
publishing: organisation `cipherlabs-hq`, repository `zeno`, workflow
`release.yml`, environment `npm`, "Allow npm publish" ticked).

The `npm` environment is a GitHub setting (Settings, Environments, `npm`):

- Deployment branches: `main` only.
- Required reviewers: the maintainer. "Prevent self-review" is off, because
  the maintainer also merges.

So the `publish` job waits, and nothing reaches npm, until the maintainer
opens the run (Actions, Release) and approves it.

## Before merging "Version packages"

- Read its diff: the versions, and the changelog entry people will see.
- Every changeset that should be in the release is on `main`. A breaking
  release in particular should go out whole.
- `CI` is green on it.

## After a release

```bash
node scripts/try-install.mjs --version 0.3.0
```

It installs the four packages from npm into a new project outside the
repository, type-checks a React file against the shipped types, and loads a
page with the stylesheet in Chromium. Also look at each package page on
npmjs.com for the provenance badge, at the tags, and at the GitHub Releases.

`pnpm release:check` (`scripts/check-packages.mjs`) runs before every
release and in CI: it packs each package and fails if a tarball carries
tests, secrets or `node_modules`, or if an export points at a missing file.
`node scripts/try-install.mjs --tarballs <dir>` runs the install check on
tarballs from `pnpm release:check --keep <dir>` before anything is on npm.

## The changelog

- Root `CHANGELOG.md`: one entry per release, written by
  `pnpm release:version`. Do not edit it by hand.
- `packages/*/CHANGELOG.md`: written by Changesets.
- The date in the root changelog is the day the "Version packages" pull
  request was last updated, in UTC. If it is merged on a later day, the date
  is that much early. Push to `main` or re-run the workflow to refresh it.
- The site reads the changelog, not npm, so if a publish fails after the
  merge the site says the version is out when it is not.

## The site on Cloudflare Pages

The site is the Docusaurus project in `apps/zeno-docs`. Cloudflare Pages
builds and publishes it on every push to `main`: merging a pull request is a
deploy of the site. The Pages project is
called `usezeno`, so its own address is `usezeno.pages.dev`, and its custom
domain is `usezeno.dev`. It is connected to the GitHub repository
with these settings, and it builds with them. A pull request gets a preview
address from Pages.

| Setting                | Value                                          |
| ---------------------- | ---------------------------------------------- |
| Production branch      | `main`                                         |
| Framework preset       | None                                           |
| Root directory         | the repository root (leave it empty)           |
| Build command          | `pnpm docs:build`                              |
| Build output directory | `apps/zeno-docs/build`                         |
| Node.js                | 22, read from `.nvmrc`. Or set `NODE_VERSION`. |
| Environment variable   | `PNPM_VERSION` = `10.12.1`                     |

`pnpm docs:build` builds `@usezeno/tokens` and `@usezeno/styles`, generates
the token tables and the Releases page, builds the site, and then checks the
built pages against `_headers`.

The root directory has to be the repository root: the site depends on two
workspace packages and the lockfile is at the root.

Pages installs the dependencies with pnpm by itself: no install command and
no `SKIP_DEPENDENCY_INSTALL` are set.

### Headers

`apps/zeno-docs/static/_headers` is copied into the build and read by Pages.
It sets a content security policy, the usual security headers, long caching
for the hashed files in `/assets/`, and `noindex` on `*.pages.dev` addresses
so that only `usezeno.dev` is indexed.

- The policy allows one inline script by its hash: the small script
  Docusaurus puts at the top of every page to set the theme before the page
  is drawn. `scripts/check-headers.mjs` runs at the end of every site build
  and fails when the hash no longer matches, when a page loads something from
  another origin, or when a required header is missing. It prints the new
  hash to put in `_headers`.
- Inline `style` attributes are allowed (`style-src 'unsafe-inline'`).
  Docusaurus and the live examples use them.
- Anything loaded from another origin is blocked. That includes Cloudflare
  Web Analytics. Change the policy before turning on a service like that.
- `Strict-Transport-Security` is set for one year, without
  `includeSubDomains`.
- The policy was tried in Chromium by adding the headers to a local preview
  (`apps/zeno-docs/scripts/preview-screenshots.mjs`). On 2026-11-11 the
  headers were read as Cloudflare serves them on both addresses, and an
  element page on `usezeno.pages.dev` loaded in Chromium with nothing in the
  console. Firefox and Safari have not been tried.
- Cloudflare puts its own "content signals" text at the top of
  `/robots.txt` on `zeno.thecipherlabs.com`. It is a setting of the
  `thecipherlabs.com` zone, not a file in this repository.

No `_redirects` file is used. Pages serves `/styles` from `styles.html` and
Docusaurus writes `404.html`. The element pages of 0.2 (`/elements/...`,
`/frameworks`, `/using-the-elements`) were removed with the elements and now
answer 404.

### The old address

The site was at `zeno.thecipherlabs.com` until December 2026. Packages up to
0.7.0 name that address as their home page on npm, so it has to keep
working. It stays a custom domain of the Pages project, and a redirect rule in
the `thecipherlabs.com` zone sends each path to the same path on
`usezeno.dev`. The rule is a Cloudflare setting, not a file in this
repository: `_redirects` cannot match on a host name.

## If a release goes wrong

- **The publish failed part of the way.** Re-run the `Release` workflow.
  Changesets only publishes versions that are not on npm yet, so the re-run
  should pick up the rest. This has not been tried.
- **A bad version is on npm.** Do not unpublish. Run
  `npm deprecate @usezeno/<name>@<version> "<reason>"` for each package and
  release a fix as the next patch.
