-- Short preview videos for projects. Safe to run more than once.
alter table public.projects add column if not exists video_url text;

-- Let the project media bucket hold MP4/WebM clips up to 25 MB as well as images.
update storage.buckets
set file_size_limit = 26214400,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
where id = 'project-media';
