-- Delete my account: removes only the caller's Auth user. Profiles and sync_blobs cascade.
-- The Supabase linter warns that signed-in users can run this SECURITY DEFINER function. That is intended:
-- it only ever deletes auth.uid(), anon cannot run it (checked in supabase/tests/rls.sql), and it needs
-- definer rights to remove the Auth user.
create function public.pw_delete_my_account() returns void
language plpgsql security definer set search_path='' as $$
begin
  if (select auth.uid()) is null then raise exception 'Not signed in'; end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;
revoke all on function public.pw_delete_my_account() from public, anon;
grant execute on function public.pw_delete_my_account() to authenticated;

-- Keep-alive: a scheduled GitHub Action calls this every 3 days so the free project isn't paused.
create function public.pw_ping() returns boolean
language sql stable security invoker set search_path='' as $$ select true $$;
revoke all on function public.pw_ping() from public;
grant execute on function public.pw_ping() to anon, authenticated;
