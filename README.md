# Robbie Patterson — Portfolio

[![CI](https://github.com/phntmcc/rjp-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/phntmcc/rjp-portfolio/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/live-robbiejpatterson.com-141414)](https://www.robbiejpatterson.com)

![The portfolio home page on desktop and phone](docs/screenshots/hero.webp)

The portfolio of Robbie Patterson, a UX/UI and brand designer in Toronto. Live at **[robbiejpatterson.com](https://www.robbiejpatterson.com)**.

Open to full-time UX/UI and brand design roles, in Toronto or remote. Say hi at [robbie@robbiejpatterson.com](mailto:robbie@robbiejpatterson.com).

## What's inside

- **Home**: a short intro, the work as cards, and a way to get in touch.
- **Case studies**: each card opens into a full case study, from the problem and the calls made to what happened once it was live.
  - **byrobbie**: a web design studio that builds your site before you pay.
  - **ScopeGuard**: scope changes, documented before they become disputes.
  - **Tiger's Den Gym**: a local gym nobody could find, put on the map for free.
- **Photography**: shot between flights, road trips and everyday detours, filterable by place.
- **Resume**: experience, education and skills, with a PDF to download.

## Gallery

<p>
  <img src="docs/screenshots/home-desktop.webp" alt="Home on desktop" width="74.5%">
  <img src="docs/screenshots/home-phone.webp" alt="Home on a phone" width="21.5%">
</p>
<p>
  <img src="docs/screenshots/byrobbie-desktop.webp" alt="The byrobbie case study on desktop" width="74.5%">
  <img src="docs/screenshots/byrobbie-phone.webp" alt="The byrobbie case study on a phone" width="21.5%">
</p>
<p>
  <img src="docs/screenshots/scopeguard-desktop.webp" alt="The ScopeGuard case study on desktop" width="74.5%">
  <img src="docs/screenshots/scopeguard-phone.webp" alt="The ScopeGuard case study on a phone" width="21.5%">
</p>
<p>
  <img src="docs/screenshots/tigers-den-desktop.webp" alt="The Tiger's Den case study on desktop" width="74.5%">
  <img src="docs/screenshots/tigers-den-phone.webp" alt="The Tiger's Den case study on a phone" width="21.5%">
</p>
<p>
  <img src="docs/screenshots/photography-desktop.webp" alt="Photography on desktop" width="74.5%">
  <img src="docs/screenshots/photography-phone.webp" alt="Photography on a phone" width="21.5%">
</p>
<p>
  <img src="docs/screenshots/resume-desktop.webp" alt="The resume on desktop" width="74.5%">
  <img src="docs/screenshots/resume-phone.webp" alt="The resume on a phone" width="21.5%">
</p>

More in [`docs/screenshots`](docs/screenshots).

## Details worth noticing

- **Page transitions.** A work card morphs into its case study and back (View Transitions API). Every other page sinks and fades.
- **The opening loader.** On the first visit of a session, the RP mark assembles itself, fills with the accent and flies into the nav. It plays once and never under reduced motion.
- **Print-style photography.** A masonry grid laid out on the server, and a cream viewer that shows each photo with its frame number, place, month and camera settings from its EXIF.
- **Case-study entrances.** Each case study's collage of screens and prints opens out from the title, and the pieces lean away from the cursor.
- **Small things.** A quick menu on `/` or Ctrl/Cmd+K, a reading-progress line in the nav, and stickers you can fling around.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4
- Supabase (photo storage and database)
- Lenis for smooth scrolling, sharp for image variants
- Biome and ESLint
- Vercel (hosting and analytics), GitHub Actions (CI)

## Local development

Requires Node 22 (the version CI uses).

```bash
npm install
cp .env.example .env.local   # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Fill in `.env.local`. Never commit it.

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `SUPABASE_ADMIN_EMAILS` (server only)
- `SUPABASE_PHOTOS_BUCKET` (optional, defaults to `photos`)
- `CRON_SECRET` (server only, Vercel Cron auth for the daily upload cleanup)

For a fresh Supabase project, run the SQL files in [`supabase/sql`](supabase/sql) in order.

`npm run dev` starts Next through a small guard ([`scripts/dev.mjs`](scripts/dev.mjs)) that clears stray Turbopack workers. `npm run dev:sweep` cleans up after a session.

Before opening a pull request:

```bash
npm run check   # Biome and TypeScript
npm run build   # production build
```

## Project structure

```
app/            Routes, metadata, and the admin photo API
components/     UI by area: home, work, case-study, photography, resume, nav, motion
content/        All site copy and case-study content, as typed data
hooks/          Shared React hooks
lib/            Supabase clients, the photo pipeline, shared helpers
public/         Images and the resume PDF
scripts/        The dev-server guard and a photo-variant backfill
supabase/sql/   Database migrations
docs/           README screenshots and the social preview image
```

## Contributing and releases

- [CONTRIBUTING.md](CONTRIBUTING.md): versioning, branches, commits, pull requests and releases.
- [CHANGELOG.md](CHANGELOG.md): what changed in each version.

## Rights

The source is public so you can see how the site is built. It has no open-source license, so please ask before reusing it.

The content is © Robbie Patterson, all rights reserved. That covers the writing, the photography, the Robbie Patterson brand, and the case-study material. Client names and logos belong to their owners.
