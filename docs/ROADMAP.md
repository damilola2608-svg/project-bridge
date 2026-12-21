# Project Bridge — Roadmap

Everything in the 25-feature register has a home here. Nothing is dropped. This roadmap states the
planned interface and user flow for features not completed in the competition MVP, so they can be
built against the architecture and schema that already exist.

## v1.0 — Competition MVP (current)

Working end-to-end: auth/onboarding/profiles (#1), AI Career Mentor with memory (#2, #19),
career discovery (#3), opportunities + matching + save + applications (#9, #10), dashboard + XP
(#21, #22), accessibility/responsive/low-data (#25), security baseline (#24).

Multi-agent (#18): coordinator agent with a defined tool seam.

## v1.1 — First post-competition release

Focus: close the "learn and prove it" loop and open the platform to employers.

- **#4 Skills assessments, quizzes & practical tests** — per-skill quizzes and practical tasks. *Flow:* pick a skill → timed/untimed assessment → results feed XP and the learning path. *Tables:* `assessments`, `assessment_attempts`.
- **#7 AI evaluation, grading & improvement feedback** — the evaluator agent scores attempts and project submissions and returns specific, actionable feedback. *Flow:* submit → AI grade + rubric + next steps.
- **#5 Personalised learning paths** — AI-built path from discovery + assessment gaps, with modules, resources, exercises and progress. *Tables:* `learning_paths`, `learning_modules`, `user_module_progress`.
- **#8 Portfolio** — create a portfolio, upload projects (Supabase Storage), share a public link, export to PDF. *Tables:* `portfolios`, `portfolio_projects`.
- **#11 CV, cover letters & interview prep** — AI drafts a CV from profile + portfolio, tailors cover letters to a saved opportunity, and runs mock interviews. *Tables:* `cv_documents`.
- **#15/#16/#17 Employers** — organisation registration and profiles, post opportunities, discover candidates, manage applications through a recruiter pipeline. *Tables:* `organizations`, `org_members`, extends `opportunities` + `applications`.
- **#20 Notifications & reminders** — in-app + email reminders for deadlines, streaks and application updates. *Table:* `notifications`.
- **#23 Administration & moderation** — admin dashboard, content moderation queue, platform management. *Tables:* `moderation_reports`, `admin_actions`.
- **#24 Verification & data controls (full)** — opportunity verification workflow, plus user data export and delete-my-account endpoints.
- **#18 Multi-agent (full fan-out)** — promote discovery/evaluator/opportunity/learning into independent specialised agents coordinated by the central agent.

## v1.2 — Community & growth

- **#6 Real-world career simulations & practical challenges** — scenario-based simulations with AI evaluation. *Tables:* `simulations`, `simulation_attempts`.
- **#12 Community** — posts, comments, likes, follows, groups. *Tables:* `posts`, `comments`, `reactions`, `follows`, `groups`, `group_members`.
- **#13 Direct messaging & collaboration** — 1:1 and group DMs, collaboration spaces. *Tables:* `conversations_dm`, `dm_messages`.
- **#14 Mentorship** — discover human mentors, request, schedule, and leave feedback. *Tables:* `mentorships`, `mentor_sessions`.

## v2.0 — Native apps & scale

- Native **Android** and **iOS** apps (React Native / Expo) over the same Supabase backend and AI APIs.
- Offline-first sync for low-connectivity use.
- Push notifications.
- Deeper analytics and recommendation models.

## Sequencing rule

A roadmap feature is "ready to build" when its tables exist (most already do) and its agent seam is
defined. Building it adds UI + server actions; it never requires re-architecting the platform.
