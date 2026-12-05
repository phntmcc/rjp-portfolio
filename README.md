# Robbie Patterson Portfolio

[![CI](https://github.com/phntmcc/rjp-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/phntmcc/rjp-portfolio/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/live-robbiejpatterson.com-141414)](https://www.robbiejpatterson.com)

![The portfolio on desktop and phone](docs/screenshots/hero.webp)

The code behind [robbiejpatterson.com](https://www.robbiejpatterson.com). I'm Robbie, a UX/UI and brand designer in Toronto, and I'm open to full-time roles. Say hi at [robbie@robbiejpatterson.com](mailto:robbie@robbiejpatterson.com).

## 2.0

A ground-up redesign. New look, new case studies, a new home for my photography, and plenty of small details I'd rather you found yourself.

Have a look at [robbiejpatterson.com](https://www.robbiejpatterson.com).

## Built with

Next.js, React, TypeScript, Tailwind CSS and Supabase, hosted on Vercel.

## Running it locally

You'll need Node 22.

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.example` lists the variables. The photo features need a Supabase project, which you can set up by running the files in [`supabase/sql`](supabase/sql) in order.

Run `npm run check` and `npm run build` before opening a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) covers versions, branches and releases, and [CHANGELOG.md](CHANGELOG.md) has what changed in each version.

## Rights

The code is public so you can see how the site works. There's no open-source license, so please ask before reusing it. The writing, photography, brand and case-study material are © Robbie Patterson, all rights reserved. Client names and logos belong to their owners.
