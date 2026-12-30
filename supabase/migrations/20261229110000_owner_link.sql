-- Private sign-in link for the app's owner (see src/app/owner/[key]/route.ts).
-- Only the server (service role) can read this table: RLS is on with no policies.
create table public.owner_links (
  key_hash text primary key,      -- sha256 of the key in the link, never the key itself
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.owner_links enable row level security;
revoke all on public.owner_links from anon, authenticated;

-- The owner's account, matched by a hash so no email address sits in the repo.
insert into public.owner_links (key_hash, user_id)
select '20796bbfa2b5f0a9368e2841e9e9d39453c46e451d22710517a2084607121910', u.id
from auth.users u
where encode(sha256(convert_to(lower(u.email), 'UTF8')), 'hex') = '7d8699784d47ae202cd9b50f6df5b923de63680b39ebbb2ce508e068de4aaba7';

-- The owner keeps full access for good, not a 7-day trial.
insert into public.entitlements (user_id, plan, status, trial_ends_at)
select o.user_id, 'premium', 'active', null
from public.owner_links o
on conflict (user_id) do update set
  plan = 'premium', status = 'active', trial_ends_at = null, updated_at = now()
where entitlements.stripe_subscription_id is null;
