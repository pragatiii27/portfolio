-- Portfolio schema. Run once in Supabase > SQL Editor (or with the Supabase CLI).

-- 1. Who counts as admin. Rows can only be added from the SQL editor, never from the website.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy "admins see own row" on public.admins for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  tagline text not null default '' check (char_length(tagline) <= 160),
  description text not null default '' check (char_length(description) <= 4000),
  problem_statement text not null default '' check (char_length(problem_statement) <= 3000),
  my_contribution text not null default '' check (char_length(my_contribution) <= 3000),
  features text[] not null default '{}',
  workflow text[] not null default '{}',
  technologies text[] not null default '{}',
  category text not null default 'Other',
  thumbnail_url text,
  screenshots jsonb not null default '[]'::jsonb check (jsonb_typeof(screenshots) = 'array'),
  github_url text check (github_url is null or github_url ~ '^https://'),
  live_demo_url text check (live_demo_url is null or live_demo_url ~ '^https://'),
  accent_color text not null default '#8FA8FF' check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  featured boolean not null default false,
  published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_public_idx on public.projects (published, display_order);

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();

alter table public.projects enable row level security;
create policy "public reads published" on public.projects for select to anon, authenticated using (published or (select public.is_admin()));
create policy "admin inserts" on public.projects for insert to authenticated with check ((select public.is_admin()));
create policy "admin updates" on public.projects for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin deletes" on public.projects for delete to authenticated using ((select public.is_admin()));

-- 3. Image storage: anyone can view, only the admin can upload or delete. Images only, 5 MB max.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-media', 'project-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "media public read" on storage.objects for select to anon, authenticated using (bucket_id = 'project-media');
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'project-media' and (select public.is_admin()));
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'project-media' and (select public.is_admin()));
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'project-media' and (select public.is_admin()));

-- 4. Later: skills, experience, certifications and achievements can follow the same pattern
--    (a table, "public reads", "admin writes").
