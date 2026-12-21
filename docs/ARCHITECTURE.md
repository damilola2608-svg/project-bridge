# Project Bridge — Architecture

Project Bridge is a career-development platform for African youth and early-career professionals.
It pairs a personal AI mentor with discovery, learning, opportunities and community, and it is built
to run well on low-end Android phones over slow connections.

This document describes the system as designed for all 25 feature categories, and marks what is live
in the v1.0 competition MVP versus reserved for later.

## 1. High-level shape

```
                         ┌─────────────────────────────────────────┐
                         │             Browser (PWA-ready)           │
                         │  Next.js App Router · React Server + UI   │
                         │  Mobile-first · system fonts · low JS     │
                         └───────────────┬───────────────────────────┘
                                         │ HTTPS
                         ┌───────────────▼───────────────────────────┐
                         │          Next.js server (Vercel)           │
                         │  • Server Components / Server Actions       │
                         │  • Route handlers (/api/*)                  │
                         │  • AI orchestration (coordinator agent)     │  ──▶ AI provider
                         │  • Auth session middleware                  │       (server-side key)
                         └───────────────┬───────────────────────────┘
                                         │ service calls (RLS-scoped)
                         ┌───────────────▼───────────────────────────┐
                         │               Supabase                      │
                         │  Postgres · Auth · Row-Level Security       │
                         │  Storage (portfolios, avatars) · Realtime   │
                         └─────────────────────────────────────────────┘
```

**Why this stack (given the brief and a one-day MVP):**
- **Next.js on Vercel** — public HTTPS URL, no install, free tier, server components keep the client bundle small for low-data users, and server routes keep AI keys off the client.
- **Supabase** — Postgres + Auth + RLS + Storage + Realtime in one free tier, online and accessible, with security enforced at the database layer rather than only in app code.
- **Server-side AI** — all model calls go through Next.js route handlers; the API key never reaches the browser.

## 2. Layers

**Presentation** — Next.js App Router. Mobile-first Tailwind. Server Components by default; Client Components only for interactive pieces (chat, quiz, forms). A bottom tab bar on mobile, sidebar on desktop, so it reads like a native app.

**Application / orchestration** — Server Actions and `/api` route handlers. This is where the AI coordinator lives, where XP is awarded, and where all writes are validated before hitting the database.

**Data** — Supabase Postgres. Every user-owned row carries a `user_id`; RLS policies ensure a user can only read/write their own rows. Reference data (opportunities, badges) is world-readable.

**Integrations** — AI provider (pluggable; defaults to Anthropic Claude via `ANTHROPIC_API_KEY`). Designed so the provider can be swapped or a self-hosted model added without touching feature code.

## 3. The AI layer (features #2, #3, #7, #18, #19)

### Coordinator pattern (v1.0, real)
A single **coordinator** receives every mentor request. It assembles context from the user's
memory record, profile, discovery results and recent activity, then produces a response. A typed
`AgentTool` seam is defined so the coordinator can call specialised agents.

### Specialised agents (v1.1 fan-out, reserved)
- **Discovery agent** — turns quiz answers into ranked career paths. *(v1.0 runs this inline inside the coordinator; v1.1 promotes it to its own agent.)*
- **Evaluator agent** — grades assessments and project submissions and gives improvement feedback (#7).
- **Opportunity agent** — matches and explains opportunities against the profile (#10).
- **Learning agent** — builds and adapts learning paths (#5).

### Memory & personalisation (#19, real in v1.0)
A `user_memory` row per user stores a compact, model-readable summary: goals, recommended careers,
strengths, current focus, and a short rolling digest. It is updated after meaningful events
(onboarding, discovery, mentor sessions) and injected into every AI call. This is what makes the
mentor feel continuous rather than stateless.

**Honesty guardrail:** v1.0 is one coordinating agent with a defined tool seam — not yet a full
multi-agent mesh. The matrix and roadmap say so plainly.

## 4. Data model

MVP tables are fully used in v1.0. Reserved tables exist to keep the platform extensible without a
future rewrite, but have no fake UI attached. See `supabase/schema.sql` for the authoritative DDL.

**Live in v1.0**
- `profiles` — identity, onboarding answers, interests, experience level (1:1 with `auth.users`).
- `user_memory` — AI memory/personalisation digest (#19).
- `conversations`, `messages` — mentor chat history (#2).
- `discovery_results` — quiz input + AI career recommendations (#3).
- `opportunities` — seeded reference feed (#9).
- `saved_opportunities` — user saves (#10).
- `applications` — application tracker with status (#10).
- `xp_events`, and XP/level/streak columns on `profiles` — gamification (#21, #22).
- `badges`, `user_badges` — achievements (#21).

**Reserved (schema present, UI later)**
- `assessments`, `assessment_attempts` (#4, #7)
- `learning_paths`, `learning_modules`, `user_module_progress` (#5)
- `simulations`, `simulation_attempts` (#6)
- `portfolios`, `portfolio_projects` (#8)
- `cv_documents` (#11)
- `posts`, `comments`, `reactions`, `follows`, `groups`, `group_members` (#12)
- `conversations_dm`, `dm_messages` (#13)
- `mentorships`, `mentor_sessions` (#14)
- `organizations`, `org_members` (#15, #16, #17)
- `notifications` (#20)
- `moderation_reports`, `admin_actions` (#23)
- `opportunity_verifications` (#24)

## 5. Security & privacy (#24)

- **Row-Level Security** on every user-owned table — the database refuses cross-user access even if app code has a bug.
- **Server-only secrets** — AI key and Supabase service role live only in server env; the browser gets the anon key, which RLS constrains.
- **Input validation** — all writes validated server-side (zod) before reaching Postgres.
- **Least-privilege reads** — reference tables are read-only to clients.
- **User data controls (reserved)** — export and delete-my-data endpoints are specified for v1.1; the `profiles`/`user_memory` design already isolates per-user data to make this clean.
- **Opportunity verification (reserved)** — `opportunity_verifications` lets a human/admin flag opportunities as verified before they surface prominently; v1.0 ships only trusted seeded data, so nothing unverified is shown.

## 6. Accessibility & low-data (#25)

- Mobile-first responsive layout, works down to small Android screens.
- Semantic HTML, labelled controls, visible keyboard focus, adequate contrast.
- System-font stack (no web-font download), no autoplay media, minimal client JS via Server Components.
- Progressive enhancement: core pages render server-side so they are usable on slow connections before hydration.

## 7. Deployment

- **Frontend + server:** Vercel (free tier) → public HTTPS URL.
- **Database + auth + storage:** Supabase (free tier), online.
- **Secrets:** set in Vercel project env; never committed. See `.env.example` and `DEPLOY.md`.
- **Source:** complete GitHub repository (this repo).

## 8. Extensibility principle

Every feature in the matrix has: (a) a place in this architecture, (b) a database/backend strategy
(a live or reserved table), and (c) a planned interface and user flow (in `ROADMAP.md`). Adding a
roadmap feature means building its UI and server actions against tables that already exist — not
re-architecting.
