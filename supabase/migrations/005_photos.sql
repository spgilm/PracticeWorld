-- Applied 2026-12-22 as migration practiceworld_photos.
-- Optional photo copies for people who are signed in with an email. Off by default in the app.
-- A private bucket: small JPEG files only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pw-photos', 'pw-photos', false, 204800, array['image/jpeg']);

-- Bytes this person may still add: 20 MB and 400 photos each, and nothing new once everyone together reaches 800 MB,
-- so the bucket stays inside the free 1 GB. SECURITY DEFINER is needed to count everyone's bytes. It returns one number.
create function public.pw_photo_room() returns bigint
language sql stable security definer set search_path='' as $$
  select case
    when (select auth.uid()) is null or coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) then 0
    when (select coalesce(sum((o.metadata->>'size')::bigint),0) from storage.objects o where o.bucket_id='pw-photos') >= 838860800 then 0
    when (select count(*) from storage.objects o where o.bucket_id='pw-photos' and o.owner_id=(select auth.uid())::text) >= 400 then 0
    else greatest(0, 20971520 - (select coalesce(sum((o.metadata->>'size')::bigint),0) from storage.objects o
      where o.bucket_id='pw-photos' and o.owner_id=(select auth.uid())::text))
  end
$$;
revoke all on function public.pw_photo_room() from public, anon;
grant execute on function public.pw_photo_room() to authenticated;

-- A photo lives at <user id>/<player>/<what it belongs to>.jpg. Each person reaches only their own folder.
create policy pw_photos_read on storage.objects for select to authenticated
  using (bucket_id='pw-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy pw_photos_add on storage.objects for insert to authenticated
  with check (bucket_id='pw-photos' and (storage.foldername(name))[1]=(select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/p[1-8]/(activity|step|about|place|talk)_[a-z0-9_-]{1,60}[.]jpg$'
    and (select public.pw_photo_room()) > 204800);
create policy pw_photos_change on storage.objects for update to authenticated
  using (bucket_id='pw-photos' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check (bucket_id='pw-photos' and (storage.foldername(name))[1]=(select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/p[1-8]/(activity|step|about|place|talk)_[a-z0-9_-]{1,60}[.]jpg$'
    and (select public.pw_photo_room()) > 204800);
create policy pw_photos_delete on storage.objects for delete to authenticated
  using (bucket_id='pw-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
