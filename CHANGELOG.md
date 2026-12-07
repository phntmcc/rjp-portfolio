# Changelog

Notable changes to [robbiejpatterson.com](https://www.robbiejpatterson.com). The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the site uses [Semantic Versioning](https://semver.org) as described in [CONTRIBUTING.md](CONTRIBUTING.md#versioning).

## [Unreleased]

## [2.1.0] - 2026-12-07

### Added

- An About page: a short career story, how I work, and life off the clock, from a Toronto to Austin road trip to an F1 reaction game.

## [2.0.2] - 2026-12-05

### Changed

- The KPDI contract now runs to Present on the resume page and the resume PDF, and its card on the resume page is orange to match KPDI's brand.

## [2.0.1] - 2026-12-05

### Fixed

- Link previews now show 2.0 share cards for the home, each case study, photography and the resume, in place of the old 1.0 image.

## [2.0.0] - 2026-12-04

A full redesign: a new light visual system, a new home, a third case study, and a rebuilt case-study, photography and resume experience.

### Added

- The **byrobbie** case study, alongside ScopeGuard and Tiger's Den.
- A new home page: an intro whose cycling word (brands, products, websites) links to each case study, the work as cards, and a closing call to say hi with a contact modal and copy-email button.
- Card-to-page morph transitions from the work cards into each case study and photography, and a sink-and-fade transition between every other page.
- An opening loader on the first visit of a session, where the RP mark assembles and flies into the nav.
- A quick menu on `/` or Ctrl/Cmd+K, with a single-letter shortcut for every row.
- A new case-study system: a collage stage that opens out from the title, at-a-glance numbers, sections for flows, states, identity and details, a section rail on wide screens, image rails with a lightbox, and a next-project card.
- A print-style photo viewer with frame number, place, month and camera settings from EXIF, plus place filters on the photography page.
- A redesigned resume with experience, education and skills.
- A custom 404 page, an Apple touch icon, and smooth scrolling.
- Throwable stickers and decorative pieces across the site.
- Photo uploads in the admin go straight to storage, so large camera files are no longer limited by the server's request size.
- A redesigned admin upload page, "Darkroom": a drop zone, place tagging per batch or per photo, a contact sheet of print cards with camera settings and live status, and plain-language errors.
- A daily cleanup job for abandoned uploads (Vercel Cron).
- SECURITY.md, with how to report a vulnerability.
- A dev-server guard (`npm run dev`) that clears stray build workers.
- CONTRIBUTING.md, this changelog, a pull request template and a new README.

### Changed

- A new light visual system on a cream ground, with a pastel for each case study, replacing the dark theme.
- New type: Bricolage Grotesque, Instrument Sans and Geist Mono, replacing Geist and Playfair Display.
- A new frosted navigation pill with a sliding active state and a reading-progress line.
- Rewritten ScopeGuard and Tiger's Den case studies, and refreshed copy across the site.
- A redesigned Work page (`/projects`).
- The canonical address is now `https://www.robbiejpatterson.com`.
- CI now runs on Node 22 and checks formatting with Biome.
- Next.js 16.5 and sharp 0.35.

### Removed

- The bento-grid home page and its cards, including the Google Maps location card.
- The dock navigation and the old command menu.
- The previous case-study, project-showcase and resume components.
- Large legacy PNG project images, replaced by WebP.

### Security

- Photo GPS location is no longer read or stored, and published images carry no camera metadata.
- Original camera files are never uploaded; every photo is re-encoded in the browser first.
- Uploads are size-checked and verified as JPEG before any decoding.
- Admin sign-in no longer reveals which emails are allowed or creates accounts, and access is decided on the server.
- Tighter database and storage policies (`supabase/sql/003_security_hardening.sql`), security headers, and generic error messages.

### Performance

- Lighthouse mobile performance is 98–100 on every page, up from 82–95. Desktop is 100.
- Lighthouse Best Practices is 100.
- The repo's `public/` folder went from 54MB to 15MB.
- The home page sends 440KB less.
- Home and `/projects` are statically generated, revalidated hourly and after each photo upload.

## [1.0.0] - 2026-10-21

The first version of the site. It launched on 2026-03-22; this entry covers it as it stood on `main` on 2026-10-21.

- A dark, bento-grid home page with a hero, latest project, location, photo, toolkit and contact cards.
- Dock navigation with an active-page indicator, and a command menu.
- Case studies for ScopeGuard and Tiger's Den.
- A photography gallery backed by Supabase, with pre-generated AVIF sizes and an admin upload page.
- A resume page and a downloadable PDF.
- A privacy page for phntm OS.
- Open Graph images, Vercel Analytics, and CI for lint, types and build.

[Unreleased]: https://github.com/phntmcc/rjp-portfolio/compare/v2.1.0...HEAD
[2.1.0]: https://github.com/phntmcc/rjp-portfolio/compare/v2.0.2...v2.1.0
[2.0.2]: https://github.com/phntmcc/rjp-portfolio/compare/v2.0.1...v2.0.2
[2.0.1]: https://github.com/phntmcc/rjp-portfolio/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/phntmcc/rjp-portfolio/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/phntmcc/rjp-portfolio/releases/tag/v1.0.0
