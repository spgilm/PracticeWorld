-- Applied 2026-12-22 as migration practiceworld_photos_no_memory_pages.
-- Memory page pictures ("about") promise to stay on the device, so the server refuses them too.
alter policy pw_photos_add on storage.objects
  with check (bucket_id='pw-photos' and (storage.foldername(name))[1]=(select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/p[1-8]/(activity|step|place|talk)_[a-z0-9_-]{1,60}[.]jpg$'
    and (select public.pw_photo_room()) > 204800);
alter policy pw_photos_change on storage.objects
  with check (bucket_id='pw-photos' and (storage.foldername(name))[1]=(select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/p[1-8]/(activity|step|place|talk)_[a-z0-9_-]{1,60}[.]jpg$'
    and (select public.pw_photo_room()) > 204800);
