# Zeno

Design tokens, fonts, icons and a stylesheet for native HTML. No components, no behaviour code.
Setup, commands and how to make a change are in [CONTRIBUTING.md](./CONTRIBUTING.md).

| To                                   | Read                                          |
| ------------------------------------ | --------------------------------------------- |
| Know what belongs in Zeno            | `docs/PRODUCT.md`                             |
| Know how it should look and read     | `docs/DESIGN.md`                              |
| Know what a change could put at risk | `docs/threat-model.md`                        |
| Check that a change works            | the `verify` skill (`.claude/skills/verify/`) |
| Know what a review looks for         | `REVIEW.md`                                   |

```bash
pnpm install && pnpm build
pnpm docs:dev --no-open      # http://localhost:3000
pnpm test && pnpm typecheck && pnpm lint && pnpm format:check
```

- **This repository is public.** Nothing private in code, commits, pull requests or screenshots.
- **Merging deploys.** A merge to `main` publishes the site, and merging "Version packages" publishes to
  npm. Agents open pull requests; a maintainer merges.
- A change to a package needs a changeset (`pnpm changeset`). Never edit `CHANGELOG.md` by hand.
- Look at the change in light and dark, from 390 to 1440 px, before saying it works.
- No AI attribution in commits or pull requests.
