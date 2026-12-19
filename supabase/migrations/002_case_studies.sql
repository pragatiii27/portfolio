-- Case-study fields for project pages. Safe to run more than once.
alter table public.projects add column if not exists solution text not null default '' check (char_length(solution) <= 3000);
alter table public.projects add column if not exists architecture jsonb not null default '[]'::jsonb check (jsonb_typeof(architecture) = 'array');
alter table public.projects add column if not exists deploy_note text not null default '' check (char_length(deploy_note) <= 400);
