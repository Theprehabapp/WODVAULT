-- Every new account gets 7 days of the paid plan, no card needed.
-- Stripe webhooks take over this row once billing is live.
create or replace function public.start_trial()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into entitlements (user_id, plan, status, trial_ends_at)
  values (new.id, 'premium', 'trialing', now() + interval '7 days')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists profiles_start_trial on public.profiles;
create trigger profiles_start_trial
  after insert on public.profiles
  for each row execute function public.start_trial();

-- Accounts that already have a profile get their trial now.
insert into public.entitlements (user_id, plan, status, trial_ends_at)
select p.id, 'premium', 'trialing', now() + interval '7 days'
from public.profiles p
on conflict (user_id) do nothing;

-- Leaderboard shows first name and last initial only, never the full name.
create or replace function public.leaderboard(p_workout text, p_scale score_scale, p_limit int default 100)
returns table (rank bigint, athlete text, gym text, region text, raw text, comparable numeric, is_me boolean)
language sql stable security definer set search_path = public as $$
  with best as (
    select distinct on (s.user_id) s.user_id, s.raw, s.comparable, s.tiebreak_seconds
    from scores s
    where s.workout_id = p_workout and s.scale = p_scale
    order by s.user_id, s.comparable desc, s.tiebreak_seconds asc nulls last
  )
  select rank() over (order by b.comparable desc, b.tiebreak_seconds asc nulls last),
         trim(split_part(p.full_name, ' ', 1) || ' ' ||
              coalesce(left(nullif(regexp_replace(p.full_name, '^\S+\s*', ''), ''), 1), '')),
         p.gym, p.region, b.raw, b.comparable, b.user_id = auth.uid()
  from best b join profiles p on p.id = b.user_id
  where public.has_paid_access(auth.uid())
  order by 1
  limit least(p_limit, 500);
$$;
