# Project Bridge

An AI-powered career-development platform for African youth and early-career professionals.
Discover a direction, get guidance from a mentor that remembers you, find real opportunities, and
build momentum — all in a mobile-first responsive web app that needs no install.

> **Status:** Competition MVP (v1.0). This repo ships a small set of genuinely working, end-to-end
> features and a full architecture + database schema with a reserved place for all 25 planned
> feature categories. Nothing unimplemented is presented as working. See
> [`docs/FEATURE_MATRIX.md`](docs/FEATURE_MATRIX.md).

## What works in v1.0

- **Accounts, auth, onboarding & profiles** — Supabase Auth, guided onboarding, editable profile.
- **AI Career Mentor with memory** — chat with a mentor that uses your profile, goals and past
  sessions for continuity (server-side AI; key never touches the browser).
- **AI career discovery** — a quiz that produces ranked, explained career recommendations.
- **Opportunities + matching + applications** — a filterable feed (jobs, internships, scholarships,
  competitions, training, freelance), a transparent match score, save, and an application tracker.
- **Dashboard & gamification** — XP, levels, streaks, badges and progress, driven by real actions.
- **Mobile-first, low-data, accessible** — server components, system fonts, semantic HTML.
- **Security baseline** — Row-Level Security on every user table; validated server writes.

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS (mobile-first) |
| Auth / DB / Storage | Supabase (Postgres + Auth + RLS) |
| AI | Server-side, pluggable provider (default: Anthropic Claude) |
| Hosting | Vercel (app) + Supabase (data) — both free tier |

## Quick start (local)

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env.local
#    then fill in your Supabase + AI keys (see DEPLOY.md)

# 3. Create the database
#    In the Supabase SQL editor, run supabase/schema.sql then supabase/seed.sql

# 4. Run
npm run dev
# open http://localhost:3000
```

Full hosting walkthrough: [`DEPLOY.md`](DEPLOY.md).

## Project structure

```
src/
  app/
    page.tsx                 Landing page (public)
    login/ signup/           Auth
    onboarding/              First-run onboarding
    (app)/                   Signed-in shell (nav + auth guard)
      dashboard/             XP, streaks, progress, next steps
      mentor/                AI mentor chat
      discover/              Career discovery quiz + results
      opportunities/         Matched opportunity feed
      applications/          Application tracker
      profile/               Profile editor
    auth/signout/            Sign-out route
  components/                UI components
  lib/
    supabase/                Browser / server / admin clients + middleware
    ai/                      Provider, prompts, coordinator (multi-agent seam)
    actions/                 Server actions (validated writes)
    data.ts match.ts xp.ts validation.ts types.ts
supabase/
  schema.sql                 Full schema (MVP + reserved tables) + RLS
  seed.sql                   Demo opportunities + badges
docs/
  FEATURE_MATRIX.md          All 25 features: status, deps, priority, release
  ARCHITECTURE.md            System design, AI layer, data model, security
  ROADMAP.md                 Planned flows for everything not in v1.0
```

## Honesty & security notes

- Features beyond v1.0 are **documented, not faked** — their tables exist (RLS-locked) so they can
  be built without re-architecting, but there is no UI pretending they work.
- The AI key is server-only. The browser only ever gets the Supabase anon key, which RLS constrains.
- Seed opportunities are clearly illustrative demo data; production uses verified sources (#24).

## License

Prepared for competition submission by the Project Bridge team.
