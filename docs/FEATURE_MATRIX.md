# Project Bridge — Feature Coverage Matrix

> **Purpose:** This is the official, long-term product requirement register for Project Bridge.
> Every one of the 25 feature categories below has a permanent place in the product. None is
> removed or forgotten. This document is the single source of truth for scope, status and sequencing.

**Last updated:** 2026-12-03
**Competition build target:** v1.0 (responsive web MVP)

## Legend

**Status**
- ✅ **Working** — fully functional end-to-end in the competition MVP (v1.0).
- 🟡 **Scaffolded** — real database tables and/or backend exist and the architecture supports it, but the user-facing flow is intentionally not completed for v1.0. *No fake UI is shipped for these.*
- 🗺️ **Roadmap** — designed and reserved in the architecture/data model; not built yet. Honestly disclosed as "coming soon," never presented as functional.

**Priority**
- **P0** — core of the competition MVP.
- **P1** — fast-follow, first release after the competition.
- **P2** — growth features.
- **P3** — later / scale.

**Planned release**
- **v1.0** — Competition MVP (tomorrow's submission).
- **v1.1 / v1.2** — Post-competition web releases.
- **v2.0** — Native Android & iOS apps + heavier platform features.

---

## The matrix

| # | Feature | Status | Priority | Depends on | Planned release |
|---|---------|--------|----------|------------|-----------------|
| 1 | Accounts, authentication, profiles & onboarding | ✅ Working | P0 | — | v1.0 |
| 2 | Personal AI Mentor with conversational memory | ✅ Working | P0 | 1, 19 | v1.0 |
| 3 | AI career discovery & recommendations | ✅ Working | P0 | 1, 2 | v1.0 |
| 4 | Skills assessments, quizzes & practical tests | 🟡 Scaffolded | P1 | 1, 3 | v1.1 |
| 5 | Personalised learning paths, resources, exercises & progress tracking | 🟡 Scaffolded | P1 | 3, 4 | v1.1 |
| 6 | Real-world career simulations & practical challenges | 🗺️ Roadmap | P2 | 5, 7 | v1.2 |
| 7 | AI evaluation, grading & improvement feedback | 🟡 Scaffolded | P1 | 4, 6, 18 | v1.1 |
| 8 | Portfolio creation, project uploads, sharing & exporting | 🟡 Scaffolded | P1 | 1 | v1.1 |
| 9 | Jobs, internships, scholarships, competitions, training & freelance opportunities | ✅ Working | P0 | 1 | v1.0 |
| 10 | Opportunity matching, saving & application tracking | ✅ Working | P0 | 9, 3 | v1.0 |
| 11 | CV creation, cover letters & interview preparation | 🟡 Scaffolded | P1 | 1, 2, 8 | v1.1 |
| 12 | Community posts, comments, likes, follows & groups | 🗺️ Roadmap | P2 | 1 | v1.2 |
| 13 | Direct messaging, networking & collaboration | 🗺️ Roadmap | P2 | 1, 12 | v1.2 |
| 14 | Mentorship discovery, requests, scheduling & feedback | 🗺️ Roadmap | P2 | 1, 15 | v1.2 |
| 15 | Employer & business registration & profiles | 🟡 Scaffolded | P1 | 1 | v1.1 |
| 16 | Employer opportunity posting & candidate discovery | 🟡 Scaffolded | P1 | 15, 9 | v1.1 |
| 17 | Recruitment & application management | 🟡 Scaffolded | P1 | 16, 10 | v1.1 |
| 18 | Multi-agent AI architecture (central coordinator + specialised agents) | 🟡 Scaffolded | P0/P1 | 2 | v1.0 (coordinator) / v1.1 (full fan-out) |
| 19 | User memory, adaptive intelligence & personalisation | ✅ Working | P0 | 1, 2 | v1.0 |
| 20 | Notifications & reminders | 🟡 Scaffolded | P1 | 1 | v1.1 |
| 21 | XP, levels, streaks, badges, achievements & milestones | ✅ Working | P0 | 1 | v1.0 |
| 22 | User progress analytics & dashboards | ✅ Working | P0 | 1, 21 | v1.0 |
| 23 | Administration, moderation & platform management | 🟡 Scaffolded | P1 | 1, 12 | v1.1 |
| 24 | Opportunity verification, privacy, security & user data controls | ✅ Working (security baseline) / 🟡 Scaffolded (verification) | P0 | 1, 9 | v1.0 baseline / v1.1 verification |
| 25 | Accessibility, responsive design & low-data performance | ✅ Working | P0 | all | v1.0 |

---

## What "Working" means for v1.0 (the competition MVP)

These flows are genuinely functional end-to-end against a live Supabase database and a live server-side AI integration:

1. **Auth & onboarding (#1)** — email/password sign-up and sign-in via Supabase Auth, a guided onboarding that captures goals/interests/experience, and an editable profile. Protected routes enforced by middleware and Row-Level Security.
2. **AI Career Mentor (#2, #19)** — a chat interface backed by a secure server-side route. Conversations and a rolling "memory" of the user (goals, recommended careers, progress) persist in the database and are injected into every mentor turn, so the mentor remembers across sessions.
3. **Career discovery (#3)** — a structured quiz whose answers are sent to the AI to produce ranked career recommendations, saved to the profile and reused by the mentor and the opportunity matcher.
4. **Opportunities + matching + applications (#9, #10)** — a seeded, filterable opportunity feed (jobs, internships, scholarships, competitions, training, freelance), a lightweight match score against the user's profile, save/unsave, and an application tracker with status columns.
5. **Dashboard + gamification (#21, #22)** — a home dashboard showing XP, level, streak, saved items, applications and discovery progress. XP is awarded by real actions (completing onboarding, discovery, saving/applying, mentor sessions).
6. **Accessibility & low-data (#25)** — mobile-first responsive layout, semantic HTML, keyboard focus states, system-font stack, no heavy media, server components to keep the JS payload small.
7. **Security baseline (#24)** — RLS on every user-owned table, server-only AI key, input validation, no secrets in the client bundle.

## What is deliberately *not* claimed for v1.0

Features marked 🟡 and 🗺️ are **not** wired up as working flows in the submission. Where it strengthens the architecture, their database tables exist (so the platform is genuinely extensible, not a rewrite later), but there is **no UI pretending they work**. The roadmap (`ROADMAP.md`) states when each lands.

## Multi-agent note (#18)

v1.0 ships a **single coordinating mentor agent** with a tool/function-calling seam already defined for specialised agents (discovery agent, evaluator agent, opportunity agent). The coordinator pattern is real and in the code; the full fan-out to independent specialised agents is v1.1. This is disclosed honestly rather than described as a complete multi-agent system today.
