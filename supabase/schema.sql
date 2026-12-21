-- =============================================================================
-- Project Bridge — Database schema
-- Run this in the Supabase SQL editor (SQL → New query → paste → Run).
-- Then run seed.sql for reference data (opportunities, badges).
--
-- MVP tables (v1.0) are used by the live app. "Reserved" tables near the bottom
-- give every one of the 25 features a real place to live so the platform is
-- extensible without a rewrite. Reserved tables carry RLS too.
-- =============================================================================

-- Extensions -----------------------------------------------------------------
create extension if not exists "pgcrypto";

-- =============================================================================
-- PROFILES (feature #1)
-- =============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  headline text,
  bio text,
  location text,
  interests text[] not null default '{}',
  skills text[] not null default '{}',
  experience_level text check (experience_level in ('student','entry','mid','senior')),
  onboarding_complete boolean not null default false,
  xp integer not null default 0,
  level integer not null default 1,
  streak_days integer not null default 0,
  last_active_date date,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: owner can select"
  on public.profiles for select using (auth.uid() = id);
create policy "profiles: owner can insert"
  on public.profiles for insert with check (auth.uid() = id);
create policy "profiles: owner can update"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;

  insert into public.user_memory (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- USER MEMORY / personalisation (feature #19)
-- =============================================================================
create table if not exists public.user_memory (
  user_id uuid primary key references auth.users (id) on delete cascade,
  goals text,
  recommended_careers text[] not null default '{}',
  strengths text[] not null default '{}',
  current_focus text,
  digest text,
  updated_at timestamptz not null default now()
);

alter table public.user_memory enable row level security;

create policy "memory: owner all"
  on public.user_memory for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =============================================================================
-- MENTOR CONVERSATIONS (feature #2)
-- =============================================================================
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_idx
  on public.messages (conversation_id, created_at);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;

create policy "conversations: owner all"
  on public.conversations for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "messages: owner via conversation"
  on public.messages for all
  using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id and c.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id and c.user_id = auth.uid()
    )
  );

-- =============================================================================
-- CAREER DISCOVERY (feature #3)
-- =============================================================================
create table if not exists public.discovery_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  answers jsonb not null default '{}',
  recommendations jsonb not null default '[]',
  created_at timestamptz not null default now()
);

alter table public.discovery_results enable row level security;

create policy "discovery: owner all"
  on public.discovery_results for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =============================================================================
-- OPPORTUNITIES (feature #9) — reference data, world-readable
-- =============================================================================
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  type text not null check (type in ('job','internship','scholarship','competition','training','freelance')),
  location text,
  remote boolean not null default false,
  description text not null default '',
  tags text[] not null default '{}',
  url text,
  deadline date,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists opportunities_type_idx on public.opportunities (type);

alter table public.opportunities enable row level security;

-- Anyone signed in can read the opportunity feed. Writes are admin-only
-- (service role bypasses RLS); no client insert policy on purpose.
create policy "opportunities: readable by authenticated"
  on public.opportunities for select
  using (auth.role() = 'authenticated');

-- =============================================================================
-- SAVES + APPLICATIONS (feature #10)
-- =============================================================================
create table if not exists public.saved_opportunities (
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  status text not null default 'saved'
    check (status in ('saved','applied','interviewing','offer','rejected')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

alter table public.saved_opportunities enable row level security;
alter table public.applications enable row level security;

create policy "saves: owner all"
  on public.saved_opportunities for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "applications: owner all"
  on public.applications for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =============================================================================
-- XP EVENTS + BADGES (features #21, #22)
-- =============================================================================
create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  reason text not null,
  amount integer not null,
  created_at timestamptz not null default now()
);

alter table public.xp_events enable row level security;
create policy "xp: owner select"
  on public.xp_events for select using (auth.uid() = user_id);

create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null,
  icon text not null default '🏅'
);

create table if not exists public.user_badges (
  user_id uuid not null references auth.users (id) on delete cascade,
  badge_id uuid not null references public.badges (id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

alter table public.badges enable row level security;
alter table public.user_badges enable row level security;

create policy "badges: readable by authenticated"
  on public.badges for select using (auth.role() = 'authenticated');
create policy "user_badges: owner all"
  on public.user_badges for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Atomic XP award: inserts an event and updates xp/level/streak on the profile.
-- Called from trusted server code via RPC (SECURITY DEFINER).
create or replace function public.award_xp(p_reason text, p_amount integer)
returns public.profiles
language plpgsql
security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
  v_today date := (now() at time zone 'utc')::date;
  v_new_streak integer;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.xp_events (user_id, reason, amount)
  values (v_uid, p_reason, greatest(0, p_amount));

  select * into v_profile from public.profiles where id = v_uid for update;

  -- streak
  if v_profile.last_active_date is null then
    v_new_streak := 1;
  elsif v_profile.last_active_date = v_today then
    v_new_streak := greatest(v_profile.streak_days, 1);
  elsif v_profile.last_active_date = v_today - 1 then
    v_new_streak := v_profile.streak_days + 1;
  else
    v_new_streak := 1;
  end if;

  update public.profiles
    set xp = xp + greatest(0, p_amount),
        last_active_date = v_today,
        streak_days = v_new_streak
    where id = v_uid
    returning * into v_profile;

  -- recompute level from the triangular curve: level n needs 100*n*(n-1)/2 xp
  update public.profiles
    set level = (
      select max(n) from generate_series(1, 200) as n
      where (100 * n * (n - 1) / 2) <= v_profile.xp
    )
    where id = v_uid
    returning * into v_profile;

  return v_profile;
end;
$$;

-- =============================================================================
-- RESERVED TABLES — every remaining feature has a home (no UI in v1.0).
-- Minimal, RLS-protected shells so v1.1+ builds against them, not a rewrite.
-- =============================================================================

-- #4, #7 assessments & evaluation
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  title text not null, skill text, difficulty text,
  questions jsonb not null default '[]', created_at timestamptz not null default now()
);
create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_id uuid references public.assessments(id) on delete set null,
  score numeric, feedback text, responses jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- #5 learning paths
create table if not exists public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, summary text, created_at timestamptz not null default now()
);
create table if not exists public.learning_modules (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  title text not null, resource_url text, position integer not null default 0
);
create table if not exists public.user_module_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id uuid not null references public.learning_modules(id) on delete cascade,
  completed boolean not null default false, completed_at timestamptz,
  primary key (user_id, module_id)
);

-- #6 simulations
create table if not exists public.simulations (
  id uuid primary key default gen_random_uuid(),
  title text not null, scenario text, created_at timestamptz not null default now()
);
create table if not exists public.simulation_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  simulation_id uuid references public.simulations(id) on delete set null,
  result jsonb, created_at timestamptz not null default now()
);

-- #8 portfolio
create table if not exists public.portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  public_slug text unique, headline text, created_at timestamptz not null default now()
);
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id) on delete cascade,
  title text not null, description text, link text, media_path text,
  created_at timestamptz not null default now()
);

-- #11 CV / cover letters
create table if not exists public.cv_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cv','cover_letter')),
  title text, content jsonb not null default '{}', created_at timestamptz not null default now()
);

-- #12 community
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null, created_at timestamptz not null default now()
);
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null, created_at timestamptz not null default now()
);
create table if not exists public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'like', primary key (post_id, user_id, kind)
);
create table if not exists public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  followee_id uuid not null references auth.users(id) on delete cascade,
  primary key (follower_id, followee_id)
);
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null, description text, created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member', primary key (group_id, user_id)
);

-- #13 direct messaging
create table if not exists public.conversations_dm (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table if not exists public.dm_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations_dm(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null, created_at timestamptz not null default now()
);

-- #14 mentorship
create table if not exists public.mentorships (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references auth.users(id) on delete cascade,
  mentee_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'requested', created_at timestamptz not null default now()
);
create table if not exists public.mentor_sessions (
  id uuid primary key default gen_random_uuid(),
  mentorship_id uuid not null references public.mentorships(id) on delete cascade,
  scheduled_for timestamptz, feedback text
);

-- #15, #16, #17 employers / organisations
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null, website text, about text,
  owner_id uuid references auth.users(id) on delete set null,
  verified boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.org_members (
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'recruiter', primary key (org_id, user_id)
);

-- #20 notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null, title text not null, body text,
  read boolean not null default false, created_at timestamptz not null default now()
);

-- #23 moderation / admin
create table if not exists public.moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users(id) on delete set null,
  target_type text, target_id uuid, reason text,
  status text not null default 'open', created_at timestamptz not null default now()
);
create table if not exists public.admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  action text not null, detail jsonb, created_at timestamptz not null default now()
);

-- #24 opportunity verification
create table if not exists public.opportunity_verifications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  verified_by uuid references auth.users(id) on delete set null,
  status text not null default 'pending', note text,
  created_at timestamptz not null default now()
);

-- Enable RLS on all reserved tables and add owner-scoped policies where there is
-- a user_id. This keeps the platform secure-by-default as features are built.
do $$
declare t text;
begin
  foreach t in array array[
    'assessments','assessment_attempts','learning_paths','learning_modules',
    'user_module_progress','simulations','simulation_attempts','portfolios',
    'portfolio_projects','cv_documents','posts','comments','reactions','follows',
    'groups','group_members','conversations_dm','dm_messages','mentorships',
    'mentor_sessions','organizations','org_members','notifications',
    'moderation_reports','admin_actions','opportunity_verifications'
  ]
  loop
    execute format('alter table public.%I enable row level security;', t);
  end loop;
end $$;

-- Owner-scoped policies for reserved tables that have a user_id column.
create policy "la_attempts owner" on public.assessment_attempts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "lp owner" on public.learning_paths for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ump owner" on public.user_module_progress for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sim_att owner" on public.simulation_attempts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "portfolios owner" on public.portfolios for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cv owner" on public.cv_documents for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "posts owner write" on public.posts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "comments owner write" on public.comments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "reactions owner" on public.reactions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications owner" on public.notifications for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- NOTE: community read policies, employer/org access, admin roles and the
-- remaining reserved-table policies are intentionally deferred to v1.1 when
-- those features get their UI. Until then the tables are locked down (RLS on,
-- no permissive policy = no client access), which is the safe default.
