-- Applied 2026-12-21 as migration 20261221183734_practiceworld_profiles.
-- A profile belongs to one Auth identity, including an explicitly created guest.
create table public.profiles (
  id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select, insert(id, display_name), update(display_name) on public.profiles to authenticated;
create policy profile_read on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy profile_create on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy profile_change on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
