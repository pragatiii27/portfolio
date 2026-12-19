// Writes supabase/seed.sql from src/data/seed.ts so the database starts with the same projects.
// Run: npm run seed:sql
import { writeFileSync } from 'node:fs'
const { SEED } = await import('../src/data/seed.ts')
const q = s => (s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`)
const arr = a => `array[${a.map(q).join(', ')}]::text[]`
const json = v => `${q(JSON.stringify(v))}::jsonb`
const cols = ['title', 'slug', 'tagline', 'description', 'problem_statement', 'solution', 'architecture', 'my_contribution', 'technologies', 'features', 'workflow', 'category', 'thumbnail_url', 'screenshots', 'github_url', 'live_demo_url', 'deploy_note', 'accent_color', 'featured', 'published', 'display_order']
const row = p => '(' + [q(p.title), q(p.slug), q(p.tagline), q(p.description), q(p.problem_statement), q(p.solution), json(p.architecture), q(p.my_contribution),
  arr(p.technologies), arr(p.features), arr(p.workflow), q(p.category), q(p.thumbnail_url), json(p.screenshots), q(p.github_url), q(p.live_demo_url),
  q(p.deploy_note), q(p.accent_color), p.featured, p.published, p.display_order].join(', ') + ')'
const sql = `-- Generated from src/data/seed.ts by scripts/seed-sql.mjs. Run after the migrations.
-- Re-running updates existing rows with the same slug.
insert into public.projects (${cols.join(', ')}) values
${SEED.map(row).join(',\n')}
on conflict (slug) do update set ${cols.filter(c => c !== 'slug').map(c => `${c} = excluded.${c}`).join(', ')};
`
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log(`seed.sql written with ${SEED.length} projects`)
