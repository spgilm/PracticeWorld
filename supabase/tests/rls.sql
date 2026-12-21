-- Row-level security check. Run inside a transaction that is rolled back, so nothing is kept.
-- Two pretend users; each must see only their own profile and sync rows.
begin;
insert into auth.users (id, aud, role) values
  ('00000000-0000-0000-0000-00000000000a','authenticated','authenticated'),
  ('00000000-0000-0000-0000-00000000000b','authenticated','authenticated');
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
insert into public.profiles (id) values ('00000000-0000-0000-0000-00000000000a');
insert into public.sync_blobs (profile_id,key,value) values ('p1','goals','{"x":1}');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
insert into public.profiles (id) values ('00000000-0000-0000-0000-00000000000b');
select
  (select count(*) from public.profiles) as profiles_b_sees,          -- expect 1 (own)
  (select count(*) from public.sync_blobs) as rows_b_sees,            -- expect 0
  (select count(*) from public.profiles where id='00000000-0000-0000-0000-00000000000a') as a_profile_visible_to_b; -- expect 0
rollback;

-- Visit counts (run as one DO block; it raises its result, which also rolls it back):
-- anon can bump allowlisted names only, a repeated name counts once per call, and direct inserts are refused.
-- do $$ ... perform public.pw_bump(array['visit','course','visit','not-a-feature']); ... $$;
-- Checked 2026-12-21: total=4 unknown=0 visit_twice=1 anon_direct_insert=blocked.
