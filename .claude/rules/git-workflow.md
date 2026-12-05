# Git workflow

The full process is in `CONTRIBUTING.md` (versioning, branches, commits, pull requests, releases). The musts:

- Never commit, push, tag, merge or create a release unless Robbie asks for that step.
- Never use bare `git stash`. The stash is shared across worktrees; use a WIP commit instead.
- Branch off `main` as `feat/`, `fix/`, `content/`, `perf/`, `chore/` or `docs/` (agent branches like `claude/…` are fine).
- Commit messages and PR titles are Conventional Commits: imperative, 72 characters or fewer, `!` for major changes.
- One topic per pull request. Fill in `.github/pull_request_template.md`.
- `npm run check` and `npm run build` must pass. Run `npx biome check --write` only on files you touched.
- Visual changes need before and after screenshots at 390px and 1440px.
- Add a line under `## [Unreleased]` in `CHANGELOG.md` with every change.
- Never read, print or commit `.env` or `.env.local`.
- Follow `.claude/rules/dev-server.md` for any dev server, browser or build work.
