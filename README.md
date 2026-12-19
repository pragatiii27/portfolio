# Pragati Suryawanshi — portfolio

**Live:** https://pragati-portfolio-pink.vercel.app

My personal portfolio site. It opens with a short, reel-style intro: a ball drops, the letters of my name land one by one, and thousands of dust particles settle into my portrait. After that it is a calm, fast site with a page for each section.

## Highlights

- **Particle intro** — about 70,000 particles (22,000 on phones) drawn straight into a pixel buffer on a 2D canvas, so it stays smooth without WebGL. Click, scroll or press a key to skip; it only plays once per visit.
- **Separate pages** — Home, About, Work, Contact and a detailed page for every project.
- **Private admin** — `/admin` lets me add, edit, publish, hide, reorder and delete projects and upload screenshots, with no code changes.
- **Locked-down data** — Supabase Row Level Security: visitors can only read published projects; only accounts in the `admins` table can change anything.
- **Works without a backend** — if Supabase isn't connected, it shows built-in project data instead.
- **Accessible** — keyboard focus, reduced-motion support, responsive down to small phones.

## Built with

React 19 · TypeScript · Vite · React Router · GSAP · Supabase (Postgres, Auth, Storage)

## Project structure

```
src/
  components/   Nav (floating pill menu), Hero, Blocks (project card, home strip,
                about teaser, contact box), Footer, Icons, ProjectArt
  hero/dust.ts  the intro animation and dust portrait
  data/         content.ts (about, skills, contact) and seed.ts (fallback projects)
  lib/          supabase.ts, projects.ts (all database calls), types.ts
  pages/        Home, AboutPage, WorkPage, ContactPage, ProjectPage,
                admin/ (sign-in, dashboard, project form)
public/
  me-dust.png   brightness map of your photo that the dust follows
  resume.pdf    ← add this yourself
supabase/
  migrations/001_portfolio.sql   tables, security rules, image bucket
  seed.sql                       starting projects
```

## Setup

### 1. Run it

```
npm install
npm run dev
```

Open http://localhost:5173. Pages: `/`, `/about`, `/work`, `/contact`, `/projects/<slug>`, `/admin`. Without Supabase the site still works and shows the projects
from `src/data/seed.ts`. The admin page asks you to connect Supabase.

### 2. Create the Supabase project

1. Go to https://supabase.com, create a free project, and wait for it to start.
2. **SQL Editor → New query**: paste all of `supabase/setup-all.sql` and run it. That creates the tables, security rules, image and resume storage, and your projects.

### 3. Connect the site

1. Supabase → **Project Settings → API**. Copy the Project URL and the `anon` `public` key.
2. Copy `.env.example` to `.env.local` and paste both values.
3. Restart `npm run dev`.

Never put the `service_role` key in this project. The anon key is safe in the browser because the
database rules below decide what it can do.

### 4. Make yourself the admin

1. Supabase → **Authentication → Users → Add user**. Enter your email and a strong password,
   and tick "Auto confirm".
2. **Authentication → Sign In / Providers → Email**: switch off "Allow new users to sign up",
   so nobody else can create an account.
3. Copy your new user's ID, then in the SQL Editor run:
   ```sql
   insert into public.admins (user_id) values ('PASTE-YOUR-USER-ID');
   ```
4. Open http://localhost:5173/admin and sign in.

## What the security rules do

- Visitors can read **published** projects only, even if they call the API directly.
- Only accounts in the `admins` table can add, edit, delete or reorder projects, or upload images.
  Being signed in is not enough, and the `admins` table can't be changed from the website.
- Images: JPG, PNG or WebP only, 5 MB max (the form also resizes them to WebP first).
- The `/admin` code loads in a separate file that visitors never download. Hiding the route is not
  what keeps it safe; the database rules are.

## Everyday use

- **Add a project:** /admin → Add project → fill in → Save draft or Publish. No code changes.
- **Hide a project:** switch Live off. **Reorder:** the arrows in the table.
- **Profile, resume, studies, skills, achievements, contact links:** /admin → Profile & resume. (Without Supabase they come from `src/data/content.ts`.)
  Achievements stay hidden until you add one. Replace "Your college name" in STUDIES.
- **Profile photo:** `public/avatar.webp`.
- **Resume:** /admin → Profile & resume → Upload resume (PDF).
- **Different photo for the dust:** replace `public/me-dust.png` (white = more dust, black = none).

## Deploy

Vercel or Netlify: import the repo, build command `npm run build`, output folder `dist`, and add
the two `VITE_SUPABASE_…` values as environment variables. Add a rewrite of all paths to
`/index.html` so `/projects/…` and `/admin` work on refresh (Vercel does this for Vite automatically
with the included `vercel.json`).
