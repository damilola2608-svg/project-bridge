# Deploying Project Bridge

Goal: a public HTTPS URL that works on any phone or desktop, with the database and AI live, on free
tiers. Realistic time: **20–40 minutes**. Order matters — do the steps top to bottom.

## 0. Prerequisites

- A GitHub account (to host the repo).
- A [Supabase](https://supabase.com) account (free).
- A [Vercel](https://vercel.com) account (free).
- An Anthropic API key from [console.anthropic.com](https://console.anthropic.com) (for the AI
  features). *Any one AI provider works; the default is Anthropic — swap in `src/lib/ai/provider.ts`.*

## 1. Push the code to GitHub

```bash
cd project-bridge
git init
git add .
git commit -m "Project Bridge v1.0 — competition MVP"
git branch -M main
git remote add origin https://github.com/<you>/project-bridge.git
git push -u origin main
```

## 2. Create the Supabase project

1. Supabase dashboard → **New project**. Pick a region close to your users (e.g. EU/London for
   Nigeria). Save the database password.
2. Wait for it to provision (~2 min).
3. Go to **SQL Editor → New query**. Paste the entire contents of `supabase/schema.sql` and **Run**.
4. New query again. Paste `supabase/seed.sql` and **Run**. (Adds demo opportunities + badges.)
5. **Auth setup:** go to **Authentication → Providers → Email**. For the fastest demo, turn **OFF**
   "Confirm email" so judges can sign up and use the app immediately. (Leave it on in production.)
6. Grab your keys: **Project Settings → API**:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret — server only)

## 3. Deploy to Vercel

1. Vercel → **Add New → Project** → import your GitHub repo.
2. Framework preset auto-detects **Next.js**. Leave build settings default.
3. Add **Environment Variables** (from `.env.example`):

   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | service role key |
   | `ANTHROPIC_API_KEY` | your AI key |
   | `AI_MODEL` | `claude-3-5-haiku-20241022` (fast + cheap) |
   | `NEXT_PUBLIC_SITE_URL` | leave blank for now; set after first deploy |

4. **Deploy.** You get a URL like `https://project-bridge.vercel.app`.
5. Set `NEXT_PUBLIC_SITE_URL` to that URL and redeploy (so auth redirects are correct).

## 4. Point Supabase auth at your live URL

Supabase → **Authentication → URL Configuration**:
- **Site URL:** your Vercel URL.
- **Redirect URLs:** add your Vercel URL (and `http://localhost:3000` for local dev).

## 5. Smoke test (do this before submitting)

1. Open the URL on your phone. Sign up → you should land on onboarding.
2. Finish onboarding → dashboard shows Level 1 and XP.
3. Open **Mentor**, send a message → you get a tailored reply (confirms AI + memory wiring).
4. **Discover** → answer the quiz → you get ranked career matches.
5. **Jobs** → save one, mark one applied → check **Applications** and the dashboard counts update.

If the mentor/discovery say the AI isn't configured, re-check `ANTHROPIC_API_KEY` in Vercel and redeploy.

## Troubleshooting

- **"AI mentor isn't configured"** — `ANTHROPIC_API_KEY` missing/typo in Vercel env. Redeploy after fixing.
- **Can't sign in after signup** — email confirmation is on; either confirm via the email or turn it
  off (step 2.5) for the demo.
- **Empty opportunities list** — `seed.sql` wasn't run, or RLS blocked it. Re-run `seed.sql`.
- **Auth redirect loops / lands on login** — set Site URL + Redirect URLs (step 4) and
  `NEXT_PUBLIC_SITE_URL` (step 3.5).
- **Rows not saving** — make sure `schema.sql` ran fully (it creates the RLS policies and the
  `award_xp` function).
