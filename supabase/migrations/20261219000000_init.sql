-- WODVAULT initial schema
create type plan_tier as enum ('free', 'premium', 'coaching');
create type sub_status as enum ('none', 'trialing', 'active', 'past_due', 'canceled');
create type score_scale as enum ('rx', 'scaled', 'foundations');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  date_of_birth date,
  country text,
  region text,
  gym text,
  role text check (role in ('athlete', 'coach')),
  experience text check (experience in ('under_1y', '1_3y', '3_5y', '5y_plus')),
  goal text,
  marketing_consent boolean not null default false,
  units text not null default 'kg' check (units in ('kg', 'lb')),
  created_at timestamptz not null default now()
);

create table public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan plan_tier not null default 'free',
  status sub_status not null default 'none',
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  updated_at timestamptz not null default now()
);

-- Workout content is authored as files in /content and synced here by a script.
create table public.workouts (
  id text primary key,            -- designation, e.g. '24.1', '15.1a'
  year int not null,
  title text not null,
  format text not null check (format in ('amrap', 'for_time', 'for_load', 'staged')),
  time_cap_seconds int,
  score_type text not null check (score_type in ('reps', 'time', 'load', 'rounds_reps')),
  higher_is_better boolean not null,
  repeat_of text references public.workouts(id),
  verified_at date
);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_id text not null references public.workouts(id),
  scale score_scale not null,
  raw text not null,              -- as the athlete typed it, e.g. '12:41' or '4+15'
  comparable numeric not null,    -- normalised for ranking, see src/lib/score.ts
  tiebreak_seconds int,
  done_on date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);
create index scores_user_workout on public.scores (user_id, workout_id);

alter table public.profiles enable row level security;
alter table public.entitlements enable row level security;
alter table public.workouts enable row level security;
alter table public.scores enable row level security;

create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "read own entitlement" on public.entitlements for select using (auth.uid() = user_id);
create policy "workouts are public" on public.workouts for select using (true);
create policy "own scores" on public.scores for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- entitlements are written only by the server (service role) from Stripe webhooks.
