-- Applied 2026-12-21 as migration 20261221183746_practiceworld_sync_blobs.
-- One slot per player and feature. Every read and write is bound to the signed-in user.
create table public.sync_blobs (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  profile_id text not null check (profile_id ~ '^p[1-8]$'),
  key text not null check (key in ('display','stickers','goals','academy','resume','daySun','dayMoon','dayStar')),
  value jsonb not null check (jsonb_typeof(value) in ('array','object')),
  updated_at timestamptz not null default now(),
  primary key (user_id,profile_id,key)
);
alter table public.sync_blobs enable row level security;
revoke all on public.sync_blobs from public, anon, authenticated;
grant select,insert(user_id,profile_id,key,value),update(user_id,profile_id,key,value),delete on public.sync_blobs to authenticated;
create policy own_read on public.sync_blobs for select to authenticated using ((select auth.uid())=user_id);
create policy own_create on public.sync_blobs for insert to authenticated with check ((select auth.uid())=user_id);
create policy own_change on public.sync_blobs for update to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy own_delete on public.sync_blobs for delete to authenticated using ((select auth.uid())=user_id);

-- Serialize writes per owner. Keep a hard 100 KB ceiling across a slot's rows.
create function public.pw_limit_slot() returns trigger language plpgsql security invoker set search_path='' as $$
declare used_bytes bigint;
begin
  if new.user_id is distinct from (select auth.uid()) then raise exception 'Invalid account'; end if;
  if tg_op='UPDATE' and (old.user_id,old.profile_id,old.key) is distinct from (new.user_id,new.profile_id,new.key)
    then raise exception 'Immutable slot'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text,0));
  select coalesce(sum(octet_length(s.value::text)),0) into used_bytes from public.sync_blobs s
    where s.user_id=new.user_id and s.profile_id=new.profile_id and s.key<>new.key;
  if used_bytes + octet_length(new.value::text)>100000 then raise exception 'Profile exceeds 100 KB'; end if;
  new.updated_at:=clock_timestamp();
  return new;
end;
$$;
revoke all on function public.pw_limit_slot() from public,anon,authenticated;
create trigger limit_slot before insert or update on public.sync_blobs
  for each row execute function public.pw_limit_slot();
