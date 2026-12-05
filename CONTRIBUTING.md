# Contributing

How changes get from a branch to [robbiejpatterson.com](https://www.robbiejpatterson.com). The same process applies to people and to AI agents.

## Versioning

The site uses [Semantic Versioning](https://semver.org), adapted for a website. The version lives in `package.json`.

| Bump | When | Examples |
| --- | --- | --- |
| **MAJOR** `x.0.0` | A redesign or a rebrand | 2.0.0: the new light design, type, navigation and case-study system |
| **MINOR** `2.x.0` | A new page, case study or feature, or a notable visible change | Adding a fourth case study; a new section on the home page; a new photo filter |
| **PATCH** `2.0.x` | Fixes, copy and content tweaks, performance, dependency bumps | Fixing a broken link; rewording a case study; compressing images; upgrading Next.js within a major |

When a change could be either, pick the bigger bump only if a visitor would notice.

## Branches

- `main` is always deployable. Vercel deploys every push to `main`.
- Work happens on short-lived branches off `main`, named by type:
  - `feat/…` new pages, sections or features
  - `fix/…` bugs
  - `content/…` copy, case studies, images, photos
  - `perf/…` speed and size
  - `chore/…` dependencies, tooling, releases
  - `docs/…` README, CONTRIBUTING, comments
- Agent branches such as `claude/…` are fine.
- Delete the branch after it merges.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org):

```
<type>(optional scope): <what it does, imperative>
```

| Type | For |
| --- | --- |
| `feat` | A new page, section or feature |
| `fix` | A bug fix |
| `content` | Copy, case-study content, images, photos |
| `perf` | Speed, bundle or image size |
| `refactor` | Code changes with no visible change |
| `style` | Visual polish: spacing, colour, type, motion |
| `docs` | README, CONTRIBUTING, comments |
| `ci` | GitHub Actions |
| `chore` | Dependencies, tooling, releases |

- Write it in the imperative ("add", not "added"), lower case, no full stop.
- Keep the subject to 72 characters or fewer.
- Mark a breaking or major change with `!`, e.g. `feat!: redesign the site`.

Examples:

```
feat(work): add the byrobbie case study
fix(nav): keep the quick menu open on resize
content(scopeguard): tighten the outcome section
perf(photography): serve AVIF variants to the grid
chore: bump next to 16.2.2
```

## Pull requests

- One topic per pull request, opened against `main`.
- Pull requests are squash-merged, so **the PR title becomes the commit**. Write it as a Conventional Commit.
- Fill in the [template](.github/pull_request_template.md).
- `npm run check` and `npm run build` must pass locally, and CI must be green.
- Visual changes need before and after screenshots at **390px** and **1440px** wide.
- Add a line under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
- The owner reviews every pull request locally before merging.
- Never commit secrets: no `.env.local`, keys or tokens. `SUPABASE_SERVICE_ROLE_KEY` lives only in `.env.local` and the Vercel project settings. If a secret is ever committed, rotate it at once.

## Releases

Releases are manual and lightweight.

**When to release**

- Major and minor changes get a release each.
- Patch changes can be batched into one release when it suits.

**How to release** (bash, or Git Bash on Windows; `2.1.0` is an example)

1. Prepare a release branch:

   ```bash
   git switch main && git pull
   git switch -c chore/release-2.1.0
   ```

2. In `CHANGELOG.md`, rename `## [Unreleased]` to `## [2.1.0] - YYYY-MM-DD` with today's date. Add a fresh, empty `## [Unreleased]` above it, and update the compare links at the bottom.

3. Bump the version (this edits `package.json` and `package-lock.json` and creates no tag):

   ```bash
   npm version 2.1.0 --no-git-tag-version
   ```

4. Commit, push and open the pull request:

   ```bash
   git add CHANGELOG.md package.json package-lock.json
   git commit -m "chore(release): 2.1.0"
   git push -u origin chore/release-2.1.0
   gh pr create --base main --title "chore(release): 2.1.0" --body "Release 2.1.0. See CHANGELOG.md."
   ```

5. After it is reviewed and squash-merged, tag `main` and publish the release:

   ```bash
   git switch main && git pull
   git tag -a v2.1.0 -m "v2.1.0"
   git push origin v2.1.0
   awk '/^## \[2\.1\.0\]/{f=1;next} /^## \[/{f=0} f' CHANGELOG.md > ../release-notes.md
   gh release create v2.1.0 --verify-tag --title "v2.1.0" --notes-file ../release-notes.md
   ```

   The `awk` line copies the version's section of the changelog into a notes file outside the repo. Edit it first if the release deserves a friendlier write-up.

Version 2.0.0 is already staged in the changelog as `## [2.0.0] - Unreleased`. For that release, replace `Unreleased` with the date in step 2 and skip adding a new heading.

## Rules for AI agents

Agents follow everything above, plus:

- **Dev server:** follow [`.claude/rules/dev-server.md`](.claude/rules/dev-server.md). Start it only with `npm run dev`, run one per worktree, and run `npm run dev:sweep` after browser or build work.
- **No commits without approval.** Never commit, push, tag, merge or create releases unless the owner asks for that step.
- **No bare `git stash`.** The stash is shared across worktrees and sessions. Set work aside with a WIP commit instead.
- **Biome only on touched files:** `npx biome check --write <files you changed>`, never the whole repo.
- **No secrets.** Never read, print or commit `.env` or `.env.local`.
- **Keep the changelog current.** Add your change under `## [Unreleased]` in the same pull request.
