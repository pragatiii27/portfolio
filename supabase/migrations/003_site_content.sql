-- Editable "about me" content and the resume, managed from /admin/profile. Safe to run more than once.

-- 1. One row of site content (contact links, bio, studies, skills, achievements, resume link).
create table if not exists public.site_content (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "site content public read" on public.site_content;
drop policy if exists "site content admin write" on public.site_content;
create policy "site content public read" on public.site_content for select to anon, authenticated using (true);
create policy "site content admin write" on public.site_content for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
insert into public.site_content (id) values (1) on conflict (id) do nothing;

-- 2. Resume storage: anyone can download, only the admin can upload or delete. PDF only, 10 MB max.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-files', 'site-files', true, 10485760, array['application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = array['application/pdf'];

drop policy if exists "files public read" on storage.objects;
drop policy if exists "files admin insert" on storage.objects;
drop policy if exists "files admin update" on storage.objects;
drop policy if exists "files admin delete" on storage.objects;
create policy "files public read" on storage.objects for select to anon, authenticated using (bucket_id = 'site-files');
create policy "files admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'site-files' and (select public.is_admin()));
create policy "files admin update" on storage.objects for update to authenticated using (bucket_id = 'site-files' and (select public.is_admin()));
create policy "files admin delete" on storage.objects for delete to authenticated using (bucket_id = 'site-files' and (select public.is_admin()));
