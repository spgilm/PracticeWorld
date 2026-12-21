-- Private visit counts: one number per day per feature. No user ids, cookies, IP addresses or device details.
create table public.daily_counts (
  day date not null default current_date,
  feature text not null,
  n integer not null default 0 check (n >= 0),
  primary key (day, feature)
);
alter table public.daily_counts enable row level security;
revoke all on public.daily_counts from public, anon, authenticated;
-- No policies on purpose: only the two functions below read or write the table.

-- Add 1 for each allowlisted feature name. Unknown names are ignored; at most 40 names per call.
-- SECURITY DEFINER is intended (the linter will warn): visitors need no table rights at all.
create function public.pw_bump(features text[]) returns void
language plpgsql security definer set search_path='' as $$
declare allowed constant text[] := array['visit','page-home','page-places','page-play','page-skills','page-staff',
  'place','routine','story','game','course','chapter','town-event','sticker','demo','account'];
begin
  if features is null or cardinality(features) > 40 then return; end if;
  insert into public.daily_counts(day, feature, n)
    select current_date, f, 1 from (select distinct pg_catalog.unnest(features) as f) x where f = any(allowed)
  on conflict (day, feature) do update set n = public.daily_counts.n + 1;
end;
$$;
revoke all on function public.pw_bump(text[]) from public;
grant execute on function public.pw_bump(text[]) to anon, authenticated;

-- Totals for the stats page: up to the last 365 days.
create function public.pw_totals(days integer default 30) returns table(day date, feature text, n integer)
language sql stable security definer set search_path='' as $$
  select d.day, d.feature, d.n from public.daily_counts d
  where d.day > current_date - least(greatest(coalesce(days,30),1),365)
  order by d.day, d.feature
$$;
revoke all on function public.pw_totals(integer) from public;
grant execute on function public.pw_totals(integer) to anon, authenticated;
