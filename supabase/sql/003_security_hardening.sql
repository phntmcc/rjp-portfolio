-- 003_security_hardening.sql
--
-- Locks the photos table and bucket down to what the public site needs.
-- Paste into the Supabase SQL editor and run. Safe to run more than once.
--
-- This supersedes the write policies and the bucket-wide read policy created
-- in 001_photos.sql. All writes now go through the server with the
-- service-role key (the admin API routes), which bypasses RLS, so signed-in
-- users need no write access of their own.

begin;

-- 1. Drop the `authenticated` write policies from 001. With RLS on and no
--    insert/update policy left, anon and authenticated clients cannot write.
drop policy if exists "authenticated can insert photos" on public.photos;
drop policy if exists "authenticated can update photos" on public.photos;
drop policy if exists "authenticated can upload photo objects" on storage.objects;
drop policy if exists "authenticated can update photo objects" on storage.objects;

-- 2. Column-level read access. The public site (lib/photography.ts, used by
--    the pages and /api/photography/photos) and the admin locations list
--    select only these columns. Everything else stays server-side: lat, lng,
--    camera_make, camera_model, lens, focal_length, orientation, image_path
--    and thumb_path.
--    The "public can read photos" row policy from 001 stays; it decides which
--    rows, these grants decide which columns.
revoke select on public.photos from anon, authenticated;
grant select (
	id,
	title,
	description,
	location_name,
	location_slug,
	shot_at,
	iso,
	aperture,
	shutter_speed,
	thumb_url,
	display_url,
	width,
	height,
	blur_data_url,
	variants,
	created_at
) on public.photos to anon, authenticated;

-- 3. GPS is no longer stored. Clear anything written before the change.
update public.photos
set lat = null, lng = null
where lat is not null or lng is not null;

-- 4. Storage reads limited to the published prefixes. The ingest pipeline
--    writes display/<id>.jpg, thumb/<id>.jpg and avif/<role>/<id>-<w>.avif
--    (lib/photography-ingest.ts, lib/photo-variants.ts). Unprocessed uploads
--    in incoming/ are excluded, so they can't be listed or read through the
--    storage API with the public key.
drop policy if exists "public can read photo objects" on storage.objects;
drop policy if exists "public can read published photo objects" on storage.objects;
create policy "public can read published photo objects"
	on storage.objects
	for select
	to public
	using (
		bucket_id = 'photos'
		and (storage.foldername(name))[1] in ('display', 'thumb', 'avif')
	);

-- 5. Bucket limits. 50 MB matches MAX_UPLOAD_BYTES in
--    lib/photography-constants.ts. Uploads to incoming/ are JPEG; published
--    variants are JPEG (display, thumb) and AVIF (avif/). The blur
--    placeholder is an inline data URL, never a stored object, so no WebP.
update storage.buckets
set
	file_size_limit = 52428800,
	allowed_mime_types = '{image/jpeg,image/avif}'
where id = 'photos';

commit;

-- Verification. Run these after the block above and check the results.

-- Policies: photos should show only "public can read photos"; objects should
-- show "public can read published photo objects" and no authenticated
-- insert/update policies for the photos bucket.
select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where (schemaname = 'public' and tablename = 'photos')
	or (schemaname = 'storage' and tablename = 'objects')
order by schemaname, tablename, policyname;

-- Should return 0.
select count(*) as photos_with_gps
from public.photos
where lat is not null or lng is not null;

-- Column grants: anon and authenticated should list only the 16 columns above.
select grantee, column_name
from information_schema.column_privileges
where table_schema = 'public'
	and table_name = 'photos'
	and privilege_type = 'SELECT'
	and grantee in ('anon', 'authenticated')
order by grantee, column_name;

-- Bucket limits.
select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'photos';
