-- Men's and women's divisions, chosen per score when it's logged (user decision 2026-12-29).
-- Nothing is asked at sign-up. Scores logged before this have no division and show only under All.

alter table public.scores
  add column if not exists division text check (division in ('men', 'women'));

drop function if exists public.leaderboard_filtered(text, score_scale, text, text, text, text, int);
drop function if exists public.leaderboard_options(text, score_scale);

-- p_division: 'men', 'women', or null/'' for All. Each athlete's best score within that board counts.
create or replace function public.leaderboard_filtered(
  p_workout text,
  p_scale score_scale,
  p_name text default null,
  p_age text default null,
  p_gym text default null,
  p_region text default null,
  p_limit int default 100,
  p_division text default null
)
returns table (rank bigint, athlete text, gym text, region text, age_group text, division text, raw text, is_me boolean)
language sql stable security definer set search_path = public as $$
  with best as (
    select distinct on (s.user_id) s.user_id, s.raw, s.comparable, s.tiebreak_seconds, s.done_on, s.division
    from scores s
    where s.workout_id = p_workout and s.scale = p_scale
      and (coalesce(p_division, '') = '' or s.division = p_division)
    order by s.user_id, s.comparable desc, s.tiebreak_seconds asc nulls last
  ),
  ranked as (
    select rank() over (order by b.comparable desc, b.tiebreak_seconds asc nulls last) as rank,
           trim(split_part(p.full_name, ' ', 1) || ' ' ||
                coalesce(left(nullif(regexp_replace(p.full_name, '^\S+\s*', ''), ''), 1), '')) as athlete,
           nullif(trim(p.gym), '') as gym,
           nullif(trim(p.region), '') as region,
           public.age_group(p.date_of_birth, b.done_on) as age_group,
           b.division,
           b.raw,
           b.user_id = auth.uid() as is_me
    from best b join profiles p on p.id = b.user_id
    where public.has_paid_access(auth.uid())
  )
  select r.rank, r.athlete, r.gym, r.region, r.age_group, r.division, r.raw, r.is_me
  from ranked r
  where (coalesce(p_name, '') = '' or r.athlete ilike '%' || replace(replace(replace(p_name, '\', '\\'), '%', '\%'), '_', '\_') || '%')
    and (coalesce(p_age, '') = '' or r.age_group = p_age)
    and (coalesce(p_gym, '') = '' or lower(r.gym) = lower(p_gym))
    and (coalesce(p_region, '') = '' or lower(r.region) = lower(p_region))
  order by r.rank, r.athlete
  limit least(greatest(p_limit, 1), 500);
$$;

create or replace function public.leaderboard_options(p_workout text, p_scale score_scale, p_division text default null)
returns table (kind text, value text, n bigint)
language sql stable security definer set search_path = public as $$
  with best as (
    select distinct on (s.user_id) s.user_id, s.done_on
    from scores s
    where s.workout_id = p_workout and s.scale = p_scale
      and (coalesce(p_division, '') = '' or s.division = p_division)
    order by s.user_id, s.comparable desc, s.tiebreak_seconds asc nulls last
  ),
  people as (
    select nullif(trim(p.gym), '') as gym, nullif(trim(p.region), '') as region,
           public.age_group(p.date_of_birth, b.done_on) as age_group
    from best b join profiles p on p.id = b.user_id
    where public.has_paid_access(auth.uid())
  )
  select 'gym', min(gym), count(*) from people where gym is not null group by lower(gym)
  union all
  select 'region', min(region), count(*) from people where region is not null group by lower(region)
  union all
  select 'age', age_group, count(*) from people where age_group is not null group by age_group
  order by 1, 2;
$$;

revoke all on function public.leaderboard_filtered(text, score_scale, text, text, text, text, int, text) from public, anon;
revoke all on function public.leaderboard_options(text, score_scale, text) from public, anon;
grant execute on function public.leaderboard_filtered(text, score_scale, text, text, text, text, int, text) to authenticated;
grant execute on function public.leaderboard_options(text, score_scale, text) to authenticated;
