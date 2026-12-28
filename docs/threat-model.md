# Threat model

What a change to Zeno could put at risk. To report a problem, use [SECURITY.md](../SECURITY.md), not
an issue.

Zeno has no accounts and no user data. Its one server is the connector at `/mcp` on the site, which only reads the site's own documentation. What it has is other people's builds: a bad release
runs in every application that installs it.

| Risk                                      | What stops it                                                                                                                                                                                      |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Someone publishes a package as Zeno       | npm trusted publishing: no npm token exists, and only the `publish` job in `release.yml` can ask for an identity. It never runs a build. It runs from `main` only, once the maintainer approves it |
| A dependency or an action is taken over   | A frozen lockfile, actions pinned to a commit, read-only permissions in CI                                                                                                                         |
| A pull request changes how releases work  | The maintainer reads every change to `.github/`, `scripts/`, `.changeset/config.json` and a package's `scripts`                                                                                    |
| A tarball carries a secret or stray files | `pnpm release:check` fails on them                                                                                                                                                                 |
| Text becomes markup in an application     | `svgFor` escapes the label. New code that builds markup escapes what it is given                                                                                                                   |
| The site runs someone else's script       | The content security policy in `_headers` allows this site only, plus one inline script by hash                                                                                                    |
| Someone sends the connector bad input     | It takes 200 KB at most, limits what it answers, runs nothing it is sent, stores nothing and calls no other host                                                                                   |

## Rules for a change

- No install scripts in a published package, and no request to another host from the packages or the
  site.
- A new dependency needs a reason in the pull request. The packages have no runtime dependency on
  each other.
- Don't widen a workflow's permissions or run a pull request's text in a shell.
- This repository is public. Nothing private goes in code, fixtures, screenshots, commits or pull
  requests.

## Accepted: not a finding

- `style-src 'unsafe-inline'` on the site. Docusaurus and the token samples use style attributes.
- `dangerouslySetInnerHTML` in the site's example component. The HTML is written in this repository.
- An application can override any Zeno rule or token. That is the design.
