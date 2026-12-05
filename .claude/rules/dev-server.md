# Dev server

On 2026-12-04 leaked Turbopack workers (`.next\dev\build\postcss.js`) hit 3,800 node processes and froze Robbie's PC. These rules keep that from happening again.

## Starting it

- Start the server only with `npm run dev` (add `-- -p <port>` for a port). It goes through `scripts/dev.mjs`, which clears orphaned workers, checks every 10s, and on a runaway kills the server, deletes `.next/dev` and restarts it.
- Never run `next dev`, `npx next dev`, `next start` or a Playwright `webServer` directly.
- Run one dev server per worktree. Check with the browser preview list or by requesting the port before starting another.
- In Claude Code, start it with `run_in_background` and stop it with TaskStop.

## Cleaning up

- After browser, capture or build work, run `npm run dev:sweep`. It kills orphaned workers only.
- If a page hangs on "Compiling" while the node count climbs, the Turbopack cache is damaged. Stop the server, delete `.next`, and start again.
- Never kill node by image name (`taskkill /IM node.exe`). That kills Claude Code and other sessions. Kill by PID or by command-line match.

## Don't

- Don't enable `experimental.turbopackPluginRuntimeStrategy: "workerThreads"`. In Next 16.2.1 it broke Tailwind `@import` resolution and crashed V8.
- Don't `@import` local CSS from `globals.css`. Import it in `app/layout.tsx`, because Tailwind resolved it against the wrong folder.
