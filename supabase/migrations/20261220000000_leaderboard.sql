-- Paid athletes can see an in-app leaderboard per workout and scale.
create or replace function public.has_paid_access(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from entitlements e
    where e.user_id = uid
      and e.plan <> 'free'
      and (e.status = 'active' or (e.status = 'trialing' and coalesce(e.trial_ends_at, now()) >= now()))
  );
$$;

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
         p.full_name, p.gym, p.region, b.raw, b.comparable, b.user_id = auth.uid()
  from best b join profiles p on p.id = b.user_id
  where public.has_paid_access(auth.uid())
  order by 1
  limit least(p_limit, 500);
$$;

revoke all on function public.leaderboard(text, score_scale, int) from public, anon;
grant execute on function public.leaderboard(text, score_scale, int) to authenticated;
